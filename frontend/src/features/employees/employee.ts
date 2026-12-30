import type { Mode, Employee } from "@reachout/contracts";
export {
  createEmployee,
  type Mode,
  type Employee,
  type Hire,
  languages,
  modes,
} from "@reachout/contracts";
import { Megaphone, PhoneIncoming, Zap } from "lucide-react";

export const directoryPath = "/app/employees";
export const employeePath = (id: string, section = "overview") =>
  `${directoryPath}/${id}/${section}`;
export const modeInfo = {
  Instant: {
    icon: Zap,
    job: "Calls new leads",
    label: "Lead follow-up",
    hint: "Call people who ask to speak now, find out what they need and offer a demo.",
    step: "Connect an approved lead source",
    action: "Connect",
  },
  Bulk: {
    icon: Megaphone,
    job: "Works through a list",
    label: "Campaign follow-up",
    hint: "Call learners on the approved list at their requested times and confirm who wants a demo.",
    step: "Choose a campaign audience",
    action: "Set up",
  },
  Inbound: {
    icon: PhoneIncoming,
    job: "Answers incoming calls",
    label: "Incoming enquiries",
    hint: "Answer incoming calls, explain the course and help callers book a demo.",
    step: "Set up incoming call routing",
    action: "Set up",
  },
};

export function employeeTabs(mode: Mode) {
  return [
    ["overview", "Overview"],
    [mode.toLowerCase(), mode],
    ["script", "Call script"],
    ["training", "Training"],
    ["chat", "Test chat"],
    ["connectors", "Connectors"],
    ["actions", "Actions"],
    ["post-call", "Outcomes"],
    ["voice", "Voice"],
    ["settings", "Settings"],
  ] as const;
}

export const employeeName = (e: Employee) => e.name.trim() || e.original.name;
export type Changes = Partial<
  Omit<Employee, "id" | "mode" | "original" | "revision">
>;
export type EditorProps = {
  employee: Employee;
  update: (changes: Changes) => void;
};

export function toggleItem<T extends string>(items: T[], value: T) {
  return items.includes(value)
    ? items.filter((item) => item !== value)
    : [...items, value];
}
