/**
 * One quoted CSV cell. Spreadsheets run text that starts with = + - or @ as a
 * formula, and leads are typed by strangers, so those get a leading apostrophe.
 * Plain phone numbers (+447…) are harmless and stay as they are.
 */
export function csvCell(value: unknown): string {
  const text = String(value ?? "");
  const risky = /^\s*[=+\-@\uFF1D\uFF0B\uFF0D\uFF20]/.test(text) && !/^\+?[\d ]+$/.test(text);
  return `"${(risky ? `'${text}` : text).replace(/"/g, '""')}"`;
}
