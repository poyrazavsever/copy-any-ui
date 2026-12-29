"use client";

import { Camera, Phone } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { bandAt, clock, districts, faults, PHONE, PHONE_HREF, pounds } from "./data";
import s from "./plumber-tonight.module.css";
import { useTonight } from "./tonight";
import { Drip } from "./valve";

export function PhotoForm() {
  const { fault, district, setDistrict } = useTonight();
  // Starts with the trouble picked above; changing it here leaves the valve alone.
  const [chosen, setChosen] = useState<string | null>(null);
  const [photo, setPhoto] = useState<{ url: string; name: string } | null>(null);
  const [sent, setSent] = useState<{ name: string; phone: string } | null>(null);
  const answer = useRef<HTMLDivElement>(null);

  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo.url);
    },
    [photo],
  );
  useEffect(() => {
    if (sent) answer.current?.focus();
  }, [sent]);

  // Send the FormData to your own server here.
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setSent({ name: String(data.get("name")).trim(), phone: String(data.get("phone")).trim() });
  };

  return (
    <section className={s.photo} id="photo" aria-labelledby="photo-title">
      <div className={s.wrap}>
        <h2 id="photo-title">Not urgent? Show us a photo</h2>
        {sent ? (
          <div className={s.sent} ref={answer} tabIndex={-1} role="status">
            <p>
              <b>Thank you, {sent.name}.</b> We look at {photo ? "your photo" : "your note"} and
              ring {sent.phone} with a price or a question.
            </p>
            <button type="button" className={s.light} onClick={() => setSent(null)}>
              Send another
            </button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <label className={s.shot}>
              <input
                type="file"
                name="photo"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  setPhoto(file ? { url: URL.createObjectURL(file), name: file.name } : null);
                }}
              />
              {photo ? (
                // biome-ignore lint/performance/noImgElement: a local preview of the visitor's own file
                <img src={photo.url} alt={`Your photo, ${photo.name}`} />
              ) : (
                <span className={s.shotText}>
                  <Camera size={56} strokeWidth={1.75} aria-hidden="true" />
                  <b>Add a photo</b>
                  <span>One from close, with the whole pipe in it</span>
                </span>
              )}
            </label>
            <div className={s.fields}>
              <label>
                What is wrong
                <select
                  value={chosen ?? fault}
                  name="fault"
                  onChange={(e) => setChosen(e.target.value)}
                >
                  {faults.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                District
                <select
                  value={district}
                  name="district"
                  onChange={(e) => setDistrict(Number(e.target.value))}
                >
                  {districts.map((d, i) => (
                    <option key={d.name} value={i}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Name
                <input name="name" autoComplete="name" required pattern=".*\S.*" />
              </label>
              <label>
                Phone
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  pattern="[0-9 +()\-]{7,}"
                />
              </label>
              <label className={s.wide}>
                Anything else
                <textarea name="note" rows={2} placeholder="It drips only when the heating is on" />
              </label>
              <button type="submit" className={s.light}>
                Send to the workshop
              </button>
            </div>
          </form>
        )}
      </div>
      <i data-run className={s.runRight} aria-hidden="true" />
    </section>
  );
}

export function Guarantee() {
  const { shut, turnValve, endWet } = useTonight();
  return (
    <section className={s.guarantee} id="guarantee" aria-labelledby="guarantee-title">
      <div className={s.wrap}>
        <h2 id="guarantee-title">If our joint leaks within two years, we fix it for nothing.</h2>
        <div className={s.small}>
          <p>
            That covers the work we did, day or night, call-out included. Parts carry their maker's
            own guarantee, and you get those papers from us. Gas work is only done by a registered
            gas engineer, who shows you their card at the door.
          </p>
          <p>Your guarantee is the invoice. Lost it? Ring us, we keep a copy.</p>
        </div>
        <div className={s.back}>
          <h3>Turning it back on</h3>
          <p>
            Leave one tap open, open the valve slowly, and let the air spit itself out. Then watch
            the repair for ten minutes.
          </p>
          <button type="button" className={s.dark} onClick={() => turnValve(!shut)}>
            {shut ? "Turn the water back on" : "Turn the water off"}
          </button>
        </div>
      </div>
      <Drip on={endWet} className={s.lastDrip} />
      <i data-run className={s.runEnd} aria-hidden="true" />
    </section>
  );
}

/** Phones only: the call stays under the thumb. */
export function CallBar() {
  const { hour } = useTonight();
  return (
    <div className={s.callBar}>
      <a href={PHONE_HREF}>
        <Phone size={20} aria-hidden="true" />
        Call {PHONE}
      </a>
      <span>
        {pounds(bandAt(hour).callOut)}
        <small>at {clock(hour * 60)}</small>
      </span>
    </div>
  );
}
