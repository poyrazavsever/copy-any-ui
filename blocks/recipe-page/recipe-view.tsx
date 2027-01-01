"use client";

import { Check, ChefHat, RotateCcw, Timer as TimerIcon } from "lucide-react";
import { useRef, useState } from "react";
import { Board, People } from "./board";
import { CookMode } from "./cook-mode";
import { useFlip } from "./flip";
import { PEOPLE, STEPS } from "./recipe";
import s from "./recipe-page.module.css";
import { StepText } from "./step-text";
import { clock, TimerBar, useTimers } from "./timers";

const flipIn = (set: ReadonlySet<string>, id: string) => {
  const next = new Set(set);
  if (!next.delete(id)) next.add(id);
  return next;
};

export function Recipe() {
  const [people, setPeople] = useState(PEOPLE.start);
  const [done, setDone] = useState<ReadonlySet<string>>(new Set());
  const [ready, setReady] = useState<ReadonlySet<string>>(new Set());
  const [cooking, setCooking] = useState<number | null>(null);
  const timers = useTimers();
  const side = useRef<HTMLElement>(null);
  const remember = useFlip(side, done);
  const firstLeft = STEPS.findIndex((step) => !done.has(step.id));
  const current = STEPS[firstLeft];

  const toggleStep = (id: string) => {
    remember();
    setDone(flipIn(done, id));
  };

  const openCook = () => {
    const at = Math.max(0, firstLeft);
    setDone(new Set(STEPS.slice(0, at).map((step) => step.id)));
    setCooking(at);
  };

  const goCook = (next: number) => {
    setDone(new Set(STEPS.slice(0, next).map((step) => step.id)));
    setCooking(next < STEPS.length ? next : null);
  };

  return (
    <>
      <header className={s.top}>
        <a href="#dish" className={s.brand}>
          Plain Supper
        </a>
        <nav aria-label="On this page">
          <a href="#cook">Ingredients</a>
          <a href="#steps">Steps</a>
          <a href="#notes">Notes</a>
        </nav>
      </header>

      <main>
        <section className={s.hero} id="dish">
          <div className={s.heroText}>
            <h1>Roast salmon with too much parsley</h1>
            <p>
              Broccoli with burnt tips, sweet potato, and quinoa full of almonds. One tray, one pan
              and 45 minutes, of which you stand up for about 15.
            </p>
            <button type="button" className={s.main} onClick={openCook}>
              <ChefHat size={22} /> Start cooking
            </button>
          </div>
          <div className={s.heroPhoto}>
            {/* Photo: Ella Olsson, Unsplash */}
            {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
            <img
              src="/blocks/recipe-page/salmon.webp"
              alt="A plate from above: salmon under chopped parsley, roast broccoli and sweet potato, quinoa with almonds and slices of celery"
              width={1000}
              height={1000}
            />
          </div>
        </section>

        <div className={s.kitchen}>
          <aside className={s.side} id="cook" ref={side} aria-label="Ingredients">
            <div className={s.sideHead}>
              <h2>On the board</h2>
              <People value={people} onChange={setPeople} />
            </div>
            <Board
              people={people}
              current={current}
              done={done}
              ready={ready}
              onReady={(id) => setReady(flipIn(ready, id))}
            />
          </aside>

          <section className={s.steps} id="steps" aria-labelledby="steps-title">
            <h2 id="steps-title">Seven steps, one tray</h2>
            <ol>
              {STEPS.map((step, index) => {
                const timer = timers.list.find((item) => item.id === step.id);
                return (
                  <li key={step.id} data-done={done.has(step.id)} data-now={step === current}>
                    <label className={s.stepTick}>
                      <input
                        type="checkbox"
                        checked={done.has(step.id)}
                        onChange={() => toggleStep(step.id)}
                        aria-label={`Step ${index + 1} done: ${step.title}`}
                      />
                      <span aria-hidden="true">
                        {done.has(step.id) ? <Check size={26} strokeWidth={3} /> : index + 1}
                      </span>
                    </label>
                    <div>
                      <h3>{step.title}</h3>
                      <p>
                        <StepText step={step} people={people} />
                      </p>
                      {step.timer && (
                        <button
                          type="button"
                          className={s.stepTimer}
                          disabled={Boolean(timer)}
                          onClick={() => timers.start(step.id)}
                        >
                          <TimerIcon size={20} />
                          {timer
                            ? timers.secondsLeft(timer) === 0
                              ? "Time is up"
                              : `${clock(timers.secondsLeft(timer))} left`
                            : `Start ${step.timer.minutes} minutes`}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
            <p className={s.finish} role="status">
              {done.size === STEPS.length && (
                <>
                  Dinner is ready for {people}.
                  <button
                    type="button"
                    onClick={() => {
                      remember();
                      setDone(new Set());
                      setReady(new Set());
                    }}
                  >
                    <RotateCcw size={18} /> Start again
                  </button>
                </>
              )}
            </p>
          </section>
        </div>

        <section className={s.notes} id="notes" aria-labelledby="notes-title">
          <h2 id="notes-title">Before you go shopping</h2>
          <dl>
            <div>
              <dt>No salmon today</dt>
              <dd>
                Trout fillets work. They are thinner, so look at them after eight minutes. Cook them
                to the same 63°C.
              </dd>
            </div>
            <div>
              <dt>No nuts</dt>
              <dd>
                Use pumpkin seeds, and read the packet for traces. As written, the dish contains
                fish, tree nuts and celery.
              </dd>
            </div>
            <div>
              <dt>Something left over</dt>
              <dd>
                Let it cool, have it in the fridge within an hour or two, and eat it cold over the
                next two days.
              </dd>
            </div>
          </dl>
        </section>
      </main>

      <footer className={s.foot}>
        <span>Plain Supper</span>
        <a href="#dish">Back to the plate</a>
      </footer>

      {cooking === null && <TimerBar timers={timers} />}
      {cooking !== null && (
        <CookMode
          at={cooking}
          people={people}
          done={done}
          timers={timers}
          onGo={goCook}
          onClose={() => setCooking(null)}
        />
      )}
    </>
  );
}
