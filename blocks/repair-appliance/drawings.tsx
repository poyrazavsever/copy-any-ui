"use client";

import { createContext, type ReactNode, useContext } from "react";
import type { MachineId, Noise } from "./data";
import s from "./repair-appliance.module.css";

/* Every machine is one 60 by 85 cm unit, drawn on a 240 by 340 sheet. */

const FRONTS: Record<MachineId, ReactNode> = {
  washer: (
    <>
      <path d="M2 58H238M2 306H238" />
      <rect x="16" y="17" width="66" height="26" rx="3" />
      <circle cx="120" cy="30" r="14" />
      <path d="M120 16v10" />
      <rect x="158" y="19" width="64" height="22" rx="3" />
      <circle cx="120" cy="176" r="82" />
      <circle cx="120" cy="176" r="58" />
      <path d="M84 168a38 38 0 0 1 28-28" />
      <path d="M194 160h12v32h-12" />
      <rect x="180" y="273" width="42" height="22" rx="3" />
    </>
  ),
  dishwasher: (
    <>
      <path d="M2 46H238M2 298H238" />
      <rect x="70" y="60" width="100" height="16" rx="8" />
      <path d="M18 24h40" />
      <circle cx="176" cy="24" r="5" />
      <circle cx="196" cy="24" r="5" />
      <circle cx="216" cy="24" r="5" />
      <path d="M18 319h204" />
    </>
  ),
  fridge: (
    <>
      <path d="M2 24H238M2 300H238" />
      <rect x="206" y="48" width="12" height="104" rx="6" />
      <path d="M36 312v16M60 312v16M84 312v16M108 312v16M132 312v16M156 312v16M180 312v16M204 312v16" />
    </>
  ),
  cooker: (
    <>
      <path d="M2 14H238M2 62H238M2 268H238" />
      <circle cx="36" cy="38" r="12" />
      <circle cx="78" cy="38" r="12" />
      <circle cx="162" cy="38" r="12" />
      <circle cx="204" cy="38" r="12" />
      <path d="M36 26v9M78 26v9M162 26v9M204 26v9" />
      <rect x="28" y="78" width="184" height="13" rx="6.5" />
      <rect x="42" y="112" width="156" height="124" rx="4" />
      <path d="M62 172l40-40M62 200l68-68" />
      <path d="M92 296h56" />
    </>
  ),
  dryer: (
    <>
      <path d="M2 58H238M2 306H238" />
      <rect x="16" y="17" width="96" height="26" rx="3" />
      <circle cx="146" cy="30" r="14" />
      <path d="M146 16v10" />
      <path d="M178 30h44" />
      <rect x="40" y="82" width="160" height="160" rx="36" />
      <circle cx="120" cy="162" r="54" />
      <path d="M186 144v36" />
      <rect x="18" y="262" width="92" height="30" rx="3" />
      <path d="M30 272h68M30 282h68" />
    </>
  ),
};

export function Front({ id, className }: { id: MachineId; className?: string }) {
  return (
    <svg className={className ?? s.front} viewBox="0 0 240 340" aria-hidden="true">
      <rect className={s.face} x="2" y="2" width="236" height="336" rx="5" />
      {FRONTS[id]}
    </svg>
  );
}

const Suspect = createContext<{ part: string; noise: Noise }>({ part: "", noise: "hum" });

/** One part inside a machine. The suspect one is filled and shakes. */
function Part({ id, children }: { id: string; children: ReactNode }) {
  const { part, noise } = useContext(Suspect);
  return (
    <g className={id === part ? s.suspect : s.part} data-noise={noise}>
      {children}
    </g>
  );
}

const INSIDES: Record<MachineId, ReactNode> = {
  washer: (
    <>
      <path d="M34 4v62M34 66l22 26M206 4v62M206 66l-22 26" />
      <path d="M70 238l-22 96M170 238l10 34" />
      <circle className={s.face} cx="120" cy="160" r="96" />
      <Part id="drum">
        <circle cx="120" cy="160" r="80" />
        <g className={s.detail}>
          <path d="M120 88v14M120 218v14M48 160h14M178 160h14M69 109l10 10M161 201l10 10M69 211l10-10M161 119l10-10" />
        </g>
      </Part>
      <Part id="seal">
        <circle className={s.hollow} cx="120" cy="160" r="56" />
      </Part>
      <Part id="lock">
        <rect x="214" y="136" width="18" height="48" rx="3" />
      </Part>
      <path d="M120 256v40h36M212 296h12V184" />
      <Part id="pump">
        <circle cx="184" cy="296" r="28" />
        <g className={s.detail}>
          <circle cx="184" cy="296" r="6" />
          <path d="M184 290v-13M184 302v13M178 296h-13M190 296h13" />
        </g>
      </Part>
    </>
  ),
  dishwasher: (
    <>
      <rect x="20" y="20" width="200" height="222" rx="8" />
      <path d="M34 104h172M34 104v-22M206 104v-22" />
      <path d="M54 100V72h22v28M88 100V72h22v28M130 100V72h22v28M164 100V72h22v28" />
      <path d="M34 200h172M34 200v-22M206 200v-22" />
      <path d="M76 196a31 31 0 0 1 0-62M102 196a31 31 0 0 1 0-62M128 196a31 31 0 0 1 0-62M154 196a31 31 0 0 1 0-62M180 196a31 31 0 0 1 0-62" />
      <Part id="arm">
        <rect x="42" y="215" width="156" height="14" rx="7" />
        <g className={s.detail}>
          <path d="M62 222h2M84 222h2M106 222h2M132 222h2M154 222h2M176 222h2" />
        </g>
      </Part>
      <path d="M120 282v16H98M146 298h22" />
      <Part id="filter">
        <path d="M100 236h40l-6 46h-28z" />
        <g className={s.detail}>
          <path d="M112 246l2 28M120 246v28M128 246l-2 28" />
        </g>
      </Part>
      <Part id="heater">
        <rect x="26" y="282" width="72" height="32" rx="4" />
        <g className={s.detail}>
          <path d="M36 298l8-8 10 16 10-16 10 16 8-8" />
        </g>
      </Part>
      <Part id="pump">
        <circle cx="188" cy="298" r="26" />
        <g className={s.detail}>
          <circle cx="188" cy="298" r="6" />
          <path d="M188 292v-12M188 304v12M182 298h-12M194 298h12" />
        </g>
      </Part>
    </>
  ),
  fridge: (
    <>
      <Part id="seal">
        <rect className={s.hollow} x="17" y="17" width="206" height="246" rx="8" />
      </Part>
      <path d="M32 100h176M32 152h176M32 204h176" />
      <path d="M52 100V62l6-10v-12h12v12l6 10v38M176 100V74h22v26" />
      <path d="M50 152v-26h44v26M124 152a22 22 0 0 1 44 0" />
      <path d="M44 204h152l-8 42H52z" />
      <Part id="fan">
        <circle cx="120" cy="56" r="24" />
        <g className={s.detail}>
          <path d="M120 56c-4-10 0-16 6-18M120 56c10-4 16 0 18 6M120 56c4 10 0 16-6 18M120 56c-10 4-16 0-18-6" />
        </g>
      </Part>
      <path d="M112 272v32M64 304h84v20H64z" />
      <Part id="drain">
        <path d="M84 256h56l-20 20h-16z" />
      </Part>
      <path d="M164 334v-34a26 26 0 0 1 52 0v34z" />
      <Part id="relay">
        <rect x="178" y="294" width="24" height="26" rx="3" />
      </Part>
    </>
  ),
  cooker: (
    <>
      <path d="M2 14h236" />
      <ellipse cx="66" cy="14" rx="38" ry="5" />
      <ellipse cx="174" cy="14" rx="38" ry="5" />
      <path d="M66 20v30h108V20M120 50v30" />
      <rect x="26" y="78" width="188" height="186" rx="6" />
      <path d="M44 96h12l8 10 12-20 12 20 12-20 12 20 12-20 12 20 12-20 12 20 8-10h16" />
      <path d="M26 132h24M190 132h24M26 212h24M190 212h24" />
      <Part id="ring">
        <circle className={s.hollow} cx="120" cy="172" r="45" />
      </Part>
      <Part id="fan">
        <circle cx="120" cy="172" r="27" />
        <g className={s.detail}>
          <circle cx="120" cy="172" r="5" />
          <path d="M120 167v-15M120 177v15M115 172h-15M125 172h15" />
        </g>
      </Part>
      <Part id="base">
        <path className={s.hollow} d="M194 230H58a9 9 0 0 0 0 18h136" />
      </Part>
      <Part id="hinge">
        <path d="M206 252h22v26h-22z" />
        <path d="M12 252h22v26H12z" />
      </Part>
      <path d="M2 288h236" />
    </>
  ),
  dryer: (
    <>
      <rect x="16" y="270" width="56" height="50" rx="4" />
      <path d="M28 283h32M28 295h32M28 307h32" />
      <Part id="belt">
        <path
          className={s.hollow}
          d="M37.300 178a88 88 0 1 1 165.400 0L136 304a18 18 0 0 1-32 0z"
        />
      </Part>
      <circle className={s.face} cx="120" cy="148" r="76" />
      <path d="M120 72v24M54 186l21-12M186 186l-21-12" />
      <Part id="rollers">
        <circle cx="71" cy="224" r="15" />
        <circle cx="169" cy="224" r="15" />
        <g className={s.detail}>
          <circle cx="71" cy="224" r="3" />
          <circle cx="169" cy="224" r="3" />
        </g>
      </Part>
      <circle className={s.face} cx="120" cy="296" r="18" />
      <circle cx="120" cy="296" r="5" />
      <Part id="filter">
        <path d="M80 192h80l-10 38H90z" />
        <g className={s.detail}>
          <path d="M98 202l4 18M112 202l2 18M128 202l-2 18M142 202l-4 18" />
        </g>
      </Part>
      <path d="M138 296h40" />
      <Part id="cutout">
        <rect x="178" y="270" width="40" height="38" rx="4" />
        <g className={s.detail}>
          <path d="M188 289h6l8-8M206 289h4" />
        </g>
      </Part>
    </>
  ),
};

export function Inside({ id, suspect, noise }: { id: MachineId; suspect: string; noise: Noise }) {
  return (
    <svg className={s.inside} viewBox="0 0 240 340" aria-hidden="true">
      <rect className={s.shell} x="2" y="2" width="236" height="336" rx="5" />
      <Suspect.Provider value={{ part: suspect, noise }}>{INSIDES[id]}</Suspect.Provider>
    </svg>
  );
}
