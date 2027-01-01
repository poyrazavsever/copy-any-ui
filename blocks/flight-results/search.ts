import { useMemo, useState } from "react";
import {
  AIRLINES,
  CLOSES,
  DAYS,
  endOf,
  type Flight,
  flightsOn,
  lengthOf,
  OPENS,
  SEARCHED,
  startOf,
  type Way,
} from "./data";

export type Sort = "price" | "length" | "early";
export type Filter = {
  /** Most stops you accept. */
  stops: 0 | 1 | 2;
  /** Only prices that include a cabin bag. */
  cabin: boolean;
  after: number;
  before: number;
};
export type Bags = { cabin: boolean; hold: boolean };
export type Pick = { flight: Flight; date: number; bags: Bags };

const OPEN: Filter = { stops: 2, cabin: false, after: OPENS, before: CLOSES };
const NO_BAGS: Bags = { cabin: false, hold: false };

const order: Record<Sort, (a: Flight, b: Flight) => number> = {
  price: (a, b) => a.price - b.price || startOf(a) - startOf(b),
  length: (a, b) => lengthOf(a) - lengthOf(b) || a.price - b.price,
  early: (a, b) => startOf(a) - startOf(b) || a.price - b.price,
};

export const bagCost = (flight: Flight, bags: Bags) => {
  const { cabin, hold } = AIRLINES[flight.airline];
  return (bags.cabin ? cabin : 0) + (bags.hold ? hold : 0);
};
export const costOf = (pick: Pick) => pick.flight.price + bagCost(pick.flight, pick.bags);

/** All of the page's state. Replace `flightsOn` with your own search. */
export function useSearch() {
  const [way, setWay] = useState<Way>("out");
  const [dates, setDates] = useState(SEARCHED);
  const [sort, setSort] = useState<Sort>("early");
  const [filters, setFilters] = useState<Record<Way, Filter>>({
    out: OPEN,
    back: OPEN,
  });
  const [picks, setPicks] = useState<Partial<Record<Way, Pick>>>({});
  const [bags, setBags] = useState<Record<string, Bags>>({});

  const date = dates[way];
  const filter = filters[way];
  const all = useMemo(() => flightsOn(way, date), [way, date]);
  const shown = all
    .filter(
      (f) =>
        f.legs.length - 1 <= filter.stops &&
        (!filter.cabin || AIRLINES[f.airline].cabin === 0) &&
        startOf(f) >= filter.after &&
        endOf(f) <= filter.before,
    )
    .sort(order[sort]);

  const bagsOf = (f: Flight) => bags[f.id] ?? NO_BAGS;
  const pick = (flight: Flight) => {
    setPicks({ ...picks, [way]: { flight, date, bags: bagsOf(flight) } });
    if (way === "out" && !picks.back) setWay("back");
  };
  return {
    way,
    setWay,
    date,
    setDate: (d: number) => setDates({ ...dates, [way]: d }),
    days: DAYS[way],
    sort,
    setSort,
    filter,
    change: (f: Partial<Filter>) => setFilters({ ...filters, [way]: { ...filter, ...f } }),
    clear: () => setFilters({ ...filters, [way]: OPEN }),
    all,
    shown,
    picks,
    pick,
    drop: (w: Way) => {
      setPicks({ ...picks, [w]: undefined });
      setWay(w);
    },
    bagsOf,
    /** Bags of a flight that is already picked change the sum at once. */
    setBags: (flight: Flight, next: Bags) => {
      setBags({ ...bags, [flight.id]: next });
      const mine = picks[way];
      if (mine?.flight.id === flight.id) setPicks({ ...picks, [way]: { ...mine, bags: next } });
    },
    total: (picks.out ? costOf(picks.out) : 0) + (picks.back ? costOf(picks.back) : 0),
  };
}
export type Search = ReturnType<typeof useSearch>;
