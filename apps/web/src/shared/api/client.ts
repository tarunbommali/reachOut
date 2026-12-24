import {
  ACCESS_CHANGED,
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
  type Action,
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
  type StaffCreateInput,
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
}

function readCsrfFromCookie(): string | null {
  if (csrfTokenValue) return csrfTokenValue;
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(/(?:^|;\s*)reachout_csrf=([^;]+)/);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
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
  const message = typeof record.message === "string" ? record.message : undefined;
  let errors: Record<string, string> | undefined;
  if (record.errors && typeof record.errors === "object" && !Array.isArray(record.errors)) {
    const mapped: Record<string, string> = {};
    for (const [key, value] of Object.entries(record.errors as Record<string, unknown>)) {
      if (typeof value === "string") mapped[key] = value;
    }
    if (Object.keys(mapped).length > 0) errors = mapped;
  }
  return { message, errors };
}

function checkSession(
  token: string | undefined,
  response: Response,
  result: ApiErrorBody | null,
): void {
  if (token && activeSessionToken !== token) {
    throw new RequestError(403, ACCESS_CHANGED);
  }
  if (response.status === 401) {
    activeSessionToken = null;
    csrfTokenValue = null;
    window.dispatchEvent(new CustomEvent("session-expired", { detail: token ?? null }));
    throw new RequestError(401, result?.message || "Your session has expired. Sign in again.");
  }
  if (!token) return;
  if (response.status === 403 && result?.message === ACCESS_CHANGED) {
    activeSessionToken = null;
    window.dispatchEvent(new CustomEvent("access-changed", { detail: token }));
  }
}

function getSafeErrorMessage(status: number, body: ApiErrorBody | null): string {
  if (status === 401) return body?.message || "Your session has expired. Sign in again.";
  if (status === 403) {
    return body?.message || "You do not have permission to perform this action.";
  }
  if (status === 409) {
    return body?.message || "This record changed. Refresh and review before trying again.";
  }
  if (status === 422) {
    return body?.message || "Check the highlighted fields and try again.";
  }
  if (status === 429) {
    return body?.message || "Too many requests. Please wait a moment and try again.";
  }
  if (status === 503) {
    return "The service is temporarily unavailable. Your changes are kept—please retry.";
  }
  return body?.message || "Cannot reach the local API. Check that it is running.";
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
    else externalSignal.addEventListener("abort", onExternalAbort, { once: true });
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
    throw new RequestError(503, "Cannot reach the local API. Check that it is running.");
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", onExternalAbort);
    }
  }
}

export async function request(
  path: string,
  token?: string,
  body?: unknown,
  method = body ? "POST" : "GET",
  key?: string,
  signal?: AbortSignal,
): Promise<unknown> {
  const isMutation = method !== "GET" && method !== "HEAD";
  const csrf = isMutation ? readCsrfFromCookie() : null;

  const response = await fetchWithTimeout(`/v1/${path}`, {
    method,
    signal,
    headers: {
      ...(token ? { authorization: `Bearer ${token}` } : {}),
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
    const res = AuthResponse.parse(await request("auth/signup", undefined, input, "POST"));
    setCsrfToken(res.csrfToken);
    return res;
  },
  login: async (input: LoginInput) => {
    const res = AuthResponse.parse(await request("auth/login", undefined, input, "POST"));
    setCsrfToken(res.csrfToken);
    return res;
  },
  refresh: async () => {
    const res = AuthResponse.parse(await request("auth/refresh", undefined, undefined, "POST"));
    setCsrfToken(res.csrfToken);
    return res;
  },
  logout: async () => {
    await request("auth/logout", undefined, undefined, "POST");
    setCsrfToken(null);
  },
  me: async () => AuthUser.parse(await request("auth/me")),
  teamMembers: async () => StaffMemberView.array().parse(await request("team/members")),
  createTeamMember: async (input: StaffCreateInput) =>
    StaffMemberView.parse(await request("team/members", undefined, input, "POST")),
  updateTeamMember: async (membershipId: string, input: StaffUpdateInput) =>
    StaffMemberView.parse(
      await request(
        `team/members/${encodeURIComponent(membershipId)}`,
        undefined,
        input,
        "PATCH",
      ),
    ),

  // Legacy workspace & employee endpoints (migrated incrementally)
  employees: async (token?: string) =>
    EmployeeRecord.array().parse(await request("employees", token)),
  hire: async (token: string | undefined, id: string, hire: Hire) =>
    EmployeeRecord.parse(await request("employees", token, { id, hire }, "POST")),
  saveEmployee: async (token: string | undefined, draft: Employee) =>
    EmployeeRecord.parse(
      await request(`employees/${encodeURIComponent(draft.id)}`, token, draft, "PUT"),
    ),
  chatWithEmployee: async (id: string, input: EmployeeChatInput) =>
    EmployeeChatResponse.parse(
      await request(`employees/${encodeURIComponent(id)}/chat`, undefined, input, "POST"),
    ),
  pipeline: async (token: string, query: PipelineQuery, signal?: AbortSignal) =>
    PipelinePage.parse(
      await request("demo/pipeline", token, query, "POST", undefined, signal),
    ),
  directory: async (token: string, id?: string, page = 0, signal?: AbortSignal) =>
    Workspace.parse(
      await request(
        id
          ? `demo/pipeline/enquiries/${encodeURIComponent(id)}?page=${page}`
          : "demo/pipeline/context",
        token, undefined, "GET", undefined, signal,
      ),
    ),
  stopStatus: async (
    token: string,
    command: { type: "stop"; id: string; version: number },
    key: string,
  ) => {
    const res = (await request(
      "demo/stop-status",
      token,
      command,
      "POST",
      key,
    )) as { state: "pending" | "confirmed" | "unconfirmed" | "absent" };
    return res.state;
  },
  access: (token: string) => request("demo/access", token),
  team: async (token: string) => TeamView.parse(await request("demo/team", token)),
  staff: async (token: string, action: TeamAction, key: string) =>
    Receipt.parse(await request("demo/team", token, action, "POST", key)),
  accept: async (token: string, invitationId: string, key: string) =>
    Receipt.parse(
      await request("demo/invitations/accept", token, { invitationId }, "POST", key),
    ),
  csvFile: async (token: string, kind: "template" | "example") => {
    const response = await fetchWithTimeout(`/v1/demo/leads/imports/files/${kind}`, {
      headers: { authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      const raw = await response.json().catch(() => null);
      checkSession(token, response, parseErrorBody(raw));
      throw new RequestError(response.status, "Could not download the CSV.");
    }
    const blob = await response.blob();
    checkSession(token, response, null);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `reachout-${kind}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  },
  previewCsv: async (token: string, draft: ImportDraft) =>
    ImportPreview.parse(await request("demo/leads/imports", token, draft)),
  recheckCsv: async (token: string, id: string, draft: RecheckImport) =>
    ImportPreview.parse(
      await request(`demo/leads/imports/${encodeURIComponent(id)}`, token, draft, "PUT"),
    ),
  discardCsv: (token: string, id: string) =>
    request(`demo/leads/imports/${encodeURIComponent(id)}`, token, undefined, "DELETE"),
  commitCsv: async (token: string, id: string, input: CommitImport, key: string) =>
    ImportReceipt.parse(
      await request(
        `demo/leads/imports/${encodeURIComponent(id)}/commit`,
        token,
        input,
        "POST",
        key,
      ),
    ),
  preview: async (token: string, draft: LeadDraft) =>
    LeadPreview.parse(await request("demo/leads/preview", token, draft)),
  createLead: async (token: string, draft: CreateLead, key: string) =>
    LeadReceipt.parse(await request("demo/leads", token, draft, "POST", key)),
  read: async (token: string) => Workspace.parse(await request("workspace", token)),
  change: async (token: string, command: Action, customKey?: string) => {
    const key = customKey ?? crypto.randomUUID();
    if (command.type === "reassign") {
      const { id, version, reason, assigneeId } = command;
      return Receipt.parse(
        await request(
          `demo/tasks/${encodeURIComponent(id)}`,
          token,
          { version, reason, assigneeId },
          "PATCH",
          key,
        ),
      );
    }
    return Receipt.parse(await request("demo/actions", token, command, "POST", key));
  },
};
