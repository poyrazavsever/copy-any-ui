/** All money is in whole pence, so nothing is lost to rounding on the way. */
export const COFFEE = { price: 360, make: 85 };
export const MONTHLY = 1600;

/** What the customer's phone shows. A code works once, so every stamp brings the next. */
export const CODES = ["4827", "9315", "2064", "7158", "3690", "8241", "5073"];

export const pounds = (pence: number) =>
  `£${(pence / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const ORDINALS: Record<number, string> = {
  5: "fifth",
  6: "sixth",
  7: "seventh",
  8: "eighth",
  9: "ninth",
  10: "tenth",
  11: "eleventh",
  12: "twelfth",
};
export const ordinal = (n: number) => ORDINALS[n] ?? `${n}th`;

export type Deal = {
  /** What a customer pays for one, in pence. */
  price: number;
  /** What one costs the shop to make, in pence. */
  make: number;
  /** Which one is free: 10 means nine are paid for. */
  every: number;
  /** How many full cards out of 100 are really handed in. */
  redeemed: number;
};

/** Everything is counted over 100 full cards. */
export function dealCost({ price, make, every, redeemed }: Deal) {
  const paid = (every - 1) * 100;
  const sales = paid * price;
  const kept = price - make;
  const side = (lost: number) => ({
    lost,
    share: (lost / sales) * 100,
    /** Extra paid ones needed before the shop is even again. */
    cover: Math.ceil(lost / kept),
  });
  return {
    paid,
    sales,
    /** The free one is a visit that would not have happened: only the making is lost. */
    extra: side(redeemed * make),
    /** They would have paid for it anyway: the whole price is lost. */
    instead: side(redeemed * price),
  };
}
