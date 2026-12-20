"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { ActionButton, at, type Page } from "./parts";

/*
 * Larch: a pricing sheet for a studio notes tool, set down over a landscape drawn with
 * gradients. Two-tone grey headline, hairline plan columns on a blueprint grid, and prices
 * that roll when billing changes.
 */

const CSS = `
.larch-sky {
  background: linear-gradient(to bottom, #86AFD8 0%, #AFCBE6 38%, #DCE7EC 62%, #E9EEE8 70%);
}
.dark .larch-sky {
  background: linear-gradient(to bottom, #0C1626 0%, #1B2B44 40%, #3A4658 62%, #4A4E52 70%);
}
.larch-cloud {
  background: radial-gradient(closest-side, rgba(255,255,255,0.95), rgba(255,255,255,0.55) 55%, rgba(255,255,255,0));
  animation: larch-drift 26s ease-in-out infinite alternate;
}
.dark .larch-cloud { opacity: 0.16; }
@keyframes larch-drift {
  from { transform: translateX(-24px); }
  to { transform: translateX(24px); }
}
.larch-land {
  background:
    repeating-linear-gradient(100deg, rgba(48,70,30,0.35) 0 2px, transparent 2px 7px) bottom / 100% 22% no-repeat,
    radial-gradient(140% 70% at 70% 100%, #6E8B47 0 55%, transparent 55.4%),
    radial-gradient(90% 60% at 10% 100%, #829F5B 0 58%, transparent 58.4%),
    linear-gradient(to bottom, transparent 0 34%, #93AC70 34%),
    linear-gradient(to bottom, transparent 0 26%, #7E9DB0 26% 34%, transparent 34%),
    radial-gradient(70% 40% at 82% 34%, #8CA39A 0 50%, transparent 50.4%),
    radial-gradient(60% 46% at 18% 34%, #A3B5AE 0 50%, transparent 50.4%);
}
.dark .larch-land {
  background:
    repeating-linear-gradient(100deg, rgba(0,0,0,0.35) 0 2px, transparent 2px 7px) bottom / 100% 22% no-repeat,
    radial-gradient(140% 70% at 70% 100%, #1F2C1C 0 55%, transparent 55.4%),
    radial-gradient(90% 60% at 10% 100%, #263521 0 58%, transparent 58.4%),
    linear-gradient(to bottom, transparent 0 34%, #2B3A25 34%),
    linear-gradient(to bottom, transparent 0 26%, #2E3D4C 26% 34%, transparent 34%),
    radial-gradient(70% 40% at 82% 34%, #2D3836 0 50%, transparent 50.4%),
    radial-gradient(60% 46% at 18% 34%, #38443F 0 50%, transparent 50.4%);
}
.larch-hatch {
  background-color: #DCE5F8;
  background-image: linear-gradient(#B9C9EE 1px, transparent 1px), linear-gradient(90deg, #B9C9EE 1px, transparent 1px);
  background-size: 14px 14px;
}
.dark .larch-hatch {
  background-color: #141E33;
  background-image: linear-gradient(#24365B 1px, transparent 1px), linear-gradient(90deg, #24365B 1px, transparent 1px);
}
.larch-rise {
  animation: larch-rise 640ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
  animation-delay: calc(200ms + var(--drape-index, 0) * 110ms);
}
@keyframes larch-rise {
  from { transform: translateY(28px); opacity: 0; }
}
.larch-roll-up { animation: larch-roll-up 360ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
.larch-roll-down { animation: larch-roll-down 360ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes larch-roll-up { from { transform: translateY(70%); opacity: 0; } }
@keyframes larch-roll-down { from { transform: translateY(-70%); opacity: 0; } }
.larch-sheet { animation: larch-sheet 700ms cubic-bezier(0.2, 0.8, 0.2, 1) both; }
@keyframes larch-sheet { from { transform: translateY(16px) scale(0.985); opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  .larch-cloud, .larch-rise, .larch-roll-up, .larch-roll-down, .larch-sheet { animation: none; }
}
`;

type Billing = "monthly" | "yearly";

const PLANS = [
  {
    name: "Seedling",
    monthly: 0,
    yearly: 0,
    blurb: "For one person and a handful of boards.",
    cta: "Start writing",
    toast: "Seedling space created",
    items: [
      "3 boards, unlimited notes",
      "Clip images and links",
      "Sync on two devices",
      "7-day version history",
    ],
  },
  {
    name: "Grove",
    monthly: 12,
    yearly: 9,
    blurb: "For a studio that shares everything.",
    cta: "Get Grove",
    toast: "Grove trial started for your studio",
    featured: true,
    items: [
      "Everything in Seedling",
      "Unlimited boards",
      "Shared spaces for 10 people",
      "Comments and mentions",
      "90-day version history",
    ],
  },
  {
    name: "Canopy",
    monthly: 26,
    yearly: 21,
    blurb: "For teams with clients and reviews.",
    cta: "Talk to us",
    toast: "We'll reply within 4 hours",
    items: [
      "Everything in Grove",
      "Guest links for clients",
      "SSO and audit log",
      "Priority support, 4-hour reply",
      "Unlimited history",
    ],
  },
];

function LarchMark() {
  return (
    <svg viewBox="0 0 16 18" className="size-4" aria-hidden>
      <path d="M8 1 L13 8 H10.5 L14.5 14 H1.5 L5.5 8 H3 Z" fill="currentColor" />
      <rect x="7" y="14" width="2" height="3.5" fill="currentColor" />
    </svg>
  );
}

function Price({ plan, billing }: { plan: (typeof PLANS)[number]; billing: Billing }) {
  const value = billing === "monthly" ? plan.monthly : plan.yearly;
  if (plan.monthly === 0) {
    return (
      <p className="flex h-10 items-end font-heading text-[32px] leading-none font-medium">$0</p>
    );
  }
  return (
    <p className="flex h-10 items-end gap-1 overflow-hidden">
      <span
        key={billing}
        className={cn(
          "inline-block font-heading text-[32px] leading-none font-medium tabular-nums",
          billing === "yearly" ? "larch-roll-up" : "larch-roll-down",
        )}
      >
        ${value}
      </span>
      <span className="pb-0.5 text-[12px] text-muted-foreground">/ seat / month</span>
    </p>
  );
}

export function LarchShell(_props: { page: Page; onPage: (p: Page) => void }) {
  const [billing, setBilling] = useState<Billing>("yearly");

  return (
    <div className="relative h-[38rem] overflow-hidden text-foreground">
      <style href="larch-css" precedence="medium">
        {CSS}
      </style>

      {/* landscape */}
      <div aria-hidden className="larch-sky absolute inset-0" />
      <div aria-hidden className="larch-cloud absolute top-[6%] left-[4%] h-16 w-64" />
      <div aria-hidden className="larch-cloud absolute top-[14%] right-[2%] h-20 w-80" />
      <div
        aria-hidden
        className="larch-cloud absolute top-[2%] left-[42%] h-12 w-48 [animation-delay:-9s]"
      />
      <div aria-hidden className="larch-land absolute inset-x-0 bottom-0 h-[42%]" />

      {/* sheet */}
      <div className="larch-sheet absolute inset-x-3 top-5 bottom-5 flex flex-col overflow-hidden rounded-[16px] border bg-background shadow-[0_24px_60px_rgba(28,35,32,0.22)] @3xl:inset-x-12 @3xl:top-8 @3xl:bottom-8">
        <header className="flex items-center gap-6 border-b px-5 py-3">
          <span className="flex items-center gap-1.5 font-heading text-[15px] font-semibold">
            <LarchMark />
            Larch
          </span>
          <nav aria-label="Main" className="mx-auto hidden gap-5 @2xl:flex">
            {["Pricing", "Features", "Changelog", "Docs"].map((n) => (
              <button
                key={n}
                type="button"
                aria-current={n === "Pricing" ? "page" : undefined}
                className={cn(
                  "text-[12px] transition-colors",
                  n === "Pricing"
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {n}
              </button>
            ))}
          </nav>
          <button
            type="button"
            className="ml-auto text-[12px] text-muted-foreground hover:text-foreground @2xl:ml-0"
          >
            Sign in
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
          <div className="grid gap-5 px-5 pt-6 pb-6 @3xl:grid-cols-[1.3fr_1fr] @3xl:gap-10 @3xl:px-7">
            <h2 className="drape-enter font-heading text-[26px] leading-[1.08] font-medium tracking-[-0.015em] @xl:text-[32px] @3xl:text-[38px]">
              Choose your plan,
              <br />
              <span className="text-muted-foreground">then go grow something.</span>
            </h2>
            <div className="drape-enter grid content-start gap-4" style={at(1)}>
              <p className="text-[13px] leading-relaxed text-muted-foreground">
                Every plan includes unlimited notes and the desktop app. Switch or cancel from
                settings; we prorate to the day.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative grid w-[13.5rem] grid-cols-2 rounded-[6px] bg-secondary p-[3px]">
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-y-[3px] left-[3px] w-[calc(50%-3px)] rounded-[4px] border bg-card shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
                      billing === "yearly" && "translate-x-full",
                    )}
                  />
                  {(["monthly", "yearly"] as const).map((b) => (
                    <button
                      key={b}
                      type="button"
                      aria-pressed={billing === b}
                      onClick={() => setBilling(b)}
                      className={cn(
                        "relative h-7 text-[12px] font-semibold capitalize transition-colors",
                        billing === b ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {b}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">
                  yearly saves up to $60 / seat
                </span>
              </div>
            </div>
          </div>

          <div className="larch-hatch border-t p-3 @3xl:px-6 @3xl:pt-5 @3xl:pb-6">
            <div className="grid border bg-card @2xl:grid-cols-3 @2xl:divide-x">
              {PLANS.map((p, i) => (
                <div
                  key={p.name}
                  className="larch-rise flex flex-col border-b p-5 last:border-b-0 @2xl:border-b-0"
                  style={at(i)}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold">{p.name}</span>
                    {p.featured ? (
                      <span className="rounded-[4px] bg-primary px-1.5 py-0.5 text-[11px] font-semibold text-primary-foreground">
                        Most picked
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-2">
                    <Price plan={p} billing={billing} />
                  </div>
                  <p className="mt-1 h-4 font-mono text-[11px] text-muted-foreground">
                    {p.monthly === 0
                      ? "free for good"
                      : billing === "yearly"
                        ? `billed $${p.yearly * 12} a year`
                        : "billed monthly"}
                  </p>
                  <p className="mt-3 text-[13px] text-muted-foreground">{p.blurb}</p>
                  <ul className="mt-4 grid gap-2">
                    {p.items.map((it) => (
                      <li key={it} className="flex items-start gap-2 text-[13px]">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-[#3F63D4] dark:text-[#8FA9F5]" />
                        {it}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-5 pt-1 @2xl:mt-auto">
                    <ActionButton
                      toast={p.toast}
                      done="Done"
                      variant={p.featured ? "default" : "outline"}
                      size="sm"
                      className="h-[34px] rounded-[6px] px-3.5 text-[12px] font-semibold"
                    >
                      {p.cta}
                    </ActionButton>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
