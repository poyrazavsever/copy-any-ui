"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import s from "./electrician-home.module.css";

const FAULTS = [
  {
    id: "trips",
    name: "It trips again and again",
    steps: [
      "Switch off and unplug everything on that circuit.",
      "Switch the breaker back on, once.",
      "If it holds, plug things in one at a time. The one that trips it stays unplugged.",
    ],
    stop: "It trips with nothing plugged in, or you cannot find the cause. Leave it off. A breaker that trips is doing its job, so never hold or tape it up.",
  },
  {
    id: "dead",
    name: "One socket is dead",
    steps: [
      "Try a lamp that you know works.",
      "Look at the fuse box. Has a breaker dropped?",
      "Unplug the appliance and check the fuse in its plug.",
    ],
    stop: "The socket is warm, cracked, marked brown or smells. Stop using it and switch off its breaker. Please do not take the front off.",
  },
  {
    id: "flicker",
    name: "The lights flicker",
    steps: [
      "Only one light? Switch it off, let the bulb cool, then try a new one.",
      "On a dimmer? Check that the bulb is marked dimmable.",
      "Note what else is running when it happens, such as the shower.",
    ],
    stop: "Several rooms flicker, or lights turn very bright and then dim. That can be a loose connection. Switch off at the main switch and call.",
  },
  {
    id: "buzz",
    name: "Something buzzes",
    steps: [
      "Listen from where you stand. Do not touch or open anything.",
      "A faint hum from a dimmer is common. Tell us at the next visit.",
      "From a socket or a switch? Stop using it and switch off its breaker.",
    ],
    stop: "The sound comes from the fuse box or the meter, or it crackles. Keep away from it and call. If you smell burning, get out and call 999.",
  },
];

export function Wrong() {
  const [open, setOpen] = useState("trips");
  return (
    <section className={s.wrong} id="wrong" aria-labelledby="wrong-title">
      <h2 id="wrong-title">What is it doing?</h2>
      <ul className={s.faults}>
        {FAULTS.map((f) => {
          const shown = open === f.id;
          return (
            <li key={f.id} data-open={shown || undefined}>
              <h3>
                <button
                  type="button"
                  aria-expanded={shown}
                  aria-controls={`fault-${f.id}`}
                  onClick={() => setOpen(shown ? "" : f.id)}
                >
                  {f.name}
                  <Plus aria-hidden="true" />
                </button>
              </h3>
              <div id={`fault-${f.id}`} className={s.fold} hidden={!shown}>
                <div>
                  <h4>Try this first</h4>
                  <ol>
                    {f.steps.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ol>
                </div>
                <div className={s.stop}>
                  <h4>Stop and call us if</h4>
                  <p>{f.stop}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
