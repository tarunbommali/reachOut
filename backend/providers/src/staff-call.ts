import { Reject } from "@reachout/domain";

function setting(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Reject(503, "Configure " + name + " for staff phone tests.");
  return value;
}

export async function verifyStaffSim(businessId: string, number: string) {
  const id = setting("PLIVO_AUTH_ID");
  const auth = Buffer.from(id + ":" + setting("PLIVO_AUTH_TOKEN")).toString("base64");
  const response = await fetch(
    "https://api.plivo.com/v1/Account/" + encodeURIComponent(id) + "/Number/" + number.slice(1) + "/",
    { headers: { Authorization: "Basic " + auth }, redirect: "error", signal: AbortSignal.timeout(5000) },
  ).catch(() => { throw new Reject(503, "Could not reach Plivo."); });
  if (!response.ok) throw new Reject(422, "Plivo could not verify this account number.");
  const line = await response.json();
  if (line.number !== number.slice(1) || line.voice_enabled !== true || line.alias !== "reachout:" + businessId)
    throw new Reject(422, "Check number ownership, voice capability and the business alias in Plivo.");
}

export async function callStaff(number: string, employee: {
  name: string; role: string; language: string; revision: number;
  script: {opening: string; instructions: string; questions: string; objections: string; closing: string};
  knowledge: readonly {kind: string; title: string; content: string}[];
}) {
  const staff = setting("STAFF_TEST_NUMBER");
  if (!/^\+[1-9]\d{6,14}$/.test(staff) || staff === number)
    throw new Reject(503, "Configure a distinct staff destination in international format.");
  const org = encodeURIComponent(setting("SARVAM_ORG_ID"));
  const workspace = encodeURIComponent(setting("SARVAM_WORKSPACE_ID"));
  const version = Number(setting("SARVAM_APP_VERSION"));
  if (!Number.isSafeInteger(version) || version < 1) throw new Reject(503, "Invalid Sarvam agent version.");
  const response = await fetch(
    `https://apps.sarvam.ai/api/outbounds/v1/orgs/${org}/workspaces/${workspace}/outbounds`,
    {method: "POST", redirect: "error", signal: AbortSignal.timeout(7000),
     headers: {"X-API-Key": setting("SARVAM_WORKSPACE_KEY"), "Content-Type": "application/json"},
     body: JSON.stringify({
       user_config: {user_phone_number: staff},
       app_config: {
         app_id: setting("SARVAM_APP_ID"), app_version: version,
         connection_config: {connection_id: setting("SARVAM_PLIVO_CONNECTION_ID"), agent_phone_number: number},
         app_overrides: {initial_bot_message: employee.script.opening, initial_language_name: employee.language},
         agent_variables: {employee_name: employee.name, employee_role: employee.role,
           employee_script: JSON.stringify(employee.script), business_knowledge: JSON.stringify(employee.knowledge)},
       },
     }),
    },
  ).catch(() => {throw new Reject(503, "Call outcome unknown. Check Sarvam attempts before another test.");});
  if (!response.ok) throw new Reject(503, "Check the Sarvam deployment and call attempts before retrying.");
  const receipt = await response.json();
  if (typeof receipt.attempt_id !== "string" || !receipt.attempt_id)
    throw new Reject(503, "Missing call receipt. Check Sarvam attempts before another test.");
  return receipt.attempt_id as string;
}

