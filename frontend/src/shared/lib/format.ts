export function formatIstTime(time24: string | null | undefined): string {
  if (!time24 || !time24.includes(":")) return "";
  const [hoursStr, minutes] = time24.split(":");
  const hours = Number(hoursStr);
  if (Number.isNaN(hours) || !minutes) return "";
  const hour12 = ((hours + 11) % 12) + 1;
  return `${hour12}:${minutes} ${hours >= 12 ? "pm" : "am"}`;
}

export function formatIstDateTime(iso: string): string {
  return `${new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST`;
}

export function formatIstInstant(iso: string): string {
  return formatCallbackInstant(iso);
}

export function formatCallbackInstant(
  iso: string,
  timeZone = "Asia/Kolkata",
): string {
  return `${new Date(iso).toLocaleString("en-IN", {
    timeZone,
    dateStyle: "medium",
    timeStyle: "short",
  })} ${timeZone === "Asia/Kolkata" ? "IST" : timeZone}`;
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function getAvatarTone(name: string): 0 | 1 | 2 | 3 | 4 {
  const code = name.charCodeAt(0) || 0;
  return (code % 5) as 0 | 1 | 2 | 3 | 4;
}

export function getSpeechLangCode(language: string): "te" | "hi" | undefined {
  if (language === "Telugu") return "te";
  if (language === "Hindi") return "hi";
  return undefined;
}
