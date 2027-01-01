import { Check, Minus, Plus } from "lucide-react";
import s from "./dash-site-plan.module.css";
import { fridayBefore, mondayOf, TRADES } from "./data";
import { find, lengthOf, type Plan, roomOf, type Spans } from "./plan";

const weeks = (n: number) => `${n} ${n === 1 ? "week" : "weeks"}`;

export function JobPanel({
  id,
  plan,
  spans,
  onMove,
  onStretch,
  onDone,
}: {
  id: string;
  plan: Plan;
  spans: Spans;
  onMove: (id: string, start: number) => void;
  onStretch: (id: string, end: number) => void;
  onDone: (id: string) => void;
}) {
  const job = find(id);
  const { start, end } = spans[id];
  const done = !!plan.done[id];
  const open = job.waitsFor.filter((w) => !plan.done[w]).map(find);
  const room = roomOf(plan, id);

  return (
    <section aria-label={job.name} className={s.job}>
      <div className={s.jobHead}>
        <h2>{job.name}</h2>
        <p>
          {TRADES[job.trade]}, {mondayOf(start)} to {fridayBefore(end)}
        </p>
      </div>
      <div className={s.steps}>
        <Stepper
          disabled={done}
          less="Start a week earlier"
          more="Start a week later"
          name="Starts in"
          onStep={(by) => onMove(id, start + by)}
          value={`Week ${start + 1}`}
        />
        <Stepper
          disabled={done}
          less="Take a week less"
          more="Take a week more"
          name="Takes"
          onStep={(by) => onStretch(id, end + by)}
          value={weeks(lengthOf(plan, id))}
        />
      </div>
      <p className={s.room}>
        {done
          ? "Done. Its weeks are fixed."
          : room
            ? `Can slip ${weeks(room)} before the moving day moves.`
            : "No room. A week lost here moves the moving day."}
      </p>
      <button
        className={s.done}
        disabled={!done && open.length > 0}
        onClick={() => onDone(id)}
        type="button"
      >
        {!done && !open.length && <Check aria-hidden="true" size={18} />}
        {done
          ? "Open it again"
          : open.length
            ? `Waits for ${open[0].name.toLowerCase()}`
            : "Mark done"}
      </button>
    </section>
  );
}

function Stepper({
  name,
  value,
  less,
  more,
  disabled,
  onStep,
}: {
  name: string;
  value: string;
  less: string;
  more: string;
  disabled: boolean;
  onStep: (by: number) => void;
}) {
  return (
    <div className={s.stepper}>
      <span>{name}</span>
      <div>
        <button aria-label={less} disabled={disabled} onClick={() => onStep(-1)} type="button">
          <Minus aria-hidden="true" size={16} />
        </button>
        <strong>{value}</strong>
        <button aria-label={more} disabled={disabled} onClick={() => onStep(1)} type="button">
          <Plus aria-hidden="true" size={16} />
        </button>
      </div>
    </div>
  );
}
