/** UUID v4 ohne Zusatzpaket: dient nur als Kennung, die einen zweiten Versuch nicht doppelt anlegt. */
export function newUuid(random: () => number = Math.random): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = Math.floor(random() * 16);
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}
