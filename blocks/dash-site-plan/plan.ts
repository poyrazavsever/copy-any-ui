import { JOBS, type Job, WEEKS } from "./data";

export type Span = { start: number; end: number };
export type Spans = Record<string, Span>;

export type Plan = {
  /** Moved or stretched jobs only. */
  changes: Record<string, { notBefore?: number; length?: number }>;
  rain: number[];
  /** Finished jobs keep the weeks they had. */
  done: Spans;
};

export const START: Plan = { changes: {}, rain: [], done: {} };

export const find = (id: string) => JOBS.find((j) => j.id === id) as Job;
export const followers = (id: string) => JOBS.filter((j) => j.waitsFor.includes(id));
export const lengthOf = (plan: Plan, id: string) => plan.changes[id]?.length ?? find(id).length;

/** The first week the jobs before it allow. */
export const freeFrom = (spans: Spans, id: string) =>
  Math.max(0, ...find(id).waitsFor.map((w) => spans[w].end));

export function schedule(plan: Plan): Spans {
  const spans: Spans = {};
  for (const job of JOBS) {
    if (plan.done[job.id]) {
      spans[job.id] = plan.done[job.id];
      continue;
    }
    const wet = (week: number) => job.outdoor && plan.rain.includes(week);
    const change = plan.changes[job.id];
    let start = Math.max(change?.notBefore ?? job.notBefore, freeFrom(spans, job.id));
    while (wet(start)) start++;
    let end = start;
    for (let left = lengthOf(plan, job.id); left > 0; end++) if (!wet(end)) left--;
    spans[job.id] = { start, end };
  }
  return spans;
}

export const finishOf = (spans: Spans) => Math.max(...Object.values(spans).map((s) => s.end));

export const fits = (plan: Plan) => finishOf(schedule(plan)) <= WEEKS;

export const change = (
  plan: Plan,
  id: string,
  next: { notBefore?: number; length?: number },
): Plan => ({
  ...plan,
  changes: { ...plan.changes, [id]: { ...plan.changes[id], ...next } },
});

/** Weeks a job can slip before the moving day moves. */
export function roomOf(plan: Plan, id: string) {
  const spans = schedule(plan);
  const finish = finishOf(spans);
  let room = 0;
  while (
    room < WEEKS &&
    finishOf(schedule(change(plan, id, { notBefore: spans[id].start + room + 1 }))) <= finish
  )
    room++;
  return room;
}

/** The jobs without any room. */
export const criticalOf = (plan: Plan) =>
  new Set(JOBS.filter((j) => !plan.done[j.id] && roomOf(plan, j.id) === 0).map((j) => j.id));

/** How many links lie between a job and the one that was pushed. */
export function distances(from: string | null) {
  const far: Record<string, number> = {};
  for (const job of JOBS) {
    if (job.id === from) far[job.id] = 0;
    else {
      const before = job.waitsFor.map((w) => far[w]).filter((d) => d !== undefined);
      if (before.length) far[job.id] = Math.max(...before) + 1;
    }
  }
  return far;
}

/** Part of a job that is finished at the end of a week. */
export const partDone = (span: Span, week: number) =>
  Math.min(1, Math.max(0, (week - span.start) / (span.end - span.start)));

/** A finished job opens again together with everything built on it. */
export function reopen(plan: Plan, id: string): Plan {
  const done = { ...plan.done };
  for (const other of Object.keys(distances(id))) delete done[other];
  return { ...plan, done };
}
