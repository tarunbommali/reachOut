import {
  ACCESS_CHANGED,
  Offer,
  TaskSummary,
  TaskDetail,
  TaskReceipt,
  type CallbackInput,
  type TaskTransfer,
  AuthResponse,
  AuthUser,
  EmployeeChatResponse,
  EmployeeRecord,
  ImportPreview,
  ImportReceipt,
  LeadPreview,
  LeadReceipt,
  PipelinePage,
  Receipt,
  StaffMemberView,
  TeamView,
  Workspace,
  type EnquiryAction,
  type CommitImport,
  type CreateLead,
  type Employee,
  type EmployeeChatInput,
  type Hire,
  type ImportDraft,
  type LeadDraft,
  type LoginInput,
  type PipelineQuery,
  type RecheckImport,
  type SignupInput,
  InvitationView,
  InvitationReceipt,
  type IssueInvitation,
  type StaffUpdateInput,
  type TeamAction,
} from "@reachout/contracts";

const DEFAULT_TIMEOUT_MS = 15_000;

let activeSessionToken: string | null = null;
let csrfTokenValue: string | null = null;

export function setActiveSessionToken(token: string | null): void {
  activeSessionToken = token;
}

export function getActiveSessionToken(): string | null {
  return activeSessionToken;
}

export function setCsrfToken(token: string | null): void {
  csrfTokenValue = token;
  setActiveSessionToken(token ? crypto.randomUUID() : null);
}

export function readCsrfFromCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)reachout_csrf=([^;]+)/);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

// Tabs share cookies but keep independent React state and query caches.
// Never use a replacement session to read, mutate or log out from an old tab.
function checkTabSession() {
  if (activeSessionToken && csrfTokenValue !== readCsrfFromCookie()) {
    setCsrfToken(null);
    window.dispatchEvent(new Event("session-replaced"));
    throw new RequestError(403, ACCESS_CHANGED);
  }
}

export class RequestError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly fieldErrors?: Record<string, string>,
  ) {
    super(message);
    this.name = "RequestError";
  }
}

interface ApiErrorBody {
  message?: string;
  errors?: Record<string, string>;
}

function parseErrorBody(raw: unknown): ApiErrorBody | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const message =
    typeof record.message === "string" ? record.message : undefined;
  let errors: Record<string, string> | undefined;
  if (
    record.errors &&
    typeof record.errors === "object" &&
    !Array.isArray(record.errors)
  ) {
    const mapped: Record<string, string> = {};
    for (const [key, value] of Object.entries(
      record.errors as Record<string, unknown>,
    )) {
      if (typeof value === "string") mapped[key] = value;
    }
    if (Object.keys(mapped).length > 0) errors = mapped;
  }
  return { message, errors };
}

function checkSession(
  token: string | null,
  response: Response,
  result: ApiErrorBody | null,
): void {
  if (activeSessionToken !== token) {
    throw new RequestError(403, ACCESS_CHANGED);
  }
  checkTabSession();
  if (
    token &&
    result?.message === ACCESS_CHANGED &&
    (response.status === 401 || response.status === 403)
  ) {
    activeSessionToken = null;
    window.dispatchEvent(new CustomEvent("access-changed", { detail: token }));
    throw new RequestError(response.status, ACCESS_CHANGED);
  }
  if (response.status === 401) {
    activeSessionToken = null;
    csrfTokenValue = null;
    window.dispatchEvent(
      new CustomEvent("session-expired", { detail: token ?? null }),
    );
    throw new RequestError(
      401,
      result?.message || "Your session has expired. Sign in again.",
    );
  }
}

function getSafeErrorMessage(
  status: number,
  body: ApiErrorBody | null,
): string {
  if (status === 401)
    return body?.message || "Your session has expired. Sign in again.";
  if (status === 403) {
    return (
      body?.message || "You do not have permission to perform this action."
    );
  }
  if (status === 409) {
    return (
      body?.message ||
      "This record changed. Refresh and review before trying again."
    );
  }
  if (status === 422) {
    return body?.message || "Check the highlighted fields and try again.";
  }
  if (status === 429) {
    return (
      body?.message || "Too many requests. Please wait a moment and try again."
    );
  }
  if (status === 503) {
    return "The service is temporarily unavailable. Your changes are kept—please retry.";
  }
  return (
    body?.message || "Cannot reach the local API. Check that it is running."
  );
}

async function fetchWithTimeout(
  input: string,
  init: RequestInit,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const externalSignal = init.signal;
  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) controller.abort();
    else
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
  }
  try {
    return await fetch(input, {
      ...init,
      credentials: "include",
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new RequestError(503, "The request timed out. Please try again.");
    }
    throw new RequestError(
      503,
      "Cannot reach the local API. Check that it is running.",
    );
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}

async function request(
  path: string,
  body?: unknown,
  method = body ? "POST" : "GET",
  key?: string,
  signal?: AbortSignal,
): Promise<unknown> {
  const token = activeSessionToken;
  checkTabSession();
  const isMutation = method !== "GET" && method !== "HEAD";
  const csrf = isMutation ? readCsrfFromCookie() : null;

  const response = await fetchWithTimeout(`/v1/${path}`, {
    method,
    signal,
    headers: {
      ...(body ? { "content-type": "application/json" } : {}),
      ...(key ? { "idempotency-key": key } : {}),
      ...(csrf ? { "x-csrf-token": csrf } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (response.status === 204) return undefined;

  const contentType = response.headers.get("content-type") ?? "";
  const rawBody = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : null;
  const parsedBody = parseErrorBody(rawBody);

  checkSession(token, response, parsedBody);

  if (!response.ok) {
    throw new RequestError(
      response.status,
      getSafeErrorMessage(response.status, parsedBody),
      parsedBody?.errors,
    );
  }

  return rawBody;
}

export const api = {
  // Real Auth & RBAC endpoints
  signup: async (input: SignupInput) => {
    const res = AuthResponse.parse(await request("auth/signup", input, "POST"));
    setCsrfToken(res.csrfToken);
    return res;
  },
  loginBusinesses: async (email: string, password: string) =>
    await request("auth/login/businesses", {email, password}) as {id: string; name: string}[],
  login: async (input: LoginInput) => {
    const res = AuthResponse.parse(await request("auth/login", input, "POST"));
    setCsrfToken(res.csrfToken);
    return res;
  },
  refresh: async () => {
    const res = AuthResponse.parse(
      await request("auth/refresh", undefined, "POST"),
    );
    setCsrfToken(res.csrfToken);
    return res;
  },
  logout: async () => {
    await request("auth/logout", undefined, "POST");
    setCsrfToken(null);
  },
  me: async () => AuthUser.parse(await request("auth/me")),
  teamMembers: async () =>
    StaffMemberView.array().parse(await request("team/members")),
  invitations: async () =>
    InvitationView.array().parse(await request("team/invitations")),
  issueInvitation: async (input: IssueInvitation, key: string) =>
    InvitationReceipt.parse(
      await request("team/invitations", input, "POST", key),
    ),
  updateInvitation: async (
    id: string,
    version: number,
    action: "resend" | "revoke",
    key: string,
  ) =>
    InvitationReceipt.parse(
      await request(
        "team/invitations/" +
          encodeURIComponent(id) +
          (action === "resend" ? "/resend" : ""),
        { version },
        action === "resend" ? "POST" : "DELETE",
        key,
      ),
    ),
  updateTeamMember: async (
    membershipId: string,
    input: StaffUpdateInput,
    key: string,
  ) =>
    StaffMemberView.parse(
      await request(
        `team/members/${encodeURIComponent(membershipId)}`,
        input,
        "PATCH",
        key,
      ),
    ),

  assignedWork: async (
    view: "dashboard" | "tasks" | "leads",
    signal: AbortSignal,
  ) =>
    TaskSummary.array().parse(
      await request(view, undefined, "GET", undefined, signal),
    ),
  customerTask: async (
    view: "tasks" | "leads",
    id: string,
    signal: AbortSignal,
  ) =>
    TaskDetail.parse(
      await request(
        `${view}/${encodeURIComponent(id)}`,
        undefined,
        "GET",
        undefined,
        signal,
      ),
    ),
  createCallback: async (input: CallbackInput, key: string) =>
    TaskReceipt.parse(await request("tasks", input, "POST", key)),
  transferCallback: async (id: string, input: TaskTransfer, key: string) =>
    TaskReceipt.parse(
      await request(`tasks/${encodeURIComponent(id)}`, input, "PATCH", key),
    ),

  employees: async () =>
    EmployeeRecord.array().parse(await request("employees")),
  hire: async (id: string, hire: Hire) =>
    EmployeeRecord.parse(await request("employees", { id, hire }, "POST")),
  saveEmployee: async (draft: Employee) =>
    EmployeeRecord.parse(
      await request(`employees/${encodeURIComponent(draft.id)}`, draft, "PUT"),
    ),
  staffTest: async (id: string, revision: number, confirmation?: string) =>
    (await request(
      `employees/${encodeURIComponent(id)}/staff-test`,
      { revision, confirmation },
      "POST",
    )) as { confirmation?: string; attemptId?: string },
  chatWithEmployee: async (id: string, input: EmployeeChatInput) =>
    EmployeeChatResponse.parse(
      await request(`employees/${encodeURIComponent(id)}/chat`, input, "POST"),
    ),
  pipeline: async (query: PipelineQuery, signal?: AbortSignal) =>
    PipelinePage.parse(
      await request("leads/search", query, "POST", undefined, signal),
    ),
  directory: async (id?: string, page = 0) =>
    Workspace.parse(
      await request(
        id
          ? `leads/records/${encodeURIComponent(id)}?page=${page}`
          : "leads/context",
      ),
    ),
  stopStatus: async (
    command: { type: "stop"; id: string; version: number },
    key: string,
  ) => {
    const res = (await request(
      "enquiries/stop-status",
      command,
      "POST",
      key,
    )) as { state: "pending" | "confirmed" | "unconfirmed" | "absent" };
    return res.state;
  },
  team: async () => TeamView.parse(await request("team/access")),
  staff: async (action: TeamAction, key: string) => {
    if (action.type === "invite") {
      const { type, ...input } = action;
      return api.issueInvitation(input, key);
    }
    if (action.type === "withdraw")
      return api.updateInvitation(
        action.invitationId,
        action.version,
        "revoke",
        key,
      );
    return Receipt.parse(await request("team/access", action, "POST", key));
  },
  reviewInvite: async (input: LoginInput) =>
    Offer.array().parse(await request("team/invitations/review", input)),
  accept: (input: LoginInput, invitationId: string, key: string) =>
    request(
      "team/invitations/accept",
      { ...input, invitationId },
      "POST",
      key,
    ).then((x) => Receipt.parse(x)),
  reschedule: (id: string, oldDue: string, newDue: string, key: string) =>
    request("tasks/" + id + "/reschedule", { oldDue, newDue }, "POST", key),
  csvFile: async (kind: "template" | "example") => {
    checkTabSession();
    const session = activeSessionToken;
    const response = await fetchWithTimeout(`/v1/leads/imports/files/${kind}`, {
      credentials: "same-origin",
    });
    if (!response.ok) {
      const raw = await response.json().catch(() => null);
      checkSession(session, response, parseErrorBody(raw));
      throw new RequestError(response.status, "Could not download the CSV.");
    }
    const blob = await response.blob();
    checkSession(session, response, null);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `reachout-${kind}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  },
  previewCsv: async (draft: ImportDraft) =>
    ImportPreview.parse(await request("leads/imports", draft)),
  recheckCsv: async (id: string, draft: RecheckImport) =>
    ImportPreview.parse(
      await request(`leads/imports/${encodeURIComponent(id)}`, draft, "PUT"),
    ),
  discardCsv: (id: string) =>
    request(`leads/imports/${encodeURIComponent(id)}`, undefined, "DELETE"),
  commitCsv: async (id: string, input: CommitImport, key: string) =>
    ImportReceipt.parse(
      await request(
        `leads/imports/${encodeURIComponent(id)}/commit`,
        input,
        "POST",
        key,
      ),
    ),
  preview: async (draft: LeadDraft) =>
    LeadPreview.parse(await request("leads/preview", draft)),
  createLead: async (draft: CreateLead, key: string) =>
    LeadReceipt.parse(await request("leads", draft, "POST", key)),
  read: async () => Workspace.parse(await request("enquiries")),
  change: async (command: EnquiryAction, customKey?: string) => {
    const key = customKey ?? crypto.randomUUID();
    return Receipt.parse(
      await request("enquiries/actions", command, "POST", key),
    );
  },
};
