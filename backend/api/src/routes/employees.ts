import type { FastifyInstance, FastifyRequest } from "fastify";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import { z } from "zod";
import {
  EmployeeChatInput,
  EmployeeChatResponse,
  EmployeeId,
  EmployeeRecord,
  NewEmployee,
  createEmployee,
} from "@reachout/contracts";
import type { AuthRepo } from "@reachout/db";
import {
  Reject,
  type EmployeeStore,
} from "@reachout/domain";
import {
  requireAuth,
  requireBusinessScope,
  requirePermission,
  verifyCsrf,
} from "../auth/middleware.js";

export interface EmployeeRouteDeps {
  authRepo: AuthRepo;
  tokenSecret: string;
  employeeStore?: EmployeeStore;
}

export function registerEmployeeRoutes(
  app: FastifyInstance,
  deps: EmployeeRouteDeps,
) {
  const typedApp = app.withTypeProvider<ZodTypeProvider>();
  const authenticate = requireAuth(deps.authRepo, deps.tokenSecret);

  async function resolveEmployeeAccess(
    req: FastifyRequest,
    permission: "employees:read" | "employees:write",
    isMutation: boolean,
  ) {
    await authenticate(req);
    if (isMutation) {
      await verifyCsrf(req);
    }
    await requireBusinessScope(req);
    await requirePermission(deps.authRepo, permission)(req);

    if (!deps.employeeStore) {
      throw new Reject(503, "Employee storage unavailable.");
    }

    const user = req.authUser!;
    return {
      store: deps.employeeStore,
      access: {
        businessId: user.businessId!,
        actorId: user.id,
        businessName: user.businessName,
        role: user.role,
      },
      realUserId: user.id,
    };
  }

  typedApp.get(
    "/v1/employees",
    {
      schema: { response: { 200: z.array(EmployeeRecord) } },
    },
    async (req) => {
      const resolved = await resolveEmployeeAccess(req, "employees:read", false);
      return resolved.store.list(resolved.access);
    },
  );

  typedApp.post(
    "/v1/employees",
    {
      bodyLimit: 64 * 1024,
      schema: {
        body: NewEmployee,
        response: { 200: EmployeeRecord },
      },
    },
    async (req) => {
      const resolved = await resolveEmployeeAccess(req, "employees:write", true);
      const draft = createEmployee(req.body.id, req.body.hire);
      const saved = await resolved.store.save(resolved.access, draft, true);
      await deps.authRepo.recordAudit({
        businessId: resolved.access.businessId,
        actorUserId: resolved.realUserId,
        action: "employee.created",
        targetType: "ai_employee",
        targetId: saved.id,
        metadata: { mode: saved.mode, language: saved.language },
      });
      return saved;
    },
  );

  typedApp.put(
    "/v1/employees/:id",
    {
      bodyLimit: 2 * 1024 * 1024,
      schema: {
        params: z.strictObject({ id: EmployeeId }),
        body: EmployeeRecord,
        response: { 200: EmployeeRecord },
      },
    },
    async (req) => {
      const resolved = await resolveEmployeeAccess(req, "employees:write", true);
      if (req.params.id !== req.body.id) {
        throw new Reject(422, "Check the employee ID.");
      }
      const saved = await resolved.store.save(resolved.access, req.body, false);
      await deps.authRepo.recordAudit({
        businessId: resolved.access.businessId,
        actorUserId: resolved.realUserId,
        action: "employee.updated",
        targetType: "ai_employee",
        targetId: saved.id,
        metadata: {
          revision: saved.revision,
          enabled: saved.enabled,
          archived: saved.archived,
        },
      });
      return saved;
    },
  );

  typedApp.post(
    "/v1/employees/:id/chat",
    {
      schema: {
        params: z.strictObject({ id: EmployeeId }),
        body: EmployeeChatInput,
        response: { 200: EmployeeChatResponse },
      },
    },
    async (req) => {
      const started = Date.now();
      const resolved = await resolveEmployeeAccess(req, "employees:read", true);
      const list = await resolved.store.list(resolved.access);
      const employee = list.find((e) => e.id === req.params.id);
      if (!employee) {
        throw new Reject(404, "AI employee not found.");
      }

      const text = req.body.message.trim();
      const lower = text.toLowerCase();
      const stopRequested =
        /\b(stop calling|do not call|don't call|stop sales|unsubscribe|remove my number)\b/i.test(
          lower,
        );

      if (stopRequested) {
        return {
          reply:
            "Stop request detected. This chat has no caller number. Record the stop against the customer before any further sales contact.",
          citations: [],
          matchedOutcome: "Not interested",
          stopRequested: true,
          latencyMs: Math.max(1, Date.now() - started),
        };
      }

      const queryTokens = lower
        .split(/[^a-z0-9\u0900-\u097f\u0c00-\u0c7f]+/u)
        .filter((t) => t.length >= 2);

      const scoredKnowledge = employee.knowledge
        .map((item) => {
          const haystack = `${item.title} ${item.content}`.toLowerCase();
          let score = 0;
          for (const tok of queryTokens) {
            if (haystack.includes(tok)) score += 1;
          }
          return { item, score };
        })
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

      const citations = scoredKnowledge.map(({ item }) => ({
        title: item.title,
        kind: item.kind,
        snippet:
          item.content.length > 160
            ? `${item.content.slice(0, 157)}...`
            : item.content,
      }));

      let reply: string;
      let matchedOutcome: string | null = null;

      if (scoredKnowledge.length > 0) {
        const top = scoredKnowledge[0]!.item;
        reply = `${top.content}${
          employee.script.closing ? ` ${employee.script.closing}` : ""
        }`.trim();
      } else if (
        /\b(hello|hi|hey|namaste|good morning|good evening)\b/i.test(lower)
      ) {
        reply = employee.script.opening;
      } else if (
        /\b(busy|later|call back|callback|tomorrow|evening|5 pm)\b/i.test(lower)
      ) {
        reply = employee.script.objections || employee.script.closing;
        matchedOutcome =
          employee.outcomes.find((o) => /callback/i.test(o)) ?? null;
      } else if (
        /\b(demo|book|appointment|schedule|interested|price|fee|cost)\b/i.test(
          lower,
        )
      ) {
        reply =
          employee.script.instructions ||
          employee.script.questions ||
          employee.script.opening;
        matchedOutcome =
          employee.outcomes.find((o) => /qualified|interested/i.test(o)) ??
          null;
      } else {
        reply =
          employee.script.questions ||
          employee.script.instructions ||
          employee.script.opening;
      }

      return {
        reply,
        citations,
        matchedOutcome,
        stopRequested: false,
        latencyMs: Math.max(1, Date.now() - started),
      };
    },
  );
}
