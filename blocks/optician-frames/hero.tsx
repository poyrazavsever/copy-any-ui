"use client";

import { FaceStage } from "./face-stage";
import { FACES, faceWidth, fit, headPath } from "./faces";
import { COLOURS, FRAMES, widthOf } from "./frames";
import { Front } from "./glasses";
import s from "./optician-frames.module.css";
import { useShop } from "./state";

export function Hero() {
  const { frame, setFrame, colour, setColour, face, setFace } = useShop();
  return (
    <section className={s.hero} aria-labelledby="hero-title">
      <div className={s.try}>
        <FaceStage />
        <h1 id="hero-title">Glasses that sit right.</h1>

        <fieldset className={s.faces}>
          <legend>A face like yours</legend>
          <div>
            {FACES.map((f) => (
              <label key={f.id}>
                <input type="radio" name="face" checked={f === face} onChange={() => setFace(f)} />
                <svg viewBox="-80 -132 160 262" aria-hidden="true">
                  <path d={headPath(f.points)} />
                </svg>
                <span>{f.name}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className={s.about}>
          <div aria-live="polite">
            <p className={s.frameName}>
              {frame.name} <span>£{frame.price}</span>
            </p>
            <p>{frame.about}</p>
            <p className={s.fit}>
              <b>{widthOf(frame)} mm wide.</b> {fit(widthOf(frame), faceWidth(face))}
            </p>
          </div>
          <fieldset className={s.colours}>
            <legend>
              Colour: <span>{colour.name}</span>
            </legend>
            <div>
              {COLOURS.map((c) => (
                <label key={c.id} style={{ color: c.fill }}>
                  <input
                    type="radio"
                    name="colour"
                    aria-label={c.name}
                    checked={c === colour}
                    onChange={() => setColour(c)}
                  />
                </label>
              ))}
            </div>
          </fieldset>
          <a className={s.button} href="#lenses">
            Choose lenses
          </a>
        </div>
      </div>

      <fieldset className={s.wall}>
        <legend className={s.hidden}>Frame</legend>
        {FRAMES.map((f) => (
          <label key={f.id}>
            <input type="radio" name="frame" checked={f === frame} onChange={() => setFrame(f)} />
            <svg viewBox="-73 -30 146 60" aria-hidden="true">
              <Front frame={f} fill={colour.fill} dark={colour.dark} glass={false} />
            </svg>
            <span className={s.wallName}>{f.name}</span>
            <span className={s.wallSize}>{widthOf(f)} mm</span>
          </label>
        ))}
      </fieldset>
    </section>
  );
}
