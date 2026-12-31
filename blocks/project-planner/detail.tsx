"use client";

import { useState } from "react";
import { date, end, GOAL, type Placed, short, weekday } from "./plan";
import s from "./project-planner.module.css";

const notes: Record<string, { text: string; steps: string[] }> = {
  measure: {
    text: "Bring the long tape. The columns are not where the drawing says.",
    steps: ["Length and width", "Every column", "Height under the crane"],
  },
  plan: {
    text: "Lathes near the big door, everything loud at the back.",
    steps: ["Draw the walkways", "Place the machines", "Ask the two who use them"],
  },
  order: {
    text: "Same supplier as last time. They need a week, so do not wait.",
    steps: ["Count the shelves", "Order"],
  },
  power: {
    text: "Three-phase on the north wall. The electrician has the key.",
    steps: ["Agree the date", "Mark the sockets", "Test every line", "Sign it off"],
  },
  paint: {
    text: "White above, grey below. Windows open for two nights.",
    steps: ["Mask the sockets", "First coat", "Second coat"],
  },
  racks: {
    text: "Four people for two hours, then two are enough.",
    steps: ["Fix to the wall", "Label the shelves"],
  },
  papers: {
    text: "The old policy ends with the lease. No gap, please.",
    steps: ["Send the new address", "Get it in writing"],
  },
  move: {
    text: "Heaviest first. The lorry comes at seven.",
    steps: ["Drain the oil", "Lorry", "Level the feet"],
  },
  tell: {
    text: "One letter, one sign on the old door.",
    steps: ["Write it", "Print it", "Post it"],
  },
  open: { text: "Coffee at eight, first job at nine.", steps: ["Hand out keys"] },
};

export function Card({
  plan,
  open,
  setOpen,
}: {
  plan: Placed[];
  open: string;
  setOpen: (id: string) => void;
}) {
  const [ticked, setTicked] = useState<string[]>(["power0", "power1"]);
  const job = plan.find((p) => p.id === open) ?? plan[0];
  const before = plan.filter((p) => job.after.includes(p.id));
  const behind = plan.filter((p) => p.after.includes(job.id));
  const { text, steps } = notes[job.id];
  const jump = (list: Placed[]) =>
    list.length
      ? list.map((p) => (
          <button key={p.id} type="button" onClick={() => setOpen(p.id)}>
            {p.name}
          </button>
        ))
      : "Nothing";
  return (
    <section className={s.card} id="job" aria-labelledby="card-title">
      <h2 id="card-title">{job.name}</h2>
      <dl>
        <div>
          <dt>Who</dt>
          <dd>{job.who}, and nobody else</dd>
        </div>
        <div>
          <dt>When</dt>
          <dd data-late={job.late || undefined}>
            {short(job.from)} to {short(job.to)}
          </dd>
        </div>
        <div>
          <dt>Waits for</dt>
          <dd>{jump(before)}</dd>
        </div>
        <div>
          <dt>Holds up</dt>
          <dd>{jump(behind)}</dd>
        </div>
      </dl>
      <div className={s.note}>
        <p>{text}</p>
        <fieldset aria-label="Steps">
          {steps.map((t, i) => {
            const id = job.id + i;
            return (
              <label key={id}>
                <input
                  type="checkbox"
                  checked={ticked.includes(id)}
                  onChange={() =>
                    setTicked(
                      ticked.includes(id) ? ticked.filter((x) => x !== id) : [...ticked, id],
                    )
                  }
                />
                <span>{t}</span>
              </label>
            );
          })}
        </fieldset>
      </div>
    </section>
  );
}

/** The summary for the first Friday, 24 May, written from the plan as it stands. */
export function Letter({ plan }: { plan: Placed[] }) {
  const today = 4;
  const last = end(plan);
  const late = plan.filter((p) => p.late);
  const done = plan.filter((p) => p.to <= today);
  const now = plan.filter((p) => p.from <= today && p.to > today);
  const next = plan.filter((p) => p.from > today && p.from <= today + 5);
  const say = (l: Placed[]) => l.map((p) => `${p.name} (${p.who})`).join(", ") || "nothing";
  return (
    <section className={s.letter} aria-labelledby="letter-title">
      <h2 id="letter-title">On Friday at four, one email. That is the whole meeting.</h2>
      <article aria-label="Example of the Friday email">
        <h3>
          {last > GOAL
            ? `New hall: ${weekday(last)} ${date(last)}, not ${date(GOAL)}`
            : `New hall: still ${weekday(last)} ${date(last)}`}
        </h3>
        <p>Hello all,</p>
        <p>Finished this week: {say(done)}.</p>
        <p>Still going on Monday: {say(now)}.</p>
        <p>Starting next week: {say(next)}.</p>
        <p>
          {late.length
            ? `Running late: ${say(late)}. Please talk to each other before Monday.`
            : "Nothing is late. Have a good weekend."}
        </p>
      </article>
    </section>
  );
}
