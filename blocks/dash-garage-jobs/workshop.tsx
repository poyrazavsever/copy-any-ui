"use client";

import { useRef, useState } from "react";
import { Bay, Space } from "./bays";
import { CarClips } from "./car";
import s from "./dash-garage-jobs.module.css";
import { JobCard } from "./job-card";
import {
  blockOf,
  type Car,
  clock,
  first,
  holdOf,
  LIFTS,
  lateBy,
  type Mechanic,
  NOW,
  newPromise,
  nextUp,
  planOf,
  promiseWithExtra,
  SPACES,
  START,
  span,
} from "./jobs";
import { MechanicDay } from "./mechanic-day";
import { Message } from "./message";

/** Cars that have left a place on paper but are still rolling out of it on screen. */
type Leaving = Record<string, Car>;

export function Workshop() {
  const [cars, setCars] = useState(START);
  const [pickedId, setPickedId] = useState("brakes");
  const [leaving, setLeaving] = useState<Leaving>({});
  const [said, setSaid] = useState("");
  const hall = useRef<HTMLOListElement>(null);
  const card = useRef<HTMLDivElement>(null);

  const plan = planOf(cars);
  const here = cars.filter((c) => c.place.at !== "gone");
  const late = here.filter((c) => lateBy(c, plan) > 0).length;
  const car = here.find((c) => c.id === pickedId) ?? here[0];
  const at = (where: "lift" | "yard", n: number) =>
    cars.find((c) => c.place.at === where && c.place.n === n);
  const freeLift = LIFTS.findIndex((_, n) => !at("lift", n) && !leaving[`lift${n}`]);
  const next = nextUp(cars);

  const change = (id: string, to: Partial<Car>) =>
    setCars((all) => all.map((c) => (c.id === id ? { ...c, ...to } : c)));

  /** On a phone the drawing and the job card are not on screen together. */
  const show = (el: HTMLElement | null) => {
    if (!el) return;
    const box = el.getBoundingClientRect();
    if (box.top > window.innerHeight - 220 || box.bottom < 160 || box.top < -200) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    }
  };

  const pick = (id: string) => {
    setPickedId(id);
    if (window.innerWidth < 720) show(card.current);
  };

  const leave = (c: Car) => {
    const { place } = c;
    if (place.at !== "gone") setLeaving((l) => ({ ...l, [`${place.at}${place.n}`]: c }));
  };
  const goneFrom = (key: string) =>
    setLeaving((l) => {
      const { [key]: _, ...rest } = l;
      return rest;
    });

  const lift = (c: Car) => {
    if (freeLift < 0 || blockOf(c, cars)) return;
    leave(c);
    change(c.id, { place: { at: "lift", n: freeLift }, from: c.from ?? NOW });
    setPickedId(c.id);
    setSaid(`${c.plate} goes on lift ${LIFTS[freeLift]} with ${c.mechanic}.`);
    const bay = hall.current?.children[freeLift];
    if (bay instanceof HTMLElement) show(bay);
  };

  const lower = (c: Car, done: boolean) => {
    const n = Array.from({ length: SPACES }, (_, i) => i).find(
      (i) => !at("yard", i) && !leaving[`yard${i}`],
    );
    if (n === undefined) return;
    leave(c);
    change(c.id, { place: { at: "yard", n }, doneAt: done ? NOW : undefined });
    setSaid(done ? `${c.job} on ${c.plate} is done.` : `${c.plate} goes back to the yard.`);
  };

  const collect = (c: Car) => {
    leave(c);
    change(c.id, { place: { at: "gone" } });
    const rest = here.filter((x) => x.id !== c.id);
    const after = nextUp(cars) ?? rest.find((x) => x.place.at === "lift") ?? rest[0];
    if (after) setPickedId(after.id);
    setSaid(`${first(c.owner)} has collected ${c.plate}.`);
    card.current?.focus({ preventScroll: true });
  };

  const reset = () => {
    setLeaving({});
    setCars(START);
    setPickedId("brakes");
    setSaid("The day starts again.");
  };

  const title = car
    ? `${car.place.at === "lift" ? `Lift ${LIFTS[car.place.n]}` : car.doneAt ? "Ready" : "Yard"}, ${car.job.toLowerCase()}`
    : "All eight are home";

  return (
    <>
      <CarClips />
      <div className={s.hall}>
        <header className={s.head}>
          <h1>{title}</h1>
          <p className={s.count}>
            <b>{here.length}</b> {here.length === 1 ? "car" : "cars"} here
            <span data-late={late > 0 || undefined}>
              {late ? `${late} running late` : "All on time"}
            </span>
          </p>
          <p className={s.count}>
            <b>
              <time dateTime="2027-02-11T10:40">{clock(NOW)}</time>
            </b>
            <span>Thursday 11 February</span>
          </p>
        </header>

        <ol className={s.bays} ref={hall} data-band aria-label="Lifts">
          {LIFTS.map((name, n) => {
            const ghost = leaving[`lift${n}`];
            const on = at("lift", n);
            const drawn = ghost ?? on;
            const by = on ? lateBy(on, plan) : 0;
            return (
              <Bay
                key={name}
                n={n}
                car={drawn}
                leaving={!!ghost}
                picked={drawn?.id === car?.id}
                onGone={() => goneFrom(`lift${n}`)}
              >
                {on ? (
                  <button
                    type="button"
                    className={s.pickBay}
                    aria-pressed={on.id === car?.id}
                    onClick={() => pick(on.id)}
                  >
                    <span className={s.hidden}>Lift {name}, </span>
                    <strong>{on.job}</strong>
                    <span className={s.plateRow}>
                      <span className={s.plate}>{on.plate}</span> {on.mechanic}
                    </span>
                    <span className={s.hold}>{holdOf(on, plan)}</span>
                    <span className={s.hold} data-late={by > 0 || undefined}>
                      {by ? `Late by ${span(by)}` : `Promised for ${clock(on.promised)}`}
                    </span>
                  </button>
                ) : (
                  <div className={s.free}>
                    <strong>{ghost ? "Coming down" : `Lift ${name} is free`}</strong>
                    {!ghost && next && n === freeLift && (
                      <>
                        <span className={s.hold}>
                          Next is {next.job.toLowerCase()}, with {next.mechanic}
                        </span>
                        <button type="button" className={s.action} onClick={() => lift(next)}>
                          Bring in {next.plate}
                        </button>
                      </>
                    )}
                    {!ghost && !next && here.some((c) => !c.doneAt && c.place.at === "yard") && (
                      <span className={s.hold}>Nothing in the yard can start yet</span>
                    )}
                  </div>
                )}
              </Bay>
            );
          })}
        </ol>
      </div>

      <div className={s.yard}>
        <h2 className={s.hidden}>Yard</h2>
        <ol className={s.spaces} data-band aria-label="Cars in the yard">
          {Array.from({ length: SPACES }, (_, n) => `yard${n}`).map((key, n) => {
            const ghost = leaving[key];
            const on = at("yard", n);
            const drawn = ghost ?? on;
            const by = on ? lateBy(on, plan) : 0;
            return (
              <Space
                key={key}
                car={drawn}
                leaving={!!ghost}
                picked={drawn?.id === car?.id}
                onGone={() => goneFrom(key)}
              >
                {on ? (
                  <button
                    type="button"
                    className={s.pickSpace}
                    aria-pressed={on.id === car?.id}
                    onClick={() => pick(on.id)}
                  >
                    <span className={s.plateRow}>
                      <span className={s.plate}>{on.plate}</span>
                      <span data-late={by > 0 || undefined}>
                        {by ? `Late ${span(by)}` : on.doneAt ? "Ready" : `By ${clock(on.promised)}`}
                      </span>
                    </span>
                    <strong>{on.job}</strong>
                    <span className={s.hold}>{holdOf(on, plan)}</span>
                  </button>
                ) : (
                  <span className={s.hidden}>Empty space</span>
                )}
              </Space>
            );
          })}
        </ol>
      </div>

      <div className={s.desk} ref={card} tabIndex={-1}>
        {car ? (
          <>
            <JobCard
              car={car}
              slot={plan[car.id]}
              block={
                freeLift < 0 && !blockOf(car, cars)
                  ? "The lift is coming down."
                  : blockOf(car, cars)
              }
              lift={LIFTS[Math.max(0, freeLift)]}
              onMechanic={(mechanic: Mechanic) => change(car.id, { mechanic })}
              onParts={() => {
                change(car.id, { partsAt: undefined });
                setSaid(`Parts for ${car.plate} are here.`);
              }}
              onLift={() => lift(car)}
              onLower={(done) => lower(car, done)}
              onCollect={() => collect(car)}
            />
            <Message
              key={car.id}
              car={car}
              late={lateBy(car, plan) > 0}
              withExtra={promiseWithExtra(car, cars)}
              moved={newPromise(car, plan)}
              onAnswer={(answer) => {
                if (!car.extra) return;
                const promised = promiseWithExtra(car, cars);
                change(car.id, {
                  extra: { ...car.extra, answer },
                  ...(answer === "yes" && promised !== car.promised
                    ? { promised, was: car.was ?? car.promised }
                    : {}),
                });
                setSaid(
                  answer === "sent"
                    ? `Sent to ${first(car.owner)}.`
                    : answer === "yes"
                      ? `${car.extra.what} added to the job.`
                      : `${car.extra.what} left as it is.`,
                );
              }}
              onMove={() => {
                change(car.id, {
                  promised: newPromise(car, plan),
                  was: car.was ?? car.promised,
                });
                setSaid(`New time sent to ${first(car.owner)}.`);
              }}
            />
          </>
        ) : (
          <div className={s.over}>
            <h2>Every car has been collected</h2>
            <button type="button" className={s.action} onClick={reset}>
              Start the day again
            </button>
          </div>
        )}
        <MechanicDay cars={cars} plan={plan} picked={car?.id} onPick={setPickedId} />
      </div>
      <p className={s.hidden} aria-live="polite">
        {said}
      </p>
    </>
  );
}
