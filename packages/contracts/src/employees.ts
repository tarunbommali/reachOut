import { z } from "zod";
export const modes = ["Instant", "Bulk", "Inbound"] as const;
export type Mode = (typeof modes)[number];

export const defaultVoices = {
  English: "P09",
  Telugu: "P12",
  Hindi: "P18",
  Tamil: "P23",
  Kannada: "P28",
  Malayalam: "S18",
  Marathi: "S24",
} as const;
export const languages = Object.keys(defaultVoices);

export const presets = [
  "Office",
  "Call centre",
  "Restaurant / café",
  "Quiet room",
  "Retail store",
];
export const voices = [
  [
    "P09",
    "Male",
    "English",
    "Confident",
    "Clear Indian English for account support",
  ],
  ["P12", "Female", "Telugu", "Warm", "Native Telugu for follow-ups"],
  ["P18", "Male", "Hindi", "Authoritative", "Measured Hindi for service calls"],
  ["P23", "Female", "Tamil", "Expressive", "Native Tamil for enquiries"],
  ["P28", "Male", "Kannada", "Calm", "Soft Kannada for customer support"],
  ["P30", "Female", "English", "Professional", "Neutral English for bookings"],
  [
    "S39",
    "Female",
    "English",
    "Friendly",
    "Conversational English for new leads",
  ],
  ["S18", "Male", "Malayalam", "Clear", "Native Malayalam for appointments"],
  ["S24", "Female", "Marathi", "Soft", "Gentle Marathi for enquiries"],
  ["S51", "Male", "Telugu", "Energetic", "Bright Telugu for admissions"],
  ["S60", "Female", "Hindi", "Conversational", "Everyday Hindi for support"],
] as const;

const language = z.enum(Object.keys(defaultVoices));
const text = (max: number) =>
  z
    .string()
    .max(max)
    .refine((v) => !v.includes("\0"));
const required = (max: number) => text(max).refine((v) => !!v.trim());
const distinct = (max: number) =>
  z
    .array(required(70))
    .max(max)
    .refine(
      (items) =>
        new Set(items.map((i) => i.trim().toLowerCase())).size === items.length,
    );
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const identity = {
  name: required(50),
  role: text(90),
  mode: z.enum(modes),
  language,
  natural: z.boolean(),
};
export const Hire = z.strictObject({
  ...identity,
  role: required(90),
  brief: required(4000),
});
export type Hire = z.infer<typeof Hire>;
export const ConnectorProvider = z.enum([
  "google_calendar",
  "gmail",
  "zoho_crm",
  "hubspot",
  "custom_webhook",
]);
export type ConnectorProvider = z.infer<typeof ConnectorProvider>;

export const ConnectorConfig = z.strictObject({
  provider: ConnectorProvider,
  enabled: z.boolean(),
  accountLabel: text(120),
  webhookUrl: text(500),
});
export type ConnectorConfig = z.infer<typeof ConnectorConfig>;

export const EmployeeChatInput = z.strictObject({
  message: required(1000),
  history: z
    .array(
      z.strictObject({
        role: z.enum(["user", "assistant"]),
        content: required(2000),
      }),
    )
    .max(20)
    .default([]),
});
export type EmployeeChatInput = z.infer<typeof EmployeeChatInput>;

export const EmployeeChatResponse = z.strictObject({
  reply: z.string(),
  citations: z.array(
    z.strictObject({
      title: z.string(),
      kind: z.string(),
      snippet: z.string(),
    }),
  ),
  matchedOutcome: z.string().nullable(),
  stopRequested: z.boolean(),
  latencyMs: z.number().int().nonnegative(),
});
export type EmployeeChatResponse = z.infer<typeof EmployeeChatResponse>;

export const EmployeeId = z.union([z.uuid(), z.literal("farhan")]);
export const EmployeeRecord = z
  .strictObject({
    ...identity,
    id: EmployeeId,
    revision: z.int().positive(),
    original: Hire,
    enabled: z.boolean(),
    archived: z.boolean(),
    languages: z.array(language).max(languages.length - 1),
    voice: z.enum(voices.map((v) => v[0])),
    ambient: z.boolean(),
    preset: z.enum(presets),
    volume: z.int().min(0).max(100),
    afterHours: z.enum([
      "Create a staff task",
      "Offer a callback",
      "End politely",
    ]),
    audience: text(120),
    source: z.enum([
      "",
      "Website form",
      "Lead form",
      "Webhook",
      "Staff request",
    ]),
    instant: z.boolean(),
    delay: z.int().min(0).max(3600),
    attempts: z.int().min(1).max(3),
    interval: z.int().min(1).max(1440),
    start: time,
    end: time,
    script: z.strictObject({
      opening: text(4000),
      instructions: text(4000),
      questions: text(4000),
      objections: text(4000),
      closing: text(4000),
    }),
    knowledge: z
      .array(
        z.strictObject({
          kind: z.enum(["FAQ", "Note", "Example", "URL", "PDF"]),
          title: required(160),
          content: required(4000),
        }),
      )
      .max(100),
    actions: z
      .array(
        z.enum([
          "Transfer to a person",
          "Book appointment",
          "API request",
          "Webhook",
          "WhatsApp",
          "SMS",
          "Update CRM",
        ]),
      )
      .max(7),
    outcomes: distinct(100),
    fields: distinct(100),
    hotRule: text(1000),
    recording: z.boolean(),
    duration: z.int().min(1).max(60),
    timeout: z.int().min(1).max(120),
    fallback: z.enum([
      "Create a staff task",
      "Transfer to staff",
      "End politely",
    ]),
    fallbackNumber: text(20),
    number: text(20),
    connectors: z.array(ConnectorConfig).max(5).default([]),
  })
  .refine(
    (e) =>
      e.original.mode === e.mode &&
      !(e.archived && e.enabled) &&
      e.start < e.end &&
      new Set([e.language, ...e.languages]).size === 1 + e.languages.length &&
      new Set(e.actions).size === e.actions.length &&
      e.knowledge.every(
        (k) =>
          k.kind !== "URL" ||
          (/^https?:\/\//i.test(k.content) && URL.canParse(k.content)),
      ),
  );
export type Employee = z.infer<typeof EmployeeRecord>;
export const NewEmployee = z.strictObject({ id: z.uuid(), hire: Hire });
const openings = {
  Instant: "You requested a call. Is now a good time?",
  Bulk: "I'm following up on your request. Is now a good time?",
  Inbound: "Thank you for calling. How can I help you?",
};
export function createEmployee(id: string, hire: Hire): Employee {
  const { name, role, mode, language, brief, natural } = hire;
  const example = id === "farhan";
  return {
    id,
    revision: 1,
    original: hire,
    name,
    role,
    mode,
    language,
    natural,
    enabled: false,
    archived: false,
    languages: example ? ["Telugu", "Hindi"] : [],
    voice: defaultVoices[language as keyof typeof defaultVoices] ?? "P09",
    afterHours: "Create a staff task",
    audience: "",
    ambient: false,
    preset: "Office",
    volume: 40,
    source: "",
    instant: true,
    delay: 0,
    attempts: 2,
    interval: 30,
    start: "09:00",
    end: "18:00",
    script: {
      opening: `Hello, this is ${name}, an AI assistant. ${openings[mode]}`,
      instructions: brief,
      questions:
        "What do you need help with today?\nWhat have you tried so far?",
      objections:
        "If the caller is busy, ask for a suitable callback time. If they ask for a person, offer a handoff.",
      closing:
        "Thank you for your time. Is there anything else I can help you with?",
    },
    knowledge: [],
    actions: [],
    outcomes: ["Qualified", "No response", "Pending callback"],
    fields: example ? ["Reason for delay"] : [],
    hotRule: "",
    recording: false,
    duration: 5,
    timeout: 10,
    fallback: "Create a staff task",
    fallbackNumber: "",
    number: "",
    connectors: [],
  };
}
export const initialEmployee = createEmployee("farhan", {
  name: "Farhan",
  role: "Accounts Recovery Agent",
  mode: "Instant",
  language: "English",
  natural: true,
  brief:
    "Ask one question at a time. Never request a password, PIN or OTP. Respect a request to stop immediately.",
});
