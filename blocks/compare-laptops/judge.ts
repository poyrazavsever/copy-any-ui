import { type Laptop, type Matter, MEASURES, type Measure, pounds } from "./data";

export const bestOf = (m: Measure, all: Laptop[]) =>
  (m.better === "low" ? Math.min : Math.max)(...all.map(m.of));

const gap = (a: number, b: number) => Number(Math.abs(a - b).toFixed(2));

export const words = (m: Measure, l: Laptop, all: Laptop[]) => {
  const best = bestOf(m, all);
  const d = gap(m.of(l), best);
  if (d) return m.worse(d);
  return all.filter((x) => m.of(x) === best).length > 1 ? `${m.best}, shared` : m.best;
};

/** How far apart the machines are on one measure, from 0 to 1. */
const spread = (m: Measure, all: Laptop[]) => {
  const v = all.map(m.of);
  return 1 - Math.min(...v) / Math.max(...v);
};

/** What you asked for comes first, then whatever differs the most. */
export const orderOf = (all: Laptop[], wishes: Matter[]) => {
  const rank = (m: Measure) => {
    const i = m.matter ? wishes.indexOf(m.matter) : -1;
    return i < 0 ? 99 : i;
  };
  return [...MEASURES].sort((a, b) => rank(a) - rank(b) || spread(b, all) - spread(a, all));
};

const LIST = new Intl.ListFormat("en-GB");

/** A reasoned suggestion. The first wish counts most; each later one counts a little less. */
export const suggest = (all: Laptop[], wishes: Matter[], price: (l: Laptop) => number) => {
  if (!wishes.length || all.length < 2) return null;
  const asked = wishes.map((w) => MEASURES.find((m) => m.matter === w) as Measure);
  const score = (l: Laptop) =>
    asked.reduce((sum, m, i) => {
      const v = m.of(l);
      const best = bestOf(m, all);
      return sum + (m.better === "low" ? best / v : v / best) * 0.8 ** i;
    }, 0);
  const [first, second] = [...all].sort((a, b) => score(b) - score(a) || price(a) - price(b));
  const won: string[] = [];
  const lost: string[] = [];
  for (const m of asked) {
    const d = gap(m.of(first), m.of(second));
    if (!d) continue;
    const wins = m.better === "low" ? m.of(first) < m.of(second) : m.of(first) > m.of(second);
    (wins ? won : lost).push(m.gain(d));
  }
  const more = price(first) - price(second);
  const cost = more
    ? `The ${first.name} costs ${pounds(Math.abs(more))} ${more > 0 ? "more" : "less"}.`
    : "They cost the same.";
  return {
    first,
    why: won.length ? `It ${LIST.format(won)} than the ${second.name}.` : "",
    but: lost.length ? `The ${second.name} ${LIST.format(lost)}.` : "",
    cost,
  };
};
