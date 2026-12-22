/** Link zum Anrufen. Nur Ziffern und ein führendes Plus, damit nichts Fremdes im Link landet. */
export function telHref(phone: string): string {
  const trimmed = phone.trim();
  const digits = trimmed.replace(/[^\d]/g, "");
  return `tel:${trimmed.startsWith("+") ? "+" : ""}${digits}`;
}
