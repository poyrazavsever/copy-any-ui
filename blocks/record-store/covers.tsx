const INK = "#14173a";
const BLUE = "#2430e4";
const ORANGE = "#ff5c1a";
const WHITE = "#f3f4f1";
const PINK = "#f6b3c6";
const GREEN = "#0c7358";
const YELLOW = "#ffc72c";
const SKY = "#a8c8f4";

type NameProps = { x?: number; y: number; fill: string; size?: number; children: string };

function Name({ x = 7, y, fill, size = 6.4, children }: NameProps) {
  return (
    <text x={x} y={y} fill={fill} fontSize={size} fontWeight="700" letterSpacing="-0.1">
      {children}
    </text>
  );
}

/** Fourteen sleeves on a 100 by 100 grid, drawn once and used in the crate and at the counter. */
export function CoverDefs() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      style={{ position: "absolute", fontFamily: "var(--font-body)" }}
    >
      <symbol id="rs-ferry" viewBox="0 0 100 100">
        <path fill={SKY} d="M0 0h100v100H0z" />
        <path fill={BLUE} d="M0 70h100v30H0z" />
        <path fill={WHITE} d="M52 22v44H20z" />
        <path fill={ORANGE} d="M56 34v32h22z" />
        <path fill={INK} d="M16 70h68a34 18 0 0 1-68 0z" />
        <Name y={13} fill={INK}>
          Paper Ferry
        </Name>
      </symbol>
      <symbol id="rs-steps" viewBox="0 0 100 100">
        <path fill={WHITE} d="M0 0h100v100H0z" />
        <path fill={INK} d="M0 100V28h20v18h20v18h20v18h20v18z" />
        <path fill={ORANGE} d="M80 82h20v18H80z" />
        <circle cx="70" cy="72" r="10" fill={BLUE} />
        <Name x={44} y={13} fill={INK}>
          Odile Brandt Trio
        </Name>
      </symbol>
      <symbol id="rs-lifts" viewBox="0 0 100 100">
        <path fill={BLUE} d="M0 0h100v100H0z" />
        <g fill={ORANGE}>
          <rect x="8" y="58" width="18" height="34" rx="9" />
          <rect x="30" y="44" width="18" height="48" rx="9" />
          <rect x="74" y="50" width="18" height="42" rx="9" />
        </g>
        <rect x="52" y="22" width="18" height="70" rx="9" fill={PINK} />
        <Name y={13} fill={WHITE}>
          The Slow Lifts
        </Name>
      </symbol>
      <symbol id="rs-dune" viewBox="0 0 100 100">
        <path fill={ORANGE} d="M0 0h100v100H0z" />
        <path fill={INK} d="M0 100a50 50 0 0 1 50-50v50z" />
        <path fill={YELLOW} d="M50 100a50 50 0 0 1 50-50v50z" />
        <path fill={PINK} d="M50 50a36 36 0 0 1 36-36v36z" />
        <Name y={13} fill={INK}>
          Kasimir Dune
        </Name>
      </symbol>
      <symbol id="rs-market" viewBox="0 0 100 100">
        <path fill={YELLOW} d="M0 0h100v100H0z" />
        <path
          fill={GREEN}
          d="M0 40a16.67 16.67 0 0 0 33.33 0zM66.67 40a16.67 16.67 0 0 0 33.33 0z"
        />
        <path fill={ORANGE} d="M33.33 40a16.67 16.67 0 0 0 33.34 0z" />
        <path fill={INK} d="M0 60a16.67 16.67 0 0 0 33.33 0zM66.67 60a16.67 16.67 0 0 0 33.33 0z" />
        <path fill={WHITE} d="M33.33 60a16.67 16.67 0 0 0 33.34 0z" />
        <path fill={GREEN} d="M33.33 80a16.67 16.67 0 0 0 33.34 0z" />
        <path
          fill={BLUE}
          d="M0 80a16.67 16.67 0 0 0 33.33 0zM66.67 80a16.67 16.67 0 0 0 33.33 0z"
        />
        <Name y={15} fill={INK} size={8}>
          Ama Sarpong
        </Name>
        <Name y={24.5} fill={INK} size={8}>
          Band
        </Name>
      </symbol>
      <symbol id="rs-tram" viewBox="0 0 100 100">
        <path fill={INK} d="M0 0h100v100H0z" />
        <path fill={WHITE} d="M0 78 78 0h10L0 88zM0 98 98 0h2v8L8 100H0z" />
        <path fill={ORANGE} d="M18 100 100 18v10L28 100z" />
        <path fill={WHITE} d="M38 100 100 38v10L48 100z" />
        <Name y={13} fill={WHITE}>
          Night Tram
        </Name>
      </symbol>
      <symbol id="rs-glass" viewBox="0 0 100 100">
        <path fill={PINK} d="M0 0h100v100H0z" />
        <path fill={BLUE} d="M50 20a36 36 0 0 0 0 72z" />
        <path fill={WHITE} d="M56 20a36 36 0 0 1 0 72z" />
        <path fill={INK} d="M56 56h36a36 36 0 0 1-36 36z" />
        <Name y={13} fill={INK}>
          Glass Parade
        </Name>
      </symbol>
      <symbol id="rs-stage" viewBox="0 0 100 100">
        <path fill={INK} d="M0 0h100v100H0z" />
        <circle cx="50" cy="78" r="17" fill={WHITE} />
        <path fill={ORANGE} d="M0 20h46C46 52 30 74 0 82zM100 20H54c0 32 16 54 46 62z" />
        <path fill={INK} d="M0 82h100v18H0z" />
        <Name y={13} fill={WHITE}>
          The Understudies
        </Name>
      </symbol>
      <symbol id="rs-coast" viewBox="0 0 100 100">
        <path fill={GREEN} d="M0 0h100v100H0z" />
        <path
          fill="none"
          stroke={SKY}
          strokeWidth="9"
          d="M-10 40c20-16 40-16 60 0s40 16 60 0M-10 60c20-16 40-16 60 0s40 16 60 0"
        />
        <path fill="none" stroke={WHITE} strokeWidth="9" d="M-10 80c20-16 40-16 60 0s40 16 60 0" />
        <Name y={13} fill={WHITE}>
          Hollow Coast
        </Name>
      </symbol>
      <symbol id="rs-kitchen" viewBox="0 0 100 100">
        <path fill={WHITE} d="M0 0h100v100H0z" />
        <path
          fill={BLUE}
          d="M0 20h20v20H0zM40 20h20v20H40zM80 20h20v20H80zM20 40h20v20H20zM60 40h20v20H60zM0 60h20v20H0zM40 60h20v20H40zM80 60h20v20H80zM20 80h20v20H20zM60 80h20v20H60z"
        />
        <circle cx="50" cy="60" r="21" fill={YELLOW} />
        <Name y={13} fill={INK}>
          Rosalind Achterberg
        </Name>
      </symbol>
      <symbol id="rs-motor" viewBox="0 0 100 100">
        <path fill={ORANGE} d="M0 0h100v100H0z" />
        <path fill={WHITE} d="M8 56a34 34 0 0 1 68 0z" />
        <path fill={ORANGE} d="M24 56a18 18 0 0 1 36 0z" />
        <path fill={BLUE} d="M24 56a34 34 0 0 0 68 0z" />
        <path fill={ORANGE} d="M40 56a18 18 0 0 0 36 0z" />
        <Name y={13} fill={INK}>
          Motor Choir
        </Name>
      </symbol>
      <symbol id="rs-roof" viewBox="0 0 100 100">
        <path fill={GREEN} d="M0 0h100v100H0z" />
        <path stroke={WHITE} strokeWidth="1.4" d="M20 20v18M50 20v34M80 20v12" />
        <path fill={YELLOW} d="m20 36 14 22-14 22L6 58z" />
        <path fill={ORANGE} d="m50 50 14 22-14 22-14-22z" />
        <path fill={PINK} d="m80 30 14 22-14 22-14-22z" />
        <Name y={13} fill={WHITE}>
          Los Faroles Bajos
        </Name>
      </symbol>
      <symbol id="rs-fold" viewBox="0 0 100 100">
        <path fill={SKY} d="M0 0h100v100H0z" />
        <path fill={INK} d="M0 32 25 57v24L0 56zM50 32l25 25v24L50 56z" />
        <path fill={WHITE} d="M50 32 25 57v24l25-25zM100 32 75 57v24l25-25z" />
        <Name y={13} fill={INK}>
          Ninefold
        </Name>
      </symbol>
      <symbol id="rs-rain" viewBox="0 0 100 100">
        <path fill={BLUE} d="M0 0h100v100H0z" />
        <rect x="8" y="50" width="84" height="38" rx="7" fill={YELLOW} />
        <path fill={INK} d="M16 58h18v16H16zM41 58h18v16H41zM66 58h18v16H66z" />
        <path
          stroke={SKY}
          strokeWidth="2.6"
          strokeLinecap="round"
          d="m20 22-5 9M36 28l-5 9M54 21l-5 9M71 29l-5 9M88 22l-5 9"
        />
        <Name y={13} fill={WHITE}>
          Jun Hatori
        </Name>
      </symbol>
    </svg>
  );
}

export function Cover({ id, className }: { id: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <use href={`#rs-${id}`} />
    </svg>
  );
}
