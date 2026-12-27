export function formatMoney(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString("en-PK")}`;
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "item";
}

export function roundPkr(value: number): number {
  return Math.round(value);
}

export function normalizePhone(value: string): string {
  return value.replace(/[\s-]/g, "");
}

export function isValidPkPhone(value: string): boolean {
  return /^(?:\+92|0092|0)?3[0-9]{9}$/.test(normalizePhone(value));
}

export function formatPkPhone(value: string): string {
  const digits = normalizePhone(value).replace(/^(?:\+92|0092)/, "0");
  if (/^03[0-9]{9}$/.test(digits)) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
  return value.trim();
}

export function nowInKarachi(): Date {
  // Store UTC timestamps; display in Asia/Karachi at render/API formatting points.
  return new Date();
}

export function formatDateTimeKarachi(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Karachi",
  }).format(date);
}

export function formatDateKarachi(value: Date | string): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeZone: "Asia/Karachi",
  }).format(date);
}
