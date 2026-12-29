"use client";

import { Check, Plus, X } from "lucide-react";
import {
  createContext,
  type FormEvent,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";
import { DAYS, type Job, ready } from "./data";
import s from "./tailor-alterations.module.css";

type Slip = {
  jobs: Job[];
  day: number;
  setDay: (day: number) => void;
  put: (job: Job) => void;
  drop: (id: string) => void;
};

const SlipContext = createContext<Slip | null>(null);

export function useSlip() {
  const slip = useContext(SlipContext);
  if (!slip) throw new Error("useSlip needs a SlipProvider");
  return slip;
}

export function SlipProvider({ children }: { children: ReactNode }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [day, setDay] = useState(1);
  const value = useMemo<Slip>(
    () => ({
      jobs,
      day,
      setDay,
      put: (job) =>
        setJobs((now) =>
          now.some((j) => j.id === job.id)
            ? now.map((j) => (j.id === job.id ? job : j))
            : [...now, job],
        ),
      drop: (id) => setJobs((now) => now.filter((j) => j.id !== id)),
    }),
    [jobs, day],
  );
  return <SlipContext.Provider value={value}>{children}</SlipContext.Provider>;
}

const sum = (jobs: Job[]) => jobs.reduce((total, job) => total + job.price, 0);

export function SlipLink() {
  const { jobs } = useSlip();
  return (
    <a className={s.slipLink} href="#slip">
      Your slip
      <span>{jobs.length ? `£${sum(jobs)}` : "empty"}</span>
    </a>
  );
}

export function DayPicker({ label }: { label: string }) {
  const { day, setDay } = useSlip();
  return (
    <fieldset className={s.days}>
      <legend>{label}</legend>
      {DAYS.map((name, i) => (
        <button
          key={name}
          type="button"
          aria-label={name}
          aria-pressed={i === day}
          onClick={() => setDay(i)}
        >
          {name.slice(0, 2)}
        </button>
      ))}
    </fieldset>
  );
}

/** Price list lines. Tapping one puts the job on the slip, tapping again takes it off. */
export function JobList({ jobs, label }: { jobs: Job[]; label: string }) {
  const slip = useSlip();
  return (
    <ul className={s.jobs} aria-label={label}>
      {jobs.map((job) => {
        const on = slip.jobs.some((j) => j.id === job.id);
        return (
          <li key={job.id}>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => (on ? slip.drop(job.id) : slip.put(job))}
            >
              <span>{job.name}</span>
              <small>
                {job.days} {job.days === 1 ? "day" : "days"}
              </small>
              <b>£{job.price}</b>
              {on ? <Check aria-hidden="true" /> : <Plus aria-hidden="true" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function SlipForm() {
  const { jobs, day, drop } = useSlip();
  const [name, setName] = useState("");
  const [sent, setSent] = useState(false);
  const done = ready(day, Math.max(0, ...jobs.map((job) => job.days)));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setSent(true);
  };

  if (sent)
    return (
      <div className={s.slip} role="status">
        <h2>See you on {DAYS[day]}</h2>
        <p>
          {name}, bring the clothes and the shoes you wear with them. We pin everything on you
          before we cut, and the price is fixed then.
        </p>
        <button type="button" className={s.red} onClick={() => setSent(false)}>
          Change the slip
        </button>
      </div>
    );

  return (
    <form className={s.slip} onSubmit={submit}>
      <h2>Your slip</h2>
      {jobs.length ? (
        <ul className={s.lines}>
          {jobs.map((job) => (
            <li key={job.id}>
              <span>{job.name}</span>
              <b>£{job.price}</b>
              <button type="button" aria-label={`Remove ${job.name}`} onClick={() => drop(job.id)}>
                <X aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          Nothing on it yet. Pull a pin at the top or tap a line in the price list. You can also
          just walk in.
        </p>
      )}
      <DayPicker label="I bring it in on" />
      {jobs.length > 0 && (
        <dl className={s.total}>
          <div>
            <dt>Together</dt>
            <dd>£{sum(jobs)}</dd>
          </div>
          <div>
            <dt>All ready</dt>
            <dd>
              {done.day}, {done.week}
            </dd>
          </div>
        </dl>
      )}
      <label className={s.field}>
        Your name
        <input
          required
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <button type="submit" className={s.red}>
        Tell us you are coming
      </button>
    </form>
  );
}
