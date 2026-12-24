export const items = [
  { id: "coat", name: "Harbour coat", detail: "Ink wool, size 38", price: 340 },
  { id: "trousers", name: "Pleated trousers", detail: "Oat flannel, size 38", price: 165 },
] as const;

export const ways = [
  {
    id: "standard",
    name: "Standard",
    detail: "3 to 5 days, free",
    line: "Standard, 3-5 days",
    price: 0,
  },
  { id: "express", name: "Express", detail: "Tomorrow, €15", line: "Express, tomorrow", price: 15 },
  {
    id: "studio",
    name: "Studio pickup",
    detail: "From Friday, free",
    line: "Pickup, from Friday",
    price: 0,
  },
] as const;

export type WayId = (typeof ways)[number]["id"];
export type Pay = "card" | "transfer";
export type FieldId =
  | "email"
  | "phone"
  | "first"
  | "last"
  | "street"
  | "code"
  | "city"
  | "country"
  | "card"
  | "until"
  | "cvc";
export type Values = Record<FieldId, string>;

export const empty: Values = {
  email: "",
  phone: "",
  first: "",
  last: "",
  street: "",
  code: "",
  city: "",
  country: "Belgium",
  card: "",
  until: "",
  cvc: "",
};

export const countries = ["Belgium", "Denmark", "France", "Germany", "Netherlands", "Norway"];

export const money = (v: number) => v.toFixed(2);

/** What is typed, put in the shape it is read in. */
export function shape(id: FieldId, v: string) {
  const digits = v.replace(/\D/g, "");
  if (id === "card") return digits.slice(0, 16).replace(/(.{4})(?=.)/g, "$1 ");
  if (id === "cvc") return digits.slice(0, 3);
  if (id === "until") {
    const d = (/^[2-9]/.test(digits) ? `0${digits}` : digits).slice(0, 4);
    return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d;
  }
  return v;
}

/** What is wrong with a field, in words that say how to put it right. */
export function wrong(id: FieldId, raw: string): string | null {
  const v = raw.trim();
  switch (id) {
    case "email":
      if (!v) return "We send the receipt here";
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? null : "This address is missing a part";
    case "phone":
      if (!v) return null;
      return v.replace(/\D/g, "").length >= 7 ? null : "A few digits are missing";
    case "first":
      return v ? null : "Who is it for?";
    case "last":
      return v ? null : "For the name on the box";
    case "street":
      if (!v) return "Where should we send it?";
      return /\d/.test(v) ? null : "Add the house number";
    case "code":
      return v.length >= 4 ? null : "At least four characters";
    case "city":
      return v.length > 1 ? null : "Which city?";
    case "card":
      return v.replace(/\D/g, "").length === 16 ? null : "Sixteen digits, please";
    case "until": {
      const [m, y] = v.split(" / ").map(Number);
      if (!y || m < 1 || m > 12) return "Month and year, like 04 / 29";
      return new Date(2000 + y, m) > new Date() ? null : "This card has run out";
    }
    case "cvc":
      return v.length === 3 ? null : "Three digits";
    default:
      return null;
  }
}

/** The fields that must be right for this way of getting it and paying for it. */
export function needed(way: WayId, pay: Pay): FieldId[] {
  return [
    "email",
    "phone",
    "first",
    "last",
    ...(way === "studio" ? [] : (["street", "code", "city", "country"] as const)),
    ...(pay === "card" ? (["card", "until", "cvc"] as const) : []),
  ];
}

export type Line = { id: string; left: string; right?: string };

/** One printed line for each finished answer. */
export function linesFor(v: Values, way: WayId, pay: Pay): Line[] {
  const ok = (...ids: FieldId[]) => ids.every((id) => !wrong(id, v[id]) && v[id].trim());
  const out: Line[] = [];
  if (ok("email")) out.push({ id: "email", left: v.email.trim() });
  if (ok("phone")) out.push({ id: "phone", left: `Tel ${v.phone.trim()}` });
  if (ok("first", "last")) out.push({ id: "name", left: `For ${v.first.trim()} ${v.last.trim()}` });
  if (way !== "studio") {
    if (ok("street")) out.push({ id: "street", left: v.street.trim() });
    if (ok("code", "city"))
      out.push({ id: "city", left: `${v.code.trim()} ${v.city.trim()}, ${v.country}` });
  }
  if (pay === "card" && ok("card"))
    out.push({ id: "card", left: `Card ending ${v.card.slice(-4)}` });
  if (pay === "transfer") out.push({ id: "transfer", left: "By bank transfer" });
  return out;
}
