"use client";

import { X } from "lucide-react";
import { type RefObject, useState } from "react";
import s from "./dash-logs.module.css";
import { type Call, type Key, keys } from "./data";

export type Rotation = { key: string; fresh: string; now: boolean };
type Props = {
  dialog: RefObject<HTMLDialogElement | null>;
  calls: Call[];
  rotations: Rotation[];
  onRotate: (r: Rotation) => void;
  /** The app behind a stopped key now has the new one. */
  onSwitched: (key: string) => void;
};

/** Your server makes the real key. This one is only a sample. */
const sampleKey = (k: Key) => `wr_sample_${k.id}_5h9t3vw2`;

export function Keys({ dialog, calls, rotations, onRotate, onSwitched }: Props) {
  const [asking, setAsking] = useState<Key | null>(null);
  const [now, setNow] = useState(false);
  const [sure, setSure] = useState(false);
  const used = (k: Key) => calls.filter((c) => c.key === k.id).length;
  const ask = (k: Key | null) => {
    setAsking(k);
    setNow(false);
    setSure(false);
  };

  return (
    <dialog
      ref={dialog}
      className={s.keys}
      aria-labelledby="logs-keys"
      onClose={() => ask(null)}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      onKeyDown={() => {}}
    >
      <div>
        <header>
          <h2 id="logs-keys">{asking ? `New key for ${asking.name}` : "Keys"}</h2>
          <button
            type="button"
            className={s.close}
            onClick={() => dialog.current?.close()}
            aria-label="Close keys"
          >
            <X aria-hidden="true" />
          </button>
        </header>
        {asking ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!sure) return;
              onRotate({ key: asking.id, fresh: sampleKey(asking), now });
              ask(null);
            }}
          >
            <p className={s.warn}>
              {now
                ? `The key ending in ${asking.tail} stops the moment you press the button. It made ${used(asking)} calls in the last hour. Until the new key is in place, every one of them will fail with 401.`
                : `The key ending in ${asking.tail} keeps working for 24 hours, then it stops for good. It made ${used(asking)} calls in the last hour.`}
            </p>
            <fieldset>
              <legend>When should the old key stop?</legend>
              <label>
                <input type="radio" name="stop" checked={!now} onChange={() => setNow(false)} />
                In 24 hours
              </label>
              <label>
                <input type="radio" name="stop" checked={now} onChange={() => setNow(true)} />
                At once, somebody else may have it
              </label>
            </fieldset>
            <label>
              <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} />I
              know where to put the new key
            </label>
            <div className={s.does}>
              <button type="submit" disabled={!sure} className={s.main}>
                Make a new key
              </button>
              <button type="button" onClick={() => ask(null)}>
                Keep the old one
              </button>
            </div>
          </form>
        ) : (
          <ul>
            {keys.map((k) => {
              const done = rotations.find((r) => r.key === k.id);
              return (
                <li key={k.id}>
                  <h3>{k.name}</h3>
                  <p>
                    {used(k)} calls in the last hour, key ending in {done ? "3vw2" : k.tail}
                  </p>
                  {done ? (
                    <div className={s.done} role="status">
                      <code>{done.fresh}</code>
                      <p>
                        Copy it now, it is shown only here.{" "}
                        {done.now
                          ? "The old key has stopped. Calls that still use it fail."
                          : "The old key stops in 24 hours."}
                      </p>
                      {done.now && (
                        <button type="button" onClick={() => onSwitched(k.id)}>
                          The app has the new key
                        </button>
                      )}
                    </div>
                  ) : (
                    <button type="button" onClick={() => ask(k)}>
                      Change key
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </dialog>
  );
}
