"use client";

import s from "./pharmacy-duty.module.css";
import { useTime } from "./time";

const BOTTLES = [130, 200, 270, 400, 470, 540];

/** The shop front. Its colours follow the page into the night; the hatch only lights on our own nights. */
export function Hatch() {
  const { status } = useTime();
  const open = status.kind === "night";
  return (
    <section className={s.hatch} aria-labelledby="hatch-title">
      <svg
        className={s.front}
        viewBox="0 0 1440 560"
        preserveAspectRatio="xMaxYMid slice"
        role="img"
        aria-label={`Our shop front: window, door, and the night hatch on the right, ${open ? "lit" : "shut"}`}
        data-open={open || undefined}
      >
        <rect className={s.wall} width="1440" height="560" />
        <rect className={s.fascia} y="60" width="1440" height="104" />
        <text className={s.fasciaText} x="80" y="134">
          Vennor Pharmacy
        </text>

        <rect className={s.glass} x="80" y="212" width="540" height="232" />
        <path className={s.shelf} d="M80 436h540v8H80z" />
        {BOTTLES.map((x, i) => (
          <g key={x} className={i % 3 === 1 ? s.bottleAmber : s.bottle}>
            <path d={`M${x + 12} 320h26v20h12v96h-50v-96h12z`} />
          </g>
        ))}
        <path className={s.frame} d="M80 212h540v232H80zM350 212v232" />

        <rect className={s.door} x="700" y="212" width="170" height="296" />
        <rect className={s.glass} x="726" y="238" width="118" height="180" />
        <rect className={s.handle} x="846" y="330" width="8" height="60" />

        <path className={s.beam} d="M960 380h250l110 180H850z" />
        <rect className={s.opening} x="960" y="232" width="250" height="148" />
        <g className={s.shutter}>
          <rect x="960" y="232" width="250" height="148" />
          <path d="M960 262h250M960 292h250M960 322h250M960 352h250" />
        </g>
        <path className={s.frame} d="M960 232h250v148H960z" />
        <rect className={s.ledge} x="940" y="380" width="290" height="16" />
        <rect className={s.bellPlate} x="1262" y="272" width="56" height="84" />
        <circle className={s.bell} cx="1290" cy="314" r="15" />

        <rect className={s.pavement} y="508" width="1440" height="52" />
      </svg>
      <div className={s.hatchText}>
        <h2 id="hatch-title">At night, come to the hatch</h2>
        <ol>
          <li>Ring the bell once. The pharmacist may be at the back, so give it a minute.</li>
          <li>Pass your prescription or your question through. The door stays locked.</li>
          <li>Some medicines are not kept in stock. Ring first if you have a long way to come.</li>
        </ol>
      </div>
    </section>
  );
}
