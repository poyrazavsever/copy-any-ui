import { PLANNED, ROAD_PATH, soft, trace } from "./town";

const RIVER = "M-900 420C-500 390-200 300 48 328S380 306 575 272S800 296 943 326S1500 420 2100 330";
const OUTER =
  "M48 142C-120 110-400 190-1000 130M44 262C-200 250-500 330-1000 250M912 122C1050 90 1400 170 2100 60M934 408C1100 420 1500 520 2100 440M262 520C250 640 270 800 240 1300M776 538C790 660 740 900 800 1300M128 530C-60 560-400 520-1000 640M896 520C1050 560 1500 640 2100 620";
const LANES =
  "M254 142L402 156M334 84L316 208M478 76L482 204M402 156L556 128M556 128L758 156M668 66L656 206M758 156L932 184M846 108L848 230M136 92L128 232M48 202L250 142M160 396L186 526M102 464L248 456M322 386L330 536M248 456L404 466M500 360L516 536M404 466L606 430M678 366L700 524M606 430L768 462M850 400L840 532M768 462L918 466";

/** Shared drawings, kept once and used by the map, the driver's phone, the prices and the last section. */
export function Drawings() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <g id="homeby-town" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M398 108C450 98 500 66 548 58C552 100 560 150 566 196C510 208 450 208 404 206Z"
            fill="var(--map-park)"
          />
          <path d="M236 392L410 378L398 552L262 520Z" fill="var(--map-park)" />
          <path d={RIVER} stroke="var(--map-water)" strokeWidth="44" />
          <path d={LANES} stroke="var(--map-lane)" strokeWidth="6" />
          <path d={OUTER} stroke="var(--map-lane)" strokeWidth="13" />
          <path d={ROAD_PATH} stroke="var(--map-road)" strokeWidth="19" />
        </g>
        <path
          id="homeby-loop"
          d={soft(trace(PLANNED))}
          fill="none"
          stroke="var(--sec-accent)"
          strokeLinecap="round"
          strokeLinejoin="round"
          suppressHydrationWarning
        />
        <g id="homeby-van">
          <path d="M6 24a10 10 0 0 1 10-10h134a14 14 0 0 1 12 6l24 36 20 7a12 12 0 0 1 8 11v20H6Z" />
          <path d="M148 26h4a5 5 0 0 1 4 2l18 28h-26Z" fill="var(--van-glass)" />
          <circle cx="52" cy="95" r="17" fill="var(--van-tyre)" />
          <circle cx="172" cy="95" r="17" fill="var(--van-tyre)" />
          <circle cx="52" cy="95" r="7" fill="var(--van-glass)" />
          <circle cx="172" cy="95" r="7" fill="var(--van-glass)" />
        </g>
      </defs>
    </svg>
  );
}
