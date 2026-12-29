import s from "./dog-groomer.module.css";
import { draw, growPuppy } from "./fur";

/** A curly puppy in a towel, grown with the same curls as the big dog. */
export function Puppy() {
  return (
    <svg className={`${s.puppy} ${s.curly}`} viewBox="0 0 600 560" role="img">
      <title>A curly puppy wrapped in a lemon yellow towel</title>
      <path
        d="M300 24C430 24 512 120 520 250C526 350 578 470 600 560H0C22 470 74 350 80 250C88 120 170 24 300 24Z"
        fill="var(--page-lemon-shade)"
      />
      <g strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" stroke="var(--fur-line)">
        {growPuppy().map((tuft) => (
          <g key={tuft.name}>
            <path d={tuft.base} fill={`var(--fur-${tuft.shade})`} stroke="none" />
            {tuft.locks.map((lock) => (
              <path
                key={lock.id}
                d={draw("curly", lock, 0, 0)}
                fill={`var(--fur-${lock.tone})`}
                suppressHydrationWarning
              />
            ))}
          </g>
        ))}
      </g>
      <g fill="#2c1710">
        <ellipse cx="248" cy="216" rx="15" ry="17" />
        <ellipse cx="352" cy="216" rx="15" ry="17" />
        <path d="M300 288C284 288 268 272 270 260C272 248 286 246 300 246C314 246 328 248 330 260C332 272 316 288 300 288Z" />
        <circle cx="243" cy="209" r="5" fill="#fff" />
        <circle cx="347" cy="209" r="5" fill="#fff" />
      </g>
      <path
        d="M80 250C96 330 190 372 300 442C410 372 504 330 520 250C526 350 578 470 600 560H0C22 470 74 350 80 250Z"
        fill="var(--page-accent)"
      />
      <path
        d="M300 442C270 480 262 520 264 560H600C578 470 526 350 520 250C504 330 410 372 300 442Z"
        fill="var(--page-lemon-shade)"
        opacity="0.45"
      />
    </svg>
  );
}
