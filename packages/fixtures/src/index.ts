import type {
  BusinessState,
  FixturePhones,
  Member,
  Person,
} from "@reachout/domain";

// Explicit synthetic aliases for the original snapshot IDs. Never infer an
// existing phone identity from a masked suffix.
export const fixturePhones: FixturePhones = {
  sahaja: {
    "+919000000482": "phone-482",
    "+919000000761": "phone-761",
    "+919000000329": "phone-329",
    "+919000000946": "phone-946",
    "+919000000630": "phone-630",
    "+919000000023": "phone-023",
  },
  nava: { "+919000000482": "phone-482" },
};

const sahaja = {
  id: "sahaja",
  name: "reachOut",
  city: "Hyderabad",
  offer: "Weekend Excel",
};
const nava = {
  id: "nava",
  name: "Nava Learning",
  city: "Pune",
  offer: "Spoken English",
};
export const members: Member[] = [
  {
    id: "meera",
    active: true,
    backupId: "rep",
    name: "Meera Rao",
    role: "manager",
    business: sahaja.name,
    businessId: sahaja.id,
  },
  {
    id: "owner",
    active: true,
    name: "Anil Kumar",
    role: "owner",
    business: sahaja.name,
    businessId: sahaja.id,
  },
  {
    id: "rep",
    active: true,
    backupId: "meera",
    name: "Diya Patel",
    role: "representative",
    business: sahaja.name,
    businessId: sahaja.id,
  },
  {
    id: "qa",
    active: true,
    name: "Isha Das",
    role: "reviewer",
    business: sahaja.name,
    businessId: sahaja.id,
  },
  {
    id: "second",
    active: true,
    name: "Arun Shah",
    role: "manager",
    business: nava.name,
    businessId: nava.id,
  },
  {
    id: "ops",
    active: true,
    name: "Neha Roy",
    role: "platform",
    business: null,
    businessId: null,
  },
];
export const invitees: Member[] = [
  {
    id: "tara",
    name: "Tara Sen",
    active: false,
    role: "representative",
    business: sahaja.name,
    businessId: sahaja.id,
  },
  {
    id: "nikhil",
    name: "Nikhil Roy",
    active: false,
    role: "representative",
    business: sahaja.name,
    businessId: sahaja.id,
  },
];
const person = (
  id: string,
  name: string,
  last: string,
  time: string | null,
  note: string,
  extra: Partial<Person> = {},
): Person => ({
  id,
  name,
  number: "+91 ••••• ••" + last,
  phoneId: "phone-" + last,
  time,
  note,
  assignedTo: "meera",
  owner: "Meera",
  purposes: ["Demo"],
  language: "Telugu",
  status: "open",
  booking: "none",
  slot: null,
  stopped: false,
  ...extra,
});
export const seeds: BusinessState[] = [
  {
    company: sahaja,
    version: 1,
    audit: [],
    contacts: [
      person(
        "kavya",
        "Kavya Reddy",
        "482",
        "17:00",
        "రేపు సాయంత్రం ఐదింటికి కాల్ చేయండి.",
      ),
      person("asha", "Asha Singh", "761", "17:30", "वीकेंड बैच की फीस बताइए।", {
        language: "Hindi",
        purposes: ["Fees"],
      }),
      person(
        "imran",
        "Imran Khan",
        "329",
        "18:00",
        "शनिवार का डेमो बुक करना है।",
        { language: "Hindi" },
      ),
      person(
        "ravi",
        "Ravi Teja",
        "482",
        null,
        "Requested a custom quote for a group of five.",
        { status: "help", purposes: ["Fees"], reviewDue: "16:30" },
      ),
      person(
        "sana",
        "Sana Ali",
        "946",
        null,
        "Demo confirmed for 24 Dec at 10 am.",
        {
          assignedTo: "rep",
          owner: "Diya",
          status: "fulfilled",
          booking: "confirmed",
          purposes: [],
        },
      ),
      person(
        "sai",
        "Sai Kumar",
        "630",
        null,
        "Demo confirmed for 24 Dec at 2 pm.",
        { status: "fulfilled", booking: "confirmed", purposes: [] },
      ),
      person(
        "priya",
        "Priya Rao",
        "023",
        null,
        "Previous stop remains active.",
        { stopped: true, status: "stopped", purposes: [] },
      ),
    ],
  },
  {
    company: nava,
    version: 1,
    audit: [],
    contacts: [
      person("dev", "Dev Joshi", "482", "18:00", "शाम को फ़ोन कीजिए।", {
        assignedTo: "second",
        owner: "Arun",
        language: "Hindi",
      }),
    ],
  },
];
