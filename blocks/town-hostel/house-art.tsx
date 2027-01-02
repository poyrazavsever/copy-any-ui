import type { ReactNode } from "react";
import { HOUSE, type RoomId } from "./hostel";
import { Person, SKIN } from "./people";

/* The cut-away house. Light comes from the left. Flat colours of the drawing are kept in one place. */
const C = {
  white: "#ffffff",
  tomato: "#ee4b2b",
  brick: "#c9371a",
  leaf: "#3c9a4a",
  forest: "#256b38",
  ink: "#2a1b4f",
  night: "#4630a0",
  violet: "#7a5fd0",
  lilac: "#b9a5f2",
  sun: "#ffd35a",
  wood: "#d9925a",
  dark: "#a8623a",
};

const WALL: Record<RoomId, string> = {
  roof: "transparent",
  bikes: "#f9c3b4",
  kitchen: "#a9dba0",
  desk: "#cdbdf8",
  eight: "#f7a48f",
  six: "#9fd6a4",
  twin: "#d8cbfb",
};

function Lamp({ x, y, drop = 26 }: { x: number; y: number; drop?: number }) {
  return (
    <g>
      <path d={`M${x} ${y}v${drop}`} stroke={C.ink} strokeWidth="2" />
      <path d={`M${x - 15} ${y + drop + 11}a15 13 0 0 1 30 0z`} fill={C.tomato} />
      <path d={`M${x - 7} ${y + drop + 11}a7 5 0 0 0 14 0z`} fill={C.sun} />
    </g>
  );
}

function Window({ x, y, w = 46, h = 58 }: { x: number; y: number; w?: number; h?: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="#eee7ff" stroke={C.white} strokeWidth="5" />
      <path d={`M${x + w / 2} ${y}v${h}`} stroke={C.white} strokeWidth="4" />
      <path d={`M${x - 6} ${y + h + 4}h${w + 12}`} stroke={C.white} strokeWidth="6" />
    </g>
  );
}

/** A bunk bed seen from the side, 88 wide. Sleepers lie with the head on the left. */
function Bunk({
  x,
  y,
  covers,
  asleep = [],
}: {
  x: number;
  y: number;
  covers: [upper: string, lower: string];
  asleep?: { level: 0 | 1; skin: string; hair: string }[];
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[-72, -22].map((top, level) => {
        const who = asleep.find((person) => person.level === level);
        return (
          <g key={top}>
            <rect x="3" y={top - 9} width="82" height="11" rx="4" fill={C.white} />
            <rect x="7" y={top - 15} width="20" height="9" rx="4.5" fill={C.white} />
            {who ? (
              <>
                <circle cx="22" cy={top - 18} r="8.5" fill={who.skin} />
                <path
                  d={`M13.500 ${top - 18}a8.500 8.500 0 0 1 14-6.500c-4 1-7 5-7 9c-2 2-6 1-7-2.500z`}
                  fill={who.hair}
                />
                <path
                  d={`M31 ${top + 2}v-16c0-7 8-9 18-8c14 1 28 6 36 9v15z`}
                  fill={covers[level]}
                />
              </>
            ) : (
              <path d={`M36 ${top + 2}v-12h45q4 0 4 4v8z`} fill={covers[level]} />
            )}
            <rect x="0" y={top + 1} width="88" height="7" fill={C.dark} />
          </g>
        );
      })}
      <path d="M2.500-112V0M85.500-112V0" stroke={C.dark} strokeWidth="5" />
      <path
        d="M66-71V0M80-71V0M66-58H80M66-44H80M66-30H80M66-15H80"
        stroke={C.wood}
        strokeWidth="3"
      />
    </g>
  );
}

function Bike({ x, y, color, flip }: { x: number; y: number; color: string; flip?: boolean }) {
  return (
    <g
      transform={`translate(${x} ${y})${flip ? " scale(-1 1)" : ""}`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="-24" cy="-17" r="15.500" stroke={C.ink} strokeWidth="3" />
      <circle cx="26" cy="-17" r="15.500" stroke={C.ink} strokeWidth="3" />
      <path d="M-24-17L-12-42H15L-2-17ZM-12-42L-2-17M26-17L14-48" stroke={color} strokeWidth="4" />
      <path d="M-19-49H-7M-13-49L-12-42M14-48L24-51" stroke={C.ink} strokeWidth="4" />
    </g>
  );
}

function Roof() {
  return (
    <>
      <path d="M254 645V612H752V645" fill="none" stroke={C.white} strokeWidth="4" />
      <path
        d="M295 612v33M337 612v33M379 612v33M421 612v33M463 612v33M505 612v33M547 612v33M589 612v33M631 612v33M673 612v33M715 612v33"
        stroke={C.white}
        strokeWidth="2.500"
      />
      <path d="M262 648V524" stroke={C.ink} strokeWidth="4" strokeLinecap="round" />
      <path d="M262 526Q511 576 760 514" fill="none" stroke={C.ink} strokeWidth="2" />
      {[
        [297, 532],
        [342, 539],
        [387, 544],
        [431, 547],
        [476, 548],
        [521, 548],
        [566, 545],
        [611, 541],
        [655, 535],
        [700, 527],
        [740, 519],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y + 5} r="5" fill={C.sun} />
      ))}
      <Person
        x={312}
        y={645}
        skin={SKIN.b}
        top={C.tomato}
        cut="bun"
        arms="M-9-57L-14-37M9-57L22-47L20-62"
      />
      <rect x="328" y="576" width="8" height="11" rx="2" fill={C.white} />
      <Person
        x={362}
        y={645}
        skin={SKIN.a}
        top={C.white}
        legs={C.forest}
        hair="#a8623a"
        arms="M-9-57L-19-42M9-57L14-37"
      />
      <path d="M500 622H632" stroke={C.wood} strokeWidth="8" strokeLinecap="round" />
      <path d="M520 624V645M612 624V645" stroke={C.dark} strokeWidth="6" />
      <Person
        x={476}
        y={645}
        skin={SKIN.c}
        top={C.leaf}
        legs={C.violet}
        sit={1}
        cut="long"
        hair="#3b2016"
        arms="M8-57L26-36"
      />
      <Person
        x={656}
        y={645}
        skin={SKIN.d}
        top={C.sun}
        legs={C.brick}
        sit={-1}
        arms="M-8-57L-26-36"
      />
      <path d="M540 618v-13h12v13zM580 618v-9h16v9z" fill={C.white} />
      <path d="M707 645l-4-22h28l-4 22z" fill={C.brick} />
      <path
        d="M717 624c-20-6-22-24-18-34c12 4 18 16 18 34c-1-20 2-34 12-42c8 14 2 34-12 42z"
        fill={C.leaf}
      />
    </>
  );
}

function Bikes() {
  return (
    <>
      <path d="M268 686H392" stroke={C.white} strokeWidth="6" />
      <path
        d="M282 686v11M306 686v17M330 686v9M354 686v14"
        stroke={C.ink}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect x="370" y="664" width="22" height="22" fill={C.leaf} />
      <Bike x={302} y={795} color={C.tomato} />
      <Person
        x={366}
        y={795}
        skin={SKIN.a}
        top={C.leaf}
        hair="#c9371a"
        arms="M-8-57L-36-50M8-57L-30-44"
      />
    </>
  );
}

function Kitchen() {
  return (
    <>
      <path d="M422 690H520" stroke={C.white} strokeWidth="6" />
      <path
        d="M430 687v-13h14v13zM450 687v-18h11v18zM468 687v-10h18v10zM494 687v-15h12v15z"
        fill={C.tomato}
      />
      <path
        d="M434 693v14M434 707a8 8 0 1 0 .1 0M466 693v10M466 703a7 7 0 1 0 .1 0"
        fill={C.ink}
        stroke={C.ink}
        strokeWidth="2.500"
      />
      <rect x="415" y="741" width="130" height="54" fill={C.white} />
      <rect x="484" y="749" width="50" height="38" rx="3" fill={C.ink} />
      <rect x="491" y="758" width="36" height="21" rx="2" fill={C.sun} />
      <path d="M415 738H549" stroke={C.ink} strokeWidth="7" />
      <path d="M490 734v-20h38v20z" fill={C.tomato} />
      <path d="M486 714h46M528 721h14" stroke={C.brick} strokeWidth="5" strokeLinecap="round" />
      <path
        d="M500 706c-6-8 6-12 0-20M516 706c-6-8 6-12 0-20"
        fill="none"
        stroke={C.white}
        strokeWidth="3.500"
        strokeLinecap="round"
      />
      <Person
        x={462}
        y={795}
        skin={SKIN.c}
        top={C.violet}
        cut="long"
        arms="M8-57L30-64L46-82M-8-57L-15-38"
      />
      <rect x="452" y="737" width="21" height="30" rx="4" fill={C.white} />
      <Lamp x={610} y={655} drop={22} />
      <Lamp x={700} y={655} drop={22} />
      <Person x={571} y={795} skin={SKIN.d} top={C.sun} sit={1} arms="M8-57L27-42" />
      <Person
        x={656}
        y={795}
        skin={SKIN.a}
        top={C.tomato}
        hair="#d9925a"
        cut="long"
        arms="M-9-57L-16-42M9-57L16-42"
      />
      <Person
        x={741}
        y={795}
        skin={SKIN.b}
        top={C.white}
        legs={C.brick}
        sit={-1}
        cut="bun"
        arms="M-8-57L-27-42"
      />
      <path d="M592 757H722" stroke={C.wood} strokeWidth="9" strokeLinecap="round" />
      <path d="M608 760V795M706 760V795" stroke={C.dark} strokeWidth="7" />
      <path
        d="M600 744h22a11 9 0 0 1-22 0zM645 744h22a11 9 0 0 1-22 0zM692 744h22a11 9 0 0 1-22 0z"
        fill={C.white}
      />
      <path d="M674 752v-20q0-3 2-5v-7h6v7q2 2 2 5v20z" fill={C.forest} />
    </>
  );
}

function Desk() {
  return (
    <>
      <rect x="772" y="690" width="58" height="105" fill={C.forest} />
      <rect x="781" y="700" width="40" height="44" fill="#eee7ff" />
      <circle cx="822" cy="757" r="3.500" fill={C.sun} />
      <rect x="860" y="672" width="92" height="46" fill={C.white} />
      <path
        d="M870 682h12v10h-12zM888 682h12v10h-12zM906 682h12v10h-12zM924 682h12v10h-12zM870 698h12v10h-12zM906 698h12v10h-12zM924 698h12v10h-12z"
        fill={C.tomato}
      />
      <Person x={906} y={795} skin={SKIN.b} top={C.white} arms="M-9-57L-19-44M9-57L22-46" />
      <rect x="862" y="747" width="96" height="48" fill={C.tomato} />
      <path d="M856 745H964" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
      <path d="M934 741a9 9 0 0 1 18 0z" fill={C.sun} />
      <Person
        x={1000}
        y={795}
        skin={SKIN.a}
        top={C.leaf}
        hair="#a8623a"
        cut="long"
        arms="M-8-57L-28-49"
      />
      <rect x="1006" y="728" width="22" height="42" rx="8" fill={C.ink} />
      <path d="M1066 795v-14M1174 795v-14" stroke={C.dark} strokeWidth="6" />
      <rect x="1060" y="741" width="120" height="44" rx="8" fill={C.forest} />
      <Person
        x={1116}
        y={790}
        skin={SKIN.c}
        top={C.sun}
        legs={C.ink}
        sit={1}
        arms="M-8-57L6-38M8-57L20-42"
      />
      <path d="M1118 742l14-5l14 5v12l-14-5l-14 5z" fill={C.white} />
      <rect x="1052" y="764" width="136" height="20" rx="8" fill={C.leaf} />
      <rect x="1082" y="672" width="76" height="40" fill={C.white} />
      <path d="M1087 707q12-22 26-10t22-8t18 4v14z" fill={C.violet} />
    </>
  );
}

function Eight() {
  const y = 645;
  return (
    <>
      <Bunk
        x={772}
        y={y}
        covers={[C.violet, C.forest]}
        asleep={[{ level: 0, skin: SKIN.a, hair: C.brick }]}
      />
      <Bunk
        x={870}
        y={y}
        covers={[C.forest, C.violet]}
        asleep={[{ level: 1, skin: SKIN.d, hair: C.ink }]}
      />
      <Window x={967} y={532} w={40} h={60} />
      <Person
        x={987}
        y={y}
        skin={SKIN.c}
        top={C.white}
        legs={C.violet}
        cut="bun"
        arms="M-9-57L-16-38M9-57L22-64L17-80"
      />
      <Bunk x={1014} y={y} covers={[C.violet, C.forest]} />
      <Bunk
        x={1112}
        y={y}
        covers={[C.forest, C.violet]}
        asleep={[
          { level: 0, skin: SKIN.b, hair: C.ink },
          { level: 1, skin: SKIN.a, hair: C.dark },
        ]}
      />
    </>
  );
}

function Six() {
  const y = 495;
  return (
    <>
      <Bunk
        x={772}
        y={y}
        covers={[C.tomato, C.violet]}
        asleep={[{ level: 1, skin: SKIN.b, hair: C.ink }]}
      />
      <Window x={878} y={380} w={56} h={58} />
      <path d="M880 495v-34q0-8 8-8h20q8 0 8 8v34z" fill={C.tomato} />
      <path d="M887 470h22v17h-22z" fill={C.brick} />
      <Bunk
        x={950}
        y={y}
        covers={[C.violet, C.tomato]}
        asleep={[{ level: 0, skin: SKIN.c, hair: C.ink }]}
      />
      <Bunk x={1046} y={y} covers={[C.tomato, C.violet]} />
      <path d="M1146 462H1202" stroke={C.wood} strokeWidth="7" />
      <path d="M1197 464V495" stroke={C.dark} strokeWidth="6" />
      <Person
        x={1154}
        y={y}
        skin={SKIN.a}
        top={C.white}
        legs={C.forest}
        sit={1}
        cut="long"
        hair={C.dark}
        arms="M8-57L28-41"
      />
      <path
        d="M1194 458v-20M1180 438h22l-5-13h-12z"
        stroke={C.ink}
        strokeWidth="2.500"
        fill={C.sun}
      />
    </>
  );
}

function Twin() {
  return (
    <>
      <circle cx="1045" cy="266" r="21" fill="#eee7ff" stroke={C.white} strokeWidth="5" />
      <path d="M1045 245v42M1024 266h42" stroke={C.white} strokeWidth="4" />
      {[916, 1094].map((x, index) => (
        <g key={x}>
          <path d={`M${x} 345v-30M${x + 82} 345v-18`} stroke={C.dark} strokeWidth="5" />
          <rect x={x} y="326" width="82" height="8" fill={C.dark} />
          <rect x={x + 2} y="315" width="78" height="11" rx="4" fill={C.white} />
          <path d={`M${x + 32} 327v-13h42q6 0 6 6v7z`} fill={index ? C.tomato : C.leaf} />
        </g>
      ))}
      <Person x={1046} y={345} skin={SKIN.d} top={C.tomato} arms="M-9-57L-16-38M9-57L16-38" />
      <rect x="1054" y="306" width="22" height="26" rx="3" fill={C.sun} />
    </>
  );
}

const ART: Record<RoomId, () => ReactNode> = {
  roof: Roof,
  bikes: Bikes,
  kitchen: Kitchen,
  desk: Desk,
  eight: Eight,
  six: Six,
  twin: Twin,
};

const ATTIC = "M880 345V283L1045 205L1210 283V345Z";

/** Three flights of stairs; each step is 12 wide. */
function Stairs() {
  const flight = (floor: number, left: boolean) => {
    const from = left ? 1222 : 1318;
    const dir = left ? 1 : -1;
    const steps = Array.from({ length: 8 }, () => `v-18.750h${12 * dir}`).join("");
    return `M${from} ${floor}${steps}v14L${from + 10 * dir} ${floor}z`;
  };
  return (
    <g>
      <path d="M1215 345H1325V795H1215Z" fill="#eadffe" />
      <path d={flight(795, true)} fill={C.leaf} />
      <path d={flight(645, false)} fill={C.leaf} />
      <path d={flight(495, true)} fill={C.leaf} />
      <Person x={1271} y={720} skin={SKIN.b} top={C.sun} bag={C.tomato} arms="M8-57L20-44" />
    </g>
  );
}

export function FarTown() {
  return (
    <g>
      <path
        d="M-400 1000V700Q-120 560 120 640T560 600T1000 640T1500 560T1900 680V1000Z"
        fill="#bfaef3"
      />
      <path
        d="M-60 800V690h60v-26l34-24l34 24v26h50v-90l16-52l16 52v60h60v40h40V800ZM1330 800V700h36v-34l30-22l30 22v22h40v-40h60v152Z"
        fill="#a68fe6"
      />
      <path
        d="M14 690h14v20H14zM40 690h14v20H40zM96 716h14v20H96zM1380 690h12v18h-12zM1404 690h12v18h-12z"
        fill="#ffe7a6"
      />
    </g>
  );
}

export function House({ lit }: { lit: (id: RoomId) => boolean }) {
  return (
    <>
      <path d="M1368 800V700" stroke={C.dark} strokeWidth="11" />
      <path
        d="M1368 752c-42 0-56-30-46-56c-14-34 10-62 46-62s60 28 46 62c10 26-4 56-46 56z"
        fill={C.leaf}
      />
      <path d="M1368 752c46 0 56-30 46-56c12-34-10-62-46-62c26 40 22 84 0 118z" fill={C.forest} />
      <path d="M1116 250V190h42v82z" fill={C.brick} />
      <path d="M1110 190h54" stroke={C.ink} strokeWidth="8" />
      <path d="M755 800V350H1335V800ZM245 800V645H760V800Z" fill={C.white} />
      <path d="M755 352L1045 209L1335 352Z" fill={C.white} />
      <path d="M800 345H875V300ZM1290 345H1215V300Z" fill="#eadffe" />
      <Stairs />
      {HOUSE.map(({ id, name, box: [x, y, w, h] }) => {
        const Art = ART[id];
        return (
          <g key={id} data-room={id} data-lit={lit(id) || undefined}>
            <title>{name}</title>
            {id === "twin" ? (
              <path d={ATTIC} fill={WALL[id]} />
            ) : (
              <rect
                x={id === "roof" ? x : x + 5}
                y={id === "roof" ? y : y + 5}
                width={id === "roof" ? w : w - 10}
                height={h - 10}
                fill={WALL[id]}
              />
            )}
            <Art />
            {id === "twin" ? <path data-shade d={ATTIC} fill={C.night} /> : null}
            {id !== "twin" && id !== "roof" ? (
              <rect data-shade x={x + 5} y={y + 5} width={w - 10} height={h - 10} fill={C.night} />
            ) : null}
          </g>
        );
      })}
      <path
        d="M722 361L1045 200L1368 361"
        fill="none"
        stroke={C.tomato}
        strokeWidth="20"
        strokeLinejoin="miter"
      />
    </>
  );
}

export function River() {
  return (
    <>
      <path d="M-600 800H2100V830H-600Z" fill="#8a72dc" />
      <path d="M-600 800H2100" stroke="#e4daff" strokeWidth="7" />
      <path d="M-600 830H2100V1300H-600Z" fill="#3b2589" />
      <path
        d="M270 848h120M430 848h40M820 850h210M1080 850h60M1230 848h130"
        stroke="#7a5fd0"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <g>
        <Person
          x={128}
          y={846}
          skin={SKIN.c}
          top={C.tomato}
          sit={1}
          cut="long"
          arms="M4-55L26-42"
        />
        <path d="M120 826L196 790" stroke={C.wood} strokeWidth="5" strokeLinecap="round" />
        <path d="M40 826H216Q206 856 178 856H78Q50 856 40 826Z" fill={C.white} />
        <path d="M43 833H213" stroke={C.tomato} strokeWidth="6" />
      </g>
    </>
  );
}
