import { type Code, find, type Spend } from "./data";

/** Every sum in the app goes through here, so all pages agree. */
export const convert = (amount: number, from: Code, to: Code) =>
  (amount * find(to).perEuro) / find(from).perEuro;

/** To the cent. The tiny extra keeps 0.005 from falling the wrong way in binary. */
export const cents = (amount: number) => Math.round(amount * 100 + 1e-6) / 100;

const group = (whole: string) => whole.replace(/\B(?=(\d{3})+$)/g, ",");

/** As few decimals as the number needs: 493, 123.25, 0.0025. Forints have no small change. */
export function figure(amount: number, code: Code) {
  let text = cents(amount).toFixed(2);
  if (amount > 0 && amount < 0.1) text = String(Number(amount.toFixed(4)));
  else if (amount >= 100000 || (code === "HUF" && amount >= 1000)) text = amount.toFixed(0);
  const [whole, rest] = text.split(".");
  return group(whole) + (rest && rest !== "00" ? `.${rest}` : "");
}

/** What was typed, with commas put in but nothing else touched, so "12." stays "12.". */
export function typed(text: string) {
  const [whole, rest] = text.split(".");
  return group(whole) + (rest === undefined ? "" : `.${rest}`);
}

const sign = (text: string, code: Code) =>
  code === "EUR" ? `€${text}` : `${text} ${find(code).symbol}`;

export const money = (amount: number, code: Code) => sign(figure(amount, code), code);

/** For lists of sums: euros always show their cents, so the column reads straight. */
export function price(amount: number, code: Code) {
  const text = figure(amount, code);
  return sign(code === "EUR" && amount < 100000 ? typed(cents(amount).toFixed(2)) : text, code);
}

/** The rate from the stronger money to the weaker: "€1 = 24.65 Kč", never "1 Kč = €0.04". */
export function rate(a: Code, b: Code) {
  const [one, many] = find(a).perEuro <= find(b).perEuro ? [a, b] : [b, a];
  return `${money(1, one)} = ${sign(cents(convert(1, one, many)).toFixed(2), many)}`;
}

/** Each line is rounded to the cent first, so the lines you see add up to the total you see. */
export const total = (spends: Spend[], to: Code) =>
  cents(spends.reduce((sum, { paid, leg }) => sum + cents(convert(paid, leg, to)), 0));

/** The largest type size at which a number still fits, by the width of its figures. */
export function fitSize(text: string, width: number, most: number) {
  let ems = 0;
  for (const mark of text) ems += /[\d€]/.test(mark) ? 0.6 : /[.,\s]/.test(mark) ? 0.28 : 0.66;
  return Math.floor(Math.min(most, width / Math.max(ems, 1)));
}
