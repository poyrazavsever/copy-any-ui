import type { ReactNode } from "react";
import s from "./grocer-corner.module.css";

/* Every pack is drawn once on a 120 x 160 sheet, standing on y = 158, lit from the left. */
const RED = "#dc3224";
const GREEN = "#15803f";
const INK = "#1c2b24";
const YELLOW = "#ffcf4d";
const SKY = "#a9d6ea";
const PINK = "#ffb3a8";
const WHITE = "#ffffff";
const ORANGE = "#f58220";
const SHADE = "rgba(18, 40, 30, 0.13)";
const LIGHT = "rgba(255, 255, 255, 0.38)";

function Word({
  x = 60,
  y,
  size,
  fill,
  children,
}: {
  x?: number;
  y: number;
  size: number;
  fill: string;
  children: string;
}) {
  return (
    <text x={x} y={y} fontSize={size} fill={fill} textAnchor="middle" className={s.packWord}>
      {children}
    </text>
  );
}

const CAN = "M39 74h42l7 9v66l-7 9H39l-7-9V83z";
const PET = "M52 38h16v10c0 9 14 12 14 28v74a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8V76c0-16 14-19 14-28z";
const GLASS =
  "M53 40h14v26c0 10 15 14 15 30v54a8 8 0 0 1-8 8H46a8 8 0 0 1-8-8V96c0-16 15-20 15-30z";
const BAG = "M18 48h84l-4 10c4 28 4 60 0 90l4 10H18l4-10c-4-30-4-62 0-90z";

function Can({ fill, children }: { fill: string; children: ReactNode }) {
  return (
    <>
      <path d={CAN} fill={fill} />
      {children}
      <path d="M76 74h5l7 9v66l-7 9h-5z" fill={SHADE} />
      <path d="M38 84h5v64h-5z" fill={LIGHT} />
      <path d="M39 70h42v5H39z" fill="#c3cfca" />
    </>
  );
}

function CrispBag({ fill, children }: { fill: string; children: ReactNode }) {
  return (
    <>
      <path d={BAG} fill={fill} />
      {children}
      <path d="M88 58h10c4 28 4 60 0 90H88c4-30 4-62 0-90z" fill={SHADE} />
      <path d="M18 48h84l-4 10H22zM22 148h76l4 10H18z" fill={SHADE} />
      <path d="M27 66c-2 22-2 48 0 72" fill="none" stroke={LIGHT} strokeWidth="5" />
    </>
  );
}

function Bottle({
  shape,
  fill,
  cap,
  children,
}: {
  shape: string;
  fill: string;
  cap: string;
  children: ReactNode;
}) {
  return (
    <>
      <path d={shape} fill={fill} />
      {children}
      <path d="M72 84h10v66a8 8 0 0 1-8 8h-2z" fill={SHADE} />
      <path d="M43 86h5v62h-5z" fill={LIGHT} />
      <path d="M50 29h20v11H50z" fill={cap} />
    </>
  );
}

const DRAWINGS: Record<string, ReactNode> = {
  milk: (
    <>
      <path
        d="M46 40h28v10c0 6 20 14 20 34v66a8 8 0 0 1-8 8H34a8 8 0 0 1-8-8V84c0-20 20-28 20-34z"
        fill="#d3e4ec"
      />
      <path d="M26 98h68v36H26z" fill={GREEN} />
      <Word y={122} size={18} fill={WHITE}>
        Dapple
      </Word>
      <path d="M82 65c8 5 12 11 12 19v66a8 8 0 0 1-8 8h-4z" fill={SHADE} />
      <path d="M44 30h32v12H44z" fill={GREEN} />
    </>
  ),
  bread: (
    <>
      <path d="M52 72L38 46h44L68 72z" fill={PINK} />
      <path d="M14 96c0-18 18-26 46-26s46 8 46 26v54a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill={RED} />
      <path d="M14 104h92v32H14z" fill={WHITE} />
      <path d="M47 64h26v9H47z" fill={YELLOW} />
      <Word x={57} y={127} size={22} fill={RED}>
        Loafer
      </Word>
      <path d="M94 77c8 4 12 10 12 19v54a8 8 0 0 1-8 8h-4z" fill={SHADE} />
    </>
  ),
  eggs: (
    <>
      <path d="M14 106h92l6 24H8z" fill={YELLOW} />
      <path d="M8 130h104l-6 28H92l-6-8-6 8H66l-6-8-6 8H40l-6-8-6 8H14z" fill="#e8b22f" />
      <Word y={125} size={15} fill={INK}>
        Hob &amp; Hen
      </Word>
      <path d="M96 106h10l6 24-6 28h-8z" fill={SHADE} />
    </>
  ),
  flakes: (
    <>
      <path d="M20 14h80v144H20z" fill={YELLOW} />
      <Word x={55} y={48} size={17} fill={RED}>
        Tumble
      </Word>
      <circle cx="55" cy="93" r="23" fill={ORANGE} />
      <path d="M27 94h56c0 20-12 32-28 32S27 114 27 94z" fill={WHITE} />
      <path d="M90 14h10v144H90z" fill={SHADE} />
    </>
  ),
  butter: (
    <>
      <path d="M12 112h96v46H12z" fill={YELLOW} />
      <path d="M32 112h52v46H32z" fill={GREEN} />
      <Word x={58} y={143} size={23} fill={WHITE}>
        Pat
      </Word>
      <path d="M98 112h10v46H98z" fill={SHADE} />
    </>
  ),
  jam: (
    <>
      <path
        d="M34 88h52c5 4 7 8 7 14v46a10 10 0 0 1-10 10H37a10 10 0 0 1-10-10v-46c0-6 2-10 7-14z"
        fill="#b51f2b"
      />
      <path d="M27 108h66v32H27z" fill={WHITE} />
      <Word y={129} size={15.5} fill={INK}>
        Plumley
      </Word>
      <path d="M83 88h3c5 4 7 8 7 14v46a10 10 0 0 1-10 10z" fill={SHADE} />
      <path d="M31 73h58v16H31z" fill={GREEN} />
      <path d="M81 73h8v16h-8z" fill={SHADE} />
    </>
  ),
  tea: (
    <>
      <path d="M14 82h92v76H14z" fill={GREEN} />
      <path d="M14 82h92v12H14z" fill={YELLOW} />
      <Word x={55} y={118} size={17} fill={WHITE}>
        Tuppence
      </Word>
      <path d="M41 128h28v8a14 14 0 0 1-28 0z" fill={WHITE} />
      <path d="M69 131h4a5 5 0 0 1 0 10h-5" fill="none" stroke={WHITE} strokeWidth="3" />
      <path d="M96 82h10v76H96z" fill={SHADE} />
    </>
  ),
  coffee: (
    <>
      <path d="M26 46h68l4 104-6 8H28l-6-8z" fill={INK} />
      <path d="M26 46h68v11H26z" fill={RED} />
      <circle cx="60" cy="108" r="31" fill={RED} />
      <Word y={113} size={14} fill={WHITE}>
        Grumble
      </Word>
      <path d="M86 46h8l4 104-6 8h-6z" fill="rgba(255,255,255,0.1)" />
    </>
  ),
  cola: (
    <Can fill={INK}>
      <path d="M32 132l56-20v16l-56 20z" fill={WHITE} />
      <Word y={103} size={12.5} fill={WHITE}>
        Magpie
      </Word>
    </Can>
  ),
  lemonade: (
    <Can fill={YELLOW}>
      <circle cx="60" cy="128" r="17" fill={WHITE} />
      <circle cx="60" cy="128" r="12" fill="#f2b51d" />
      <Word y={103} size={12} fill={INK}>
        Fizzwick
      </Word>
    </Can>
  ),
  orange: (
    <>
      <path d="M34 34h52v12l8 20v92H26V66l8-20z" fill={WHITE} />
      <path d="M34 46h52l8 20H26z" fill={ORANGE} />
      <circle cx="60" cy="124" r="24" fill={ORANGE} />
      <Word y={91} size={17} fill={INK}>
        Squint
      </Word>
      <path d="M84 34h2v12l8 20v92H84z" fill={SHADE} />
    </>
  ),
  water: (
    <Bottle shape={PET} fill="#9ccbe2" cap={WHITE}>
      <path d="M38 92h44v32H38z" fill={WHITE} />
      <Word y={113} size={12.5} fill={INK}>
        Pebble
      </Word>
    </Bottle>
  ),
  apple: (
    <Bottle shape={GLASS} fill="#e2b13c" cap={GREEN}>
      <path d="M38 104h44v34H38z" fill={GREEN} />
      <Word y={125} size={9.6} fill={WHITE}>
        Windfall
      </Word>
    </Bottle>
  ),
  icedtea: (
    <Bottle shape={PET} fill="#7fb56a" cap={INK}>
      <path d="M38 84h44v52H38z" fill={INK} />
      <Word y={114} size={16} fill={WHITE}>
        Moss
      </Word>
    </Bottle>
  ),
  icedcoffee: (
    <Can fill={RED}>
      <path d="M40 116h8v11h-8zM51 116h8v11h-8zM62 116h8v11h-8z" fill={YELLOW} />
      <path d="M32 134h56v4H32z" fill={WHITE} />
      <Word y={105} size={11} fill={WHITE}>
        Night Bus
      </Word>
    </Can>
  ),
  ginger: (
    <Bottle shape={GLASS} fill="#8a4a1c" cap={RED}>
      <path d="M38 104h44v34H38z" fill={YELLOW} />
      <Word y={125} size={9.6} fill={INK}>
        Hot Foot
      </Word>
    </Bottle>
  ),
  loo: (
    <>
      <path d="M10 58h100v100H10z" fill={SKY} />
      <path d="M14 62h45v44H14zM61 62h45v44H61zM14 110h45v44H14zM61 110h45v44H61z" fill={WHITE} />
      <path d="M10 92h100v32H10z" fill="#2f7ea6" />
      <Word y={114} size={19} fill={WHITE}>
        Cumulus
      </Word>
      <path d="M100 58h10v100h-10z" fill={SHADE} />
    </>
  ),
  washing: (
    <>
      <path
        d="M50 56h20c2 12 18 16 18 36 0 14-6 18-6 30s6 14 6 26a10 10 0 0 1-10 10H42a10 10 0 0 1-10-10c0-12 6-14 6-26s-6-16-6-30c0-20 16-24 18-36z"
        fill={GREEN}
      />
      <Word y={104} size={15} fill={WHITE}>
        Lather
      </Word>
      <circle cx="54" cy="128" r="6" fill={WHITE} />
      <circle cx="66" cy="120" r="4" fill={WHITE} />
      <circle cx="67" cy="135" r="8" fill={WHITE} />
      <path d="M53 34h14v10h5v13H48V44h5z" fill={RED} />
    </>
  ),
  sponges: (
    <>
      <path d="M18 88h84v70H18z" fill={YELLOW} />
      <path d="M18 88h84v6H18zM18 105h84v6H18zM18 122h84v6H18zM18 140h84v6H18z" fill={GREEN} />
      <path d="M36 88h46v70H36z" fill={WHITE} />
      <Word x={59} y={129} size={16} fill={RED}>
        Scuff
      </Word>
      <path d="M93 88h9v70h-9z" fill={SHADE} />
    </>
  ),
  laundry: (
    <>
      <path
        d="M22 58h50c22 0 34 14 34 34v56a10 10 0 0 1-10 10H24a10 10 0 0 1-10-10V68c0-6 3-10 8-10z"
        fill={RED}
      />
      <path d="M76 74c10 2 15 9 15 18v20H78V92z" fill="#e7eee8" />
      <circle cx="46" cy="112" r="29" fill={WHITE} />
      <Word x={46} y={117} size={14.5} fill={RED}>
        Monday
      </Word>
      <path d="M26 38h32v20H26z" fill={YELLOW} />
    </>
  ),
  bags: (
    <>
      <rect x="6" y="112" width="108" height="46" rx="10" fill={INK} />
      <path d="M32 112h56v46H32z" fill={YELLOW} />
      <Word y={142} size={20} fill={INK}>
        Tuck
      </Word>
      <path d="M12 120h14M94 120h14" stroke="rgba(255,255,255,0.35)" strokeWidth="3" />
    </>
  ),
  batteries: (
    <>
      <path d="M26 62h68v96H26z" fill={GREEN} />
      <path d="M52 68h16v6H52z" fill="#e7eee8" />
      <Word y={96} size={20} fill={WHITE}>
        Perk
      </Word>
      <path d="M35 106h8v4h-8zM49 106h8v4h-8zM63 106h8v4h-8zM77 106h8v4h-8z" fill="#c3cfca" />
      <path d="M33 110h12v40H33zM47 110h12v40H47zM61 110h12v40H61zM75 110h12v40H75z" fill={INK} />
      <path
        d="M33 110h12v13H33zM47 110h12v13H47zM61 110h12v13H61zM75 110h12v13H75z"
        fill={YELLOW}
      />
    </>
  ),
  bulb: (
    <>
      <path d="M30 76h60v82H30z" fill={SKY} />
      <circle cx="56" cy="122" r="17" fill={WHITE} />
      <path d="M49 136h14v14H49z" fill={INK} />
      <Word x={56} y={98} size={18} fill={INK}>
        Glim
      </Word>
      <path d="M82 76h8v82h-8z" fill={SHADE} />
    </>
  ),
  matches: (
    <>
      <path d="M22 98h76v19H22zM22 119h76v19H22zM22 140h76v18H22z" fill={RED} />
      <path d="M22 98h12v19H22zM22 119h12v19H22zM22 140h12v18H22z" fill={YELLOW} />
      <Word x={63} y={112} size={13} fill={WHITE}>
        Flicker
      </Word>
      <Word x={63} y={133} size={13} fill={WHITE}>
        Flicker
      </Word>
      <Word x={63} y={154} size={13} fill={WHITE}>
        Flicker
      </Word>
      <path d="M90 98h8v60h-8z" fill={SHADE} />
    </>
  ),
  crisps: (
    <CrispBag fill={RED}>
      <Word y={90} size={21} fill={WHITE}>
        Tatter
      </Word>
      <ellipse cx="58" cy="119" rx="24" ry="16" fill={YELLOW} transform="rotate(-14 58 119)" />
    </CrispBag>
  ),
  vinegar: (
    <CrispBag fill="#2f7ea6">
      <Word y={90} size={21} fill={WHITE}>
        Sharp
      </Word>
      <ellipse cx="58" cy="119" rx="24" ry="16" fill={YELLOW} transform="rotate(12 58 119)" />
    </CrispBag>
  ),
  chocolate: (
    <>
      <path d="M32 66h56v92H32z" fill={INK} />
      <path d="M32 58h56v14H32z" fill={YELLOW} />
      <circle cx="60" cy="126" r="15" fill={YELLOW} />
      <circle cx="67" cy="121" r="14" fill={INK} />
      <Word y={99} size={20} fill={WHITE}>
        Dusk
      </Word>
      <path d="M80 58h8v100h-8z" fill="rgba(255,255,255,0.1)" />
    </>
  ),
  biscuits: (
    <>
      <path d="M36 54h48v104H36z" fill={ORANGE} />
      <path d="M36 54h48v10H36zM36 148h48v10H36z" fill={RED} />
      <g transform="rotate(-90 60 106)">
        <Word y={114} size={27} fill={INK}>
          Dunk
        </Word>
      </g>
      <path d="M74 54h10v104H74z" fill={SHADE} />
      <path d="M40 66h4v80h-4z" fill={LIGHT} />
    </>
  ),
  popcorn: (
    <CrispBag fill={WHITE}>
      <path d="M22 58h13v90H22zM48 58h12v90H48zM73 58h13v90H73z" fill={RED} />
      <path d="M20 82h80v28H20z" fill={YELLOW} />
      <Word y={102} size={18} fill={INK}>
        Ruckus
      </Word>
    </CrispBag>
  ),
  peanuts: (
    <>
      <path d="M26 92h68v66H26z" fill={YELLOW} />
      <path d="M26 104h68v32H26z" fill={GREEN} />
      <Word x={58} y={126} size={18} fill={WHITE}>
        Shelly
      </Word>
      <path d="M84 92h10v66H84z" fill={SHADE} />
      <path d="M23 82h74v11H23z" fill={INK} />
    </>
  ),
  sweets: (
    <>
      <path d="M24 72h72l4 78-5 8H25l-5-8z" fill={PINK} />
      <path d="M24 72h72v10H24z" fill={RED} />
      <Word y={105} size={18} fill={INK}>
        Jumble
      </Word>
      <circle cx="42" cy="132" r="10" fill={GREEN} />
      <circle cx="62" cy="126" r="10" fill={YELLOW} />
      <circle cx="78" cy="138" r="10" fill={RED} />
      <path d="M88 72h8l4 78-5 8h-7z" fill={SHADE} />
    </>
  ),
  crackers: (
    <>
      <path d="M24 56h72v102H24z" fill={GREEN} />
      <path d="M24 104h72v54H24z" fill={WHITE} />
      <Word x={56} y={88} size={24} fill={WHITE}>
        Snap
      </Word>
      <path d="M38 114h36v34H38z" fill="#e2a84a" />
      <path
        d="M47 123h.1M56 123h.1M65 123h.1M47 131h.1M56 131h.1M65 131h.1M47 139h.1M56 139h.1M65 139h.1"
        stroke="#9a6420"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path d="M87 56h9v102h-9z" fill={SHADE} />
    </>
  ),
};

/** All packs once, so that the shelves and the basket only point at them. */
export function PackSheet() {
  return (
    <svg className={s.sheet} aria-hidden="true" focusable="false">
      {Object.entries(DRAWINGS).map(([id, drawing]) => (
        <symbol key={id} id={`pack-${id}`} viewBox="0 0 120 160">
          {drawing}
        </symbol>
      ))}
    </svg>
  );
}

export function Pack({ id, className }: { id: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 160" aria-hidden="true" focusable="false">
      <use href={`#pack-${id}`} />
    </svg>
  );
}
