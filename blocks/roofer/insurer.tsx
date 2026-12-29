"use client";

import { Check } from "lucide-react";
import { type ReactNode, useState } from "react";
import { placeOf } from "./data";
import { project } from "./geometry";
import { HouseView } from "./house-view";
import s from "./roofer.module.css";

const never = () => false;
const [tx, ty] = project(...placeOf("tile").at);

/** A corner of a room: ceiling and two walls, with the stain. */
const stain = (
  <>
    <path d="M0 0H400V300H0Z" fill="#c3d0dc" />
    <path d="M0 0H400L250 120H-40Z" fill="#f4f7fa" />
    <path d="M250 120L400 0V300H250Z" fill="#a9bac8" />
    <ellipse cx="205" cy="66" rx="74" ry="27" fill="#d9a583" />
    <ellipse cx="205" cy="66" rx="52" ry="17" fill="#e9c6ae" />
    <path d="M60 300V190H170V300Z" fill="#30495e" />
  </>
);
const fallen = (
  <>
    <path d="M0 0H400V300H0Z" fill="#456178" />
    <path d="M0 0H400V70H0Z" fill="#f4f7fa" />
    <path d="M0 70H400V96H0Z" fill="#c3d0dc" />
    <path d="M92 178L212 138L262 208L196 230L178 214L140 246Z" fill="#22384b" />
    <path d="M84 168L204 128L254 198L188 220L170 204L132 236Z" fill="#8ea3b4" />
    <path d="M286 206L342 188L352 226L302 244Z" fill="#22384b" />
    <path d="M280 198L336 180L346 218L296 236Z" fill="#8ea3b4" />
  </>
);
const bucket = (
  <>
    <path d="M0 0H400V300H0Z" fill="#dde6ed" />
    <path d="M0 176H400V300H0Z" fill="#8ea3b4" />
    <ellipse cx="200" cy="248" rx="124" ry="26" fill="#5f7b91" />
    <path d="M132 118H268L248 246A48 13 0 0 1 152 246Z" fill="#30495e" />
    <ellipse cx="200" cy="118" rx="68" ry="18" fill="#f4f7fa" />
    <ellipse cx="200" cy="121" rx="58" ry="13" fill="#7fa3bf" />
    <path d="M200 20V84" stroke="#ff5c1a" strokeWidth="8" strokeLinecap="round" />
  </>
);

const SHOTS: { id: string; name: string; view: string; art: ReactNode }[] = [
  {
    id: "whole",
    name: "The whole house from the street",
    view: "-1400 -520 1910 1430",
    art: <HouseView mended={never} />,
  },
  {
    id: "slope",
    name: "Each side of the roof, from the ground",
    view: "-960 -300 800 600",
    art: <HouseView mended={never} />,
  },
  {
    id: "hole",
    name: "The damage, zoomed in",
    view: `${tx - 130} ${ty - 105} 260 195`,
    art: <HouseView mended={never} />,
  },
  { id: "stain", name: "The stain indoors", view: "0 0 400 300", art: stain },
  { id: "fallen", name: "What fell, where it landed", view: "0 0 400 300", art: fallen },
  { id: "bucket", name: "What got wet, before you tidy", view: "0 0 400 300", art: bucket },
];

export function Insurer() {
  const [have, setHave] = useState<string[]>(["whole"]);
  const missing = SHOTS.length - have.length;
  return (
    <section className={s.insurer} id="insurance" aria-labelledby="insurer-title">
      <div className={s.insurerText}>
        <h2 id="insurer-title">Six photos before anyone touches it</h2>
        <p>
          Insurers ask what the damage looked like before the repair. Take these from the ground,
          then tick them off.
        </p>
        <p className={s.count} role="status">
          {missing ? `${missing} still to take` : "That is all six. Send them with the claim."}
        </p>
        <h3>And on paper</h3>
        <ul>
          <li>Your policy number</li>
          <li>The date and rough time it happened</li>
          <li>Receipts for any emergency work</li>
          <li>Our written report and quote</li>
        </ul>
        <p className={s.small}>
          Ring your insurer before the full repair starts. Your policy decides what is covered, and
          wear and tear often is not. We describe what we find and leave that decision to them.
        </p>
      </div>
      <div className={s.shots}>
        {SHOTS.map((shot) => {
          const on = have.includes(shot.id);
          return (
            <button
              key={shot.id}
              type="button"
              aria-pressed={on}
              onClick={() =>
                setHave((h) => (on ? h.filter((x) => x !== shot.id) : [...h, shot.id]))
              }
            >
              <svg viewBox={shot.view} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                {shot.art}
              </svg>
              <span className={s.shotName}>
                <i aria-hidden="true">{on && <Check />}</i>
                {shot.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
