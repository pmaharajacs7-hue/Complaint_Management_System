export const MAX_COMPLAINT_WORDS = 200;
export const MAX_SOLUTION_WORDS = 500;

export function countWords(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

/** Accepts 9876543210, +91 98765 43210, 09876543210 -> returns 10 digits or null. */
export function normalizePhone(raw: string): string | null {
  let d = raw.replace(/[\s\-()]/g, "");
  if (d.startsWith("+91")) d = d.slice(3);
  else if (d.startsWith("91") && d.length === 12) d = d.slice(2);
  else if (d.startsWith("0") && d.length === 11) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

export const STATUS_LABEL: Record<string, string> = {
  pending: "நிலுவையில்",
  in_progress: "நடவடிக்கையில்",
  solved: "தீர்க்கப்பட்டது",
};

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("ta-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
