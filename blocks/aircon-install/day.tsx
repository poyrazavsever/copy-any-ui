import s from "./aircon-install.module.css";

const STEPS = [
  {
    time: "8.30",
    title: "Sheets down, wall marked",
    text: "You see the exact spot in pencil and say yes before we drill.",
  },
  {
    time: "10.00",
    title: "One hole, 65 mm wide",
    text: "It slopes slightly outwards, so water drains outside. A vacuum catches the dust.",
  },
  {
    time: "13.00",
    title: "Unit up, pipes tested",
    text: "Our F-gas certified engineer checks for leaks. A registered electrician connects it.",
  },
  {
    time: "16.00",
    title: "On, swept, explained",
    text: "Ten minutes with the remote, then we leave with the packaging and the old air.",
  },
];

const line = { fill: "none", stroke: "var(--draw-ink)", strokeWidth: 3 } as const;
const solid = { fill: "var(--draw-white)", stroke: "var(--draw-ink)", strokeWidth: 3 } as const;

/** The same two metres of wall, four times. 130 units are one metre. */
function Wall({ step }: { step: number }) {
  const working = step < 3;
  return (
    <svg viewBox="0 0 320 330" className={s.wall} data-step={step} aria-hidden="true">
      <path d="M0 296H320" {...line} />
      <path d="M0 310H320" {...line} />

      {step === 0 && (
        <g {...line}>
          <rect x="48" y="36" width="118" height="40" strokeDasharray="7 6" />
          <path d="M150 46v20M140 56h20" />
        </g>
      )}
      {step === 1 && (
        <g>
          <rect x="60" y="42" width="78" height="28" {...solid} />
          <path d="M72 56h12M114 56h12" {...line} />
          <circle cx="152" cy="58" r="8" fill="var(--draw-ink)" />
        </g>
      )}
      {step >= 2 && (
        <g>
          <rect x="48" y="36" width="118" height="40" rx="7" {...solid} />
          {step === 2 ? (
            <>
              <path d="M58 66H156" {...line} />
              <rect x="66" y="22" width="82" height="14" {...solid} />
              <path d="M99 22v14M115 22v14" {...line} />
            </>
          ) : (
            <>
              <path d="M58 66H156" {...line} />
              <path
                d="M72 92q2 20 20 34M107 92q2 26 24 44M142 92q2 20 22 34"
                fill="none"
                stroke="var(--draw-white)"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </>
          )}
        </g>
      )}

      {/* While we work the plant is out of the way and a sheet covers the sideboard */}
      <g>
        <path d="M172 292v18M288 292v18" {...line} />
        <rect x="160" y="222" width="140" height="70" {...solid} />
        <path d="M230 222v70M220 252v10M240 252v10" {...line} />
      </g>
      {!working && (
        <g>
          <path d="M250 188h34l-5 34h-24z" fill="var(--draw-ink)" />
          <path
            d="M267 188V142M267 172q-20-2-24-24 22 2 24 24M267 158q18-2 22-24-20 2-22 24"
            {...line}
          />
        </g>
      )}
      {working && (
        <path
          d="M142 310l12-84q2-12 14-12h124q12 0 14 12l10 84z"
          {...solid}
          strokeLinejoin="round"
        />
      )}
      {working && (
        <path
          d="M176 232l-9 78M214 250l-3 60M252 238l4 72M288 230l9 80"
          fill="none"
          stroke="var(--draw-ink)"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      )}
      {(step === 1 || step === 2) && (
        <g {...line} strokeLinecap="round">
          <path d="M60 126L30 310M96 126l30 184" strokeWidth="6" />
          <path d="M54 126H102" strokeWidth="9" />
          <path d="M52 172H104M45 216H111M38 260H118" strokeWidth="5" />
        </g>
      )}
    </svg>
  );
}

export function Day() {
  return (
    <section className={s.day} id="day" aria-labelledby="day-title">
      <h2 id="day-title">One wall, one working day</h2>
      <ol className={s.walls}>
        {STEPS.map((one, i) => (
          <li key={one.time}>
            <Wall step={i} />
            <div>
              <p className={s.time}>{one.time}</p>
              <h3>{one.title}</h3>
              <p>{one.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
