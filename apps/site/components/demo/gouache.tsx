"use client";

import { Building2, Eye, EyeOff, KeyRound } from "lucide-react";
import { type MouseEvent, useContext, useId, useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext, type Page } from "./parts";

/*
 * Gouache: the sign-up screen of a sketchbook app, laid over a painted harbour. The landscape
 * is all SVG (sky, clouds, a fortress, the sea, rocks and a boat) roughened with a turbulence
 * filter, with a dithered dot screen fading in from the top. One frosted card on top.
 */

function Painting({ animate = true }: { animate?: boolean }) {
  const id = `g${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const a = (cls: string) => (animate ? cls : undefined);
  return (
    <svg
      aria-hidden
      viewBox="0 0 1000 600"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full"
    >
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7F98A6" />
          <stop offset="0.45" stopColor="#B9BFB6" />
          <stop offset="1" stopColor="#E6D6B4" />
        </linearGradient>
        <linearGradient id={`${id}sea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7A9C9B" />
          <stop offset="0.35" stopColor="#4C7678" />
          <stop offset="1" stopColor="#24414D" />
        </linearGradient>
        <linearGradient id={`${id}rock`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#B98A4A" />
          <stop offset="0.5" stopColor="#6E5634" />
          <stop offset="1" stopColor="#3A3022" />
        </linearGradient>
        <filter id={`${id}paint`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" />
          <feDisplacementMap in="SourceGraphic" scale="16" />
        </filter>
        <filter id={`${id}grain`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="9" />
          <feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.18  0 0 0 0 0.14  0 0 0 0.5 0" />
        </filter>
      </defs>

      <rect width="1000" height="600" fill={`url(#${id}sky)`} />

      {/* clouds */}
      <g filter={`url(#${id}paint)`}>
        <g className={a("gouache-drift")}>
          <ellipse cx="180" cy="120" rx="190" ry="62" fill="#DCD8CA" />
          <ellipse cx="300" cy="160" rx="160" ry="48" fill="#A9B3B2" />
          <ellipse cx="120" cy="90" rx="120" ry="40" fill="#EEE9DC" />
          <ellipse cx="420" cy="80" rx="110" ry="30" fill="#C9CCC4" />
        </g>
        <g className={a("gouache-drift-slow")}>
          <ellipse cx="760" cy="110" rx="220" ry="70" fill="#E4DFD1" />
          <ellipse cx="880" cy="170" rx="170" ry="52" fill="#9DAAAD" />
          <ellipse cx="660" cy="190" rx="150" ry="38" fill="#CFCFC4" />
          <ellipse cx="820" cy="60" rx="120" ry="34" fill="#F1ECDF" />
        </g>
      </g>

      {/* far headland and town */}
      <g filter={`url(#${id}paint)`}>
        <path d="M0 330 C120 300 220 318 330 312 L360 344 L0 352 Z" fill="#8E9A92" />
        <path
          d="M150 352 L150 322 L180 322 L180 312 L210 312 L210 326 L248 326 L248 316 L290 316 L290 336 L330 336 L330 352 Z"
          fill="#A99A7C"
        />
        <path d="M880 342 C920 330 960 326 1000 330 L1000 352 L880 352 Z" fill="#8E9A92" />
      </g>

      {/* fortress */}
      <g filter={`url(#${id}paint)`}>
        <path d="M520 360 C560 340 640 336 780 344 L820 362 Z" fill="#6F6650" />
        <rect x="560" y="290" width="200" height="62" fill="#B5A688" />
        <rect x="560" y="290" width="200" height="14" fill="#C9BB9C" />
        <rect x="590" y="236" width="44" height="118" fill="#BDAE8F" />
        <rect x="620" y="236" width="14" height="118" fill="#93856A" />
        <rect x="690" y="198" width="52" height="156" fill="#C4B596" />
        <rect x="724" y="198" width="18" height="156" fill="#968869" />
        {[590, 604, 618].map((x) => (
          <rect key={x} x={x} y="226" width="9" height="12" fill="#BDAE8F" />
        ))}
        {[690, 705, 720, 734].map((x) => (
          <rect key={x} x={x} y="188" width="9" height="12" fill="#C4B596" />
        ))}
        <rect x="607" y="262" width="5" height="16" fill="#4B4334" />
        <rect x="710" y="228" width="5" height="18" fill="#4B4334" />
        <rect x="710" y="272" width="5" height="18" fill="#4B4334" />
        <rect x="650" y="318" width="30" height="34" rx="15" fill="#5B5240" />
      </g>

      {/* sea */}
      <rect y="352" width="1000" height="248" fill={`url(#${id}sea)`} />
      <rect y="350" width="1000" height="4" fill="#E2DAC3" opacity="0.7" />
      <g className={a("gouache-foam")} stroke="#F3EEE2" strokeLinecap="round" fill="none">
        <path d="M-40 400 q40 -8 80 0 t80 0 t80 0" strokeWidth="3" opacity="0.55" />
        <path d="M420 392 q30 -6 60 0 t60 0" strokeWidth="2.5" opacity="0.5" />
        <path d="M640 420 q40 -8 80 0 t80 0 t80 0 t80 0" strokeWidth="3" opacity="0.5" />
        <path d="M300 460 q50 -10 100 0 t100 0 t100 0" strokeWidth="4" opacity="0.6" />
        <path d="M700 500 q50 -10 100 0 t100 0 t100 0" strokeWidth="4" opacity="0.55" />
        <path d="M380 540 q60 -12 120 0 t120 0 t120 0" strokeWidth="5" opacity="0.65" />
      </g>

      {/* boat */}
      <g className={a("gouache-bob")}>
        <path d="M842 432 L910 432 L898 446 L852 446 Z" fill="#7A2E22" />
        <path d="M874 430 L874 372 L904 428 Z" fill="#EEE6D4" />
        <path d="M870 430 L870 384 L850 428 Z" fill="#D9CFB9" />
      </g>

      {/* foreground rocks */}
      <g filter={`url(#${id}paint)`}>
        <path
          d="M0 400 C60 380 140 372 210 392 C260 406 300 440 340 480 C380 520 410 560 430 600 L0 600 Z"
          fill={`url(#${id}rock)`}
        />
        <path d="M0 470 C80 450 170 470 240 520 C270 545 290 575 300 600 L0 600 Z" fill="#3B3226" />
        <path
          d="M40 410 C90 400 140 404 180 418"
          stroke="#D3A35E"
          strokeWidth="6"
          fill="none"
          opacity="0.7"
        />
        <path
          d="M60 520 C110 510 160 520 200 548"
          stroke="#8C6A3C"
          strokeWidth="5"
          fill="none"
          opacity="0.7"
        />
      </g>

      <rect width="1000" height="600" filter={`url(#${id}grain)`} opacity="0.55" />
    </svg>
  );
}

const DITHER = "gouache-dither pointer-events-none absolute inset-0";

const CSS = `
.gouache-drift { animation: gouache-drift 34s ease-in-out infinite alternate; }
.gouache-drift-slow { animation: gouache-drift 48s ease-in-out infinite alternate-reverse; }
@keyframes gouache-drift { from { transform: translateX(-36px); } to { transform: translateX(36px); } }
.gouache-foam { animation: gouache-foam 9s ease-in-out infinite alternate; }
@keyframes gouache-foam { from { transform: translateX(-18px); opacity: 0.75; } to { transform: translateX(18px); opacity: 1; } }
.gouache-bob { animation: gouache-bob 5s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; }
@keyframes gouache-bob { 0%, 100% { transform: rotate(-2deg) translateY(0); } 50% { transform: rotate(2deg) translateY(3px); } }
.gouache-dither {
  background-image: radial-gradient(circle, rgba(255, 252, 244, 0.6) 0.9px, transparent 1.4px);
  background-size: 5px 5px;
  -webkit-mask-image: linear-gradient(to bottom, #000 0%, rgba(0, 0, 0, 0.55) 30%, transparent 62%);
  mask-image: linear-gradient(to bottom, #000 0%, rgba(0, 0, 0, 0.55) 30%, transparent 62%);
  animation: gouache-dither 2.4s cubic-bezier(0.22, 0.7, 0.2, 1) both;
}
@keyframes gouache-dither { from { opacity: 0; background-size: 9px 9px; } }
.gouache-rise { animation: gouache-rise 900ms cubic-bezier(0.22, 0.7, 0.2, 1) 200ms both; }
@keyframes gouache-rise { from { opacity: 0; transform: translateY(22px) scale(0.98); } }
.gouache-field:focus-visible { outline: none; border-color: #C98B3C; box-shadow: 0 0 0 3px rgba(201, 139, 60, 0.28); }
.gouache-field[aria-invalid="true"] { border-color: var(--destructive); }
.gouache-err { animation: gouache-err 260ms ease-out both; }
@keyframes gouache-err { from { opacity: 0; transform: translateY(-3px); } }
@media (prefers-reduced-motion: reduce) {
  .gouache-drift, .gouache-drift-slow, .gouache-foam, .gouache-bob, .gouache-dither, .gouache-rise, .gouache-err { animation: none; }
}
`;

const FIELD =
  "gouache-field h-10 w-full rounded-[var(--radius-sm)] border border-foreground/20 bg-background/70 px-3 text-sm transition-[border-color,box-shadow] placeholder:text-muted-foreground";
const ALT =
  "drape-press inline-flex h-9 items-center justify-center gap-2 rounded-full border border-foreground/30 bg-background/40 text-[13px] font-medium transition-colors hover:bg-background/80";

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/\d/.test(pw)) s++;
  if (/[A-Z]/.test(pw) || /[^a-zA-Z0-9]/.test(pw)) s++;
  return s;
}

function SignUp() {
  const notify = useContext(NotifyContext);
  const uid = useId();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [touched, setTouched] = useState({ email: false, pw: false });

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  const score = strength(pw);
  const pwOk = pw.length >= 8;
  const emailErr =
    touched.email && !emailOk
      ? email
        ? "That address is missing something."
        : "Enter your email."
      : "";
  const pwErr = touched.pw && !pwOk ? "Use at least 8 characters." : "";

  const guard = (e: MouseEvent) => {
    if (emailOk && pwOk) return;
    e.preventDefault();
    e.stopPropagation();
    setTouched({ email: true, pw: true });
  };

  return (
    <form
      noValidate
      onSubmit={(e) => e.preventDefault()}
      className="gouache-rise relative w-full max-w-[21rem] rounded-[var(--radius-lg)] border border-white/25 bg-background/75 p-5 text-foreground shadow-[0_24px_60px_rgba(20,24,26,0.3)] backdrop-blur-xl @xl:p-6"
    >
      <div className="drape-enter flex flex-col items-center text-center" style={at(1)}>
        <span className="grid size-10 place-items-center rounded-[var(--radius-sm)] bg-primary text-primary-foreground">
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <circle cx="15" cy="9" r="3.2" />
            <path d="M3 16c2.5-2 4.5-2 7 0s4.5 2 7 0 3-1.5 4-1" />
            <path d="M3 20c2.5-2 4.5-2 7 0s4.5 2 7 0" opacity="0.6" />
          </svg>
        </span>
        <h2 className="mt-3 font-heading text-[24px] leading-tight">Welcome to Littoral</h2>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Your sketchbook, synced from the studio to the shoreline.
        </p>
      </div>

      <div className="drape-enter mt-4 grid grid-cols-2 gap-2" style={at(2)}>
        <button type="button" className={ALT} onClick={() => notify("Passkey prompt opened")}>
          <KeyRound className="size-4" />
          Passkey
        </button>
        <button
          type="button"
          className={ALT}
          onClick={() => notify("Redirecting to your company sign-in")}
        >
          <Building2 className="size-4" />
          Work SSO
        </button>
      </div>

      <div
        className="drape-enter my-4 flex items-center gap-3 text-xs text-muted-foreground"
        style={at(3)}
      >
        <span className="h-px flex-1 bg-foreground/15" />
        or with email
        <span className="h-px flex-1 bg-foreground/15" />
      </div>

      <div className="drape-enter grid gap-1.5" style={at(4)}>
        <label htmlFor={`${uid}e`} className="text-xs font-semibold">
          Email
        </label>
        <input
          id={`${uid}e`}
          type="email"
          autoComplete="email"
          placeholder="you@studio.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setTouched((t) => ({ ...t, email: true }))}
          aria-invalid={emailErr ? true : undefined}
          aria-describedby={emailErr ? `${uid}ee` : undefined}
          className={FIELD}
        />
        {emailErr ? (
          <p id={`${uid}ee`} className="gouache-err text-xs text-destructive">
            {emailErr}
          </p>
        ) : null}
      </div>

      <div className="drape-enter mt-3 grid gap-1.5" style={at(5)}>
        <label htmlFor={`${uid}p`} className="text-xs font-semibold">
          Password
        </label>
        <div className="relative">
          <input
            id={`${uid}p`}
            type={show ? "text" : "password"}
            autoComplete="new-password"
            placeholder="8+ characters"
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            onBlur={() => setTouched((t) => ({ ...t, pw: true }))}
            aria-invalid={pwErr ? true : undefined}
            aria-describedby={`${uid}ph`}
            className={cn(FIELD, "pr-10")}
          />
          <button
            type="button"
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
            onClick={() => setShow((s) => !s)}
            className="absolute inset-y-0 right-0 grid w-10 place-items-center text-muted-foreground transition-colors hover:text-foreground"
          >
            <span key={String(show)} className="drape-swap">
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </span>
          </button>
        </div>
        <div className="flex items-center gap-2" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors duration-300",
                i < score
                  ? score === 3
                    ? "bg-[#3F6B72] dark:bg-[#8FC1BF]"
                    : "bg-[#C98B3C]"
                  : "bg-foreground/12",
              )}
            />
          ))}
        </div>
        <p
          id={`${uid}ph`}
          className={cn(
            "text-xs",
            pwErr ? "gouache-err text-destructive" : "text-muted-foreground",
          )}
        >
          {pwErr ||
            [
              "Add a number and a capital for a stronger one.",
              "Getting there.",
              "Almost: one more kind of character.",
              "Strong password.",
            ][score]}
        </p>
      </div>

      <div className="drape-enter mt-4" style={at(6)} onClickCapture={guard}>
        <ActionButton
          toast="Account created. Check your inbox to confirm."
          done="Account created"
          className="h-10 w-full rounded-full text-[13px] font-semibold"
        >
          Create account
        </ActionButton>
      </div>

      <p className="drape-enter mt-4 text-center text-xs text-muted-foreground" style={at(7)}>
        Already sketching with us?{" "}
        <button
          type="button"
          className="font-semibold text-foreground underline underline-offset-2"
        >
          Log in
        </button>
      </p>
    </form>
  );
}

export function GouacheShell(_props: { page: Page; onPage: (p: Page) => void }) {
  return (
    <div className="relative h-[38rem] overflow-hidden bg-[#2F4650]">
      <style href="gouache-css" precedence="medium">
        {CSS}
      </style>
      {/* the same painting, blurred, as the mount */}
      <div aria-hidden className="absolute -inset-8 scale-105 blur-xl">
        <Painting animate={false} />
      </div>
      <div aria-hidden className="absolute inset-0 bg-black/20" />

      <div className="absolute inset-x-3 top-3 bottom-11 overflow-hidden rounded-[var(--radius-lg)] shadow-[0_18px_50px_rgba(0,0,0,0.35)] ring-1 ring-black/20 @xl:inset-x-8 @xl:top-8 @xl:bottom-12">
        <Painting />
        <div aria-hidden className={DITHER} />
        <div
          className="absolute inset-0 flex overflow-y-auto px-3 py-4"
          style={{ scrollbarWidth: "thin" }}
        >
          <div className="m-auto flex w-full justify-center">
            <SignUp />
          </div>
        </div>
      </div>

      <p className="absolute inset-x-3 bottom-3 truncate text-center font-mono text-[11px] text-white/90 @xl:bottom-4">
        Signing up means you accept our Terms.
      </p>
    </div>
  );
}
