import { expect, it, vi, afterEach } from "vitest";
import { callStaff, verifyStaffSim } from "../../backend/providers/src/staff-call.js";

afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });

it("rejects a purchased voice number assigned to another business", async () => {
  vi.stubEnv("PLIVO_AUTH_ID", "account");
  vi.stubEnv("PLIVO_AUTH_TOKEN", "test-token");
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({
    number: "918000000001", voice_enabled: true, alias: "reachout:another",
  })));
  await expect(verifyStaffSim("business", "+918000000001")).rejects.toThrow(/business alias/);
});

it("submits one staff destination with the saved script and knowledge", async () => {
  const staff = "+919000000001";
  for (const name of ["SARVAM_ORG_ID", "SARVAM_WORKSPACE_ID", "SARVAM_APP_ID", "SARVAM_PLIVO_CONNECTION_ID", "SARVAM_WORKSPACE_KEY"])
    vi.stubEnv(name, "staff-test");
  vi.stubEnv("SARVAM_APP_VERSION", "2");
  vi.stubEnv("STAFF_TEST_NUMBER", staff);
  const post = vi.fn<typeof fetch>().mockResolvedValue(Response.json({attempt_id: "receipt"}));
  vi.stubGlobal("fetch", post);
  const employee = {name: "Meera", role: "Admissions", language: "Telugu", revision: 3,
    script: {opening: "Hello", instructions: "Answer course questions", questions: "", objections: "", closing: ""},
    knowledge: [{kind: "FAQ", title: "Class time", content: "Saturday morning"}]};
  await expect(callStaff("+918000000001", employee)).resolves.toBe("receipt");
  expect(post).toHaveBeenCalledTimes(1);
  const body = JSON.parse(String(post.mock.calls[0]?.[1]?.body));
  expect(body.user_config).toEqual({user_phone_number: staff});
  expect(body.app_config.connection_config.agent_phone_number).toBe("+918000000001");
  expect(JSON.parse(body.app_config.agent_variables.employee_script)).toEqual(employee.script);
  expect(JSON.parse(body.app_config.agent_variables.business_knowledge)).toEqual(employee.knowledge);
});
