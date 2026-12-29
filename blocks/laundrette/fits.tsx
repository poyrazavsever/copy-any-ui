import type { CSSProperties, ReactNode } from "react";
import s from "./laundrette.module.css";

/** Dry weights in grams: T-shirt 200, jeans 700, towel 600, pair of socks 50, duvet cover 1200,
 *  sheet with two pillowcases 1000, double duvet 2800. The three groups make 8, 4 and 6 kilos. */
type Thing = { label: string; wide: number; art: ReactNode };

const RED = "var(--sec-accent)";
const NAVY = "var(--sec-navy)";
const SKY = "var(--sec-drum)";
const PINK = "var(--sec-pink)";
const WHITE = "var(--sec-white)";

const tee = (fill: string, trim: string) => (
  <>
    <path
      d="M20 4 2 16 11 36 19 31V74H57V31L65 36 74 16 56 4Q38 15 20 4Z"
      fill={fill}
      stroke={fill}
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M18 45H58M18 57H58" stroke={trim} strokeWidth="5" />
  </>
);
const towel = (fill: string, trim: string) => (
  <>
    <rect x="2" y="2" width="54" height="88" rx="3" fill={fill} />
    <path d="M2 68H56M2 78H56" stroke={trim} strokeWidth="5" />
  </>
);

const GROUPS: { kilos: number; says: string; things: Thing[] }[] = [
  {
    kilos: 8,
    says: "A week of clothes for two.",
    things: [
      { label: "12 T-shirts", wide: 76, art: tee(RED, WHITE) },
      {
        label: "4 pairs of jeans",
        wide: 54,
        art: (
          <>
            <path
              d="M6 3H48L52 108H32L27 38 22 108H2Z"
              fill={NAVY}
              stroke={NAVY}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M6 12H48" stroke={SKY} strokeWidth="2.5" />
          </>
        ),
      },
      { label: "4 bath towels", wide: 58, art: towel(SKY, WHITE) },
      {
        label: "8 pairs of socks",
        wide: 52,
        art: (
          <>
            <path d="M21 2H39V32Q39 37 44 39 53 42 50 50 48 54 42 54H32Q21 52 21 40Z" fill={RED} />
            <path
              d="M2 2H20V32Q20 37 25 39 34 42 31 50 29 54 23 54H13Q2 52 2 40Z"
              fill={PINK}
              stroke={WHITE}
              strokeWidth="2"
            />
            <path d="M3 2H19V10H3Z" fill={RED} />
            <path d="M22 2H38V10H22Z" fill={PINK} />
          </>
        ),
      },
    ],
  },
  {
    kilos: 12,
    says: "All that, and the bed.",
    things: [
      {
        label: "1 double duvet cover",
        wide: 104,
        art: (
          <>
            <rect x="2" y="2" width="100" height="106" rx="3" fill={SKY} />
            <path d="M22 2V108M52 2V108M82 2V108" stroke={WHITE} strokeWidth="10" />
          </>
        ),
      },
      {
        label: "1 sheet, 2 pillowcases",
        wide: 92,
        art: (
          <>
            <rect x="2" y="2" width="56" height="104" rx="3" fill={PINK} />
            <rect x="62" y="2" width="28" height="42" rx="3" fill={RED} />
          </>
        ),
      },
      { label: "3 more towels", wide: 58, art: towel(NAVY, SKY) },
    ],
  },
  {
    kilos: 18,
    says: "All that, and the duvet itself.",
    things: [
      {
        label: "1 double duvet",
        wide: 122,
        art: (
          <>
            <rect x="2" y="2" width="118" height="100" rx="12" fill="var(--sec-bg)" />
            <path
              d="M31 4V100M61 4V100M91 4V100M4 35H118M4 68H118"
              stroke={WHITE}
              strokeWidth="4"
            />
          </>
        ),
      },
      {
        label: "A second set of bed linen",
        wide: 104,
        art: (
          <>
            <rect x="2" y="2" width="100" height="106" rx="3" fill={RED} />
            <path d="M2 24H102M2 54H102M2 84H102" stroke={PINK} strokeWidth="9" />
          </>
        ),
      },
      { label: "5 more tees", wide: 76, art: tee(NAVY, PINK) },
    ],
  },
];

export function Fits() {
  return (
    <section className={s.fits} id="fits" aria-labelledby="fits-title">
      <h2 id="fits-title">What fits behind the door</h2>
      <div className={s.lines}>
        {GROUPS.map((g) => (
          <div
            key={g.kilos}
            className={s.group}
            style={{ "--grow": g.things.reduce((n, t) => n + t.wide, 0) } as CSSProperties}
          >
            <ul>
              {g.things.map((t) => (
                <li key={t.label} style={{ "--grow": t.wide } as CSSProperties}>
                  <svg viewBox={`0 0 ${t.wide} 112`} aria-hidden="true">
                    {t.art}
                    <path
                      d={`M${(t.wide * 0.27).toFixed(1)}-2V8M${(t.wide * 0.73).toFixed(1)}-2V8`}
                      stroke="var(--sec-fg)"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>{t.label}</span>
                </li>
              ))}
            </ul>
            <h3>
              {g.kilos} <span>kilos</span>
            </h3>
            <p>{g.says}</p>
          </div>
        ))}
      </div>
      <p className={s.hint}>
        Weighed dry. If you can still slide a flat hand in above the laundry, the drum is full
        enough.
      </p>
    </section>
  );
}
