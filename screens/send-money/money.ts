/** The amount is kept as typed ("48.5"), and counted in whole cents so sums never drift. */
export function toCents(typed: string) {
  const [whole = "0", part = ""] = typed.split(".");
  return Number(whole || "0") * 100 + Number(part.padEnd(2, "0"));
}

/** 21180 becomes "€211.80", and 4800 becomes "€48" when `short`. */
export function euros(cents: number, short = false) {
  const whole = group(String(Math.floor(cents / 100)));
  const part = String(cents % 100).padStart(2, "0");
  return short && part === "00" ? `€${whole}` : `€${whole}.${part}`;
}

/** Puts the comma into thousands. */
export function group(whole: string) {
  return whole.replace(/\B(?=(\d{3})+$)/g, ",");
}

/** What the amount becomes after a key, or null when the key can't do anything. */
export function press(typed: string, key: string): string | null {
  if (key === "back") return typed ? typed.slice(0, -1) : null;
  const [whole = "", part] = typed.split(".");
  if (key === ".") return part === undefined ? `${typed || "0"}.` : null;
  if (part !== undefined) return part.length < 2 ? typed + key : null;
  if (whole === "0" || whole === "") return key === "0" && whole === "0" ? null : key;
  return whole.length < 4 ? typed + key : null;
}
