export type Way = { id: "day" | "ten" | "month"; name: string; text: string; cost: number };

const PRICE = {
  full: { day: 12, ten: 100, month: 48 },
  less: { day: 9, ten: 75, month: 36 },
};
export const SHOES = 3;

/** What a month costs each way. Shoes are free with a month pass. */
export function ways(visits: number, student: boolean, own: boolean): Way[] {
  const p = student ? PRICE.less : PRICE.full;
  const shoes = own ? 0 : SHOES * visits;
  return [
    { id: "day", name: "Day by day", text: `£${p.day} a visit`, cost: visits * p.day + shoes },
    {
      id: "ten",
      name: "Card of ten",
      text: `£${p.ten}, no end date`,
      cost: (visits * p.ten) / 10 + shoes,
    },
    { id: "month", name: "Month", text: `£${p.month}, shoes included`, cost: p.month },
  ];
}

export const cheapest = (list: Way[]) =>
  list.reduce((best, way) => (way.cost < best.cost ? way : best));

export const money = (n: number) => (Number.isInteger(n) ? `£${n}` : `£${n.toFixed(2)}`);
