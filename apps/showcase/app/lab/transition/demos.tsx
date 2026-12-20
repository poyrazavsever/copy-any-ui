"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import { RouteProgress } from "@/components/motion/route-progress";
import { SlideTabs } from "@/components/motion/slide-tabs";
import {
  changePage,
  type PageChange,
  sharedName,
  ViewTransitionStyles,
} from "@/components/motion/view-transition";

const WORK = [
  { id: "atlas", title: "Atlas", kind: "Brand system", hue: 285 },
  { id: "harbor", title: "Harbor", kind: "Banking app", hue: 215 },
  { id: "meadow", title: "Meadow", kind: "Garden store", hue: 150 },
  { id: "ember", title: "Ember", kind: "Coffee roaster", hue: 35 },
];
const NAV = ["work", "studio", "contact"] as const;
type Page = (typeof NAV)[number] | `work/${string}`;

const art = (hue: number) =>
  `linear-gradient(135deg, oklch(0.78 0.12 ${hue}), oklch(0.6 0.16 ${hue + 40}))`;

export type DemoMode =
  "fade" | "slide" | "shared" | "circle" | "wipe" | "progress" | "slow" | "focus-lost";

/**
 * A small four-page site inside a browser window. Every link changes the page through
 * `changePage`, and the mode picks the transition. After a change, focus moves to the new
 * page's heading (except in the focus-lost anti-pattern), so keyboard and screen reader
 * users land where sighted users look.
 */
export function MiniSite({ mode }: { mode: DemoMode }) {
  const [page, setPage] = useState<Page>("work");
  const [loading, setLoading] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (mode !== "slow") return;
    const root = document.documentElement;
    root.style.setProperty("--vt-duration", "1400ms");
    return () => {
      root.style.removeProperty("--vt-duration");
    };
  }, [mode]);

  // Move focus to the new page's heading after every change of page.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs on purpose when the page changes
  useEffect(() => {
    if (!moved.current) return;
    if (mode !== "focus-lost") heading.current?.focus();
  }, [page, mode]);

  const order = (p: Page) => (p.startsWith("work/") ? 0.5 : NAV.indexOf(p as (typeof NAV)[number]));

  const go = async (next: Page, e?: MouseEvent) => {
    if (next === page || loading) return;
    moved.current = true;
    let kind: PageChange = "fade";
    if (mode === "slide") kind = order(next) > order(page) ? "forward" : "back";
    if (mode === "circle") kind = "circle";
    if (mode === "wipe") kind = "wipe";
    if (mode === "progress") {
      setLoading(true);
      // The contact page is quick; the others take a while to "load".
      await new Promise((r) => setTimeout(r, next === "contact" ? 80 : 1200));
      setLoading(false);
    }
    if (mode === "focus-lost") (document.activeElement as HTMLElement | null)?.blur();
    await changePage(() => setPage(next), { kind, from: e });
  };

  const item = page.startsWith("work/") ? WORK.find((w) => `work/${w.id}` === page) : null;
  const shared = mode === "shared";

  return (
    <div className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border bg-card shadow-xl">
      <ViewTransitionStyles />
      {mode === "progress" && <RouteProgress loading={loading} contained />}
      <div
        className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b px-5 py-3"
        style={mode === "slide" ? { viewTransitionName: "site-header" } : undefined}
      >
        <span className="font-heading text-sm font-bold">Northwind</span>
        <nav aria-label="Site" className="flex gap-1">
          {NAV.map((n) => {
            const current = page === n || (n === "work" && page.startsWith("work/"));
            return (
              <button
                key={n}
                type="button"
                aria-current={current ? "page" : undefined}
                onClick={(e) => go(n, e)}
                className={`rounded-md px-2.5 py-1 text-sm capitalize ${current ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:text-foreground"}`}
              >
                {n}
              </button>
            );
          })}
        </nav>
        {mode === "progress" && (
          <span className="ml-auto text-xs text-muted-foreground">
            Contact loads fast; the others take 1.2s
          </span>
        )}
      </div>

      <div
        data-page={page}
        className="h-[26rem] overflow-y-auto bg-card p-5 sm:p-6"
        style={mode === "slide" ? { viewTransitionName: "page" } : undefined}
      >
        {page === "work" && (
          <>
            <h2
              ref={heading}
              tabIndex={-1}
              className="font-heading text-2xl font-bold outline-none"
            >
              Selected work
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-3">
              {WORK.map((w) => (
                <li key={w.id}>
                  <button
                    type="button"
                    data-work={w.id}
                    onClick={(e) => go(`work/${w.id}`, e)}
                    className="group grid w-full gap-2 rounded-xl text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                  >
                    <span
                      className="block aspect-[16/10] w-full rounded-xl"
                      style={{
                        background: art(w.hue),
                        ...(shared ? sharedName(`work-${w.id}`) : {}),
                      }}
                    />
                    <span
                      className="text-sm font-medium"
                      style={shared ? sharedName(`title-${w.id}`) : undefined}
                    >
                      {w.title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {item && (
          <article className="grid gap-4">
            <span
              className="block aspect-[21/9] w-full rounded-xl"
              style={{
                background: art(item.hue),
                ...(shared ? sharedName(`work-${item.id}`) : {}),
              }}
            />
            <div className="flex items-baseline justify-between gap-4">
              <h2
                ref={heading}
                tabIndex={-1}
                className="w-fit font-heading text-3xl font-bold outline-none"
                style={shared ? sharedName(`title-${item.id}`) : undefined}
              >
                {item.title}
              </h2>
              <span className="text-sm text-muted-foreground">{item.kind}</span>
            </div>
            <p className="max-w-prose text-muted-foreground">
              A new identity and product design for {item.title}: a type system, a palette that
              works in print and on screen, and the motion that ties them together.
            </p>
            <button
              type="button"
              data-back
              onClick={(e) => go("work", e)}
              className="w-fit rounded-md border px-3 py-1.5 text-sm"
            >
              ← All work
            </button>
          </article>
        )}

        {page === "studio" && (
          <div className="grid gap-4">
            <h2
              ref={heading}
              tabIndex={-1}
              className="font-heading text-2xl font-bold outline-none"
            >
              The studio
            </h2>
            <p className="max-w-prose text-muted-foreground">
              Six people in a small room above a bakery. We design brands and the products that
              carry them, and we stay with them after launch.
            </p>
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((i) => (
                <span key={i} className="aspect-square rounded-xl bg-muted" />
              ))}
            </div>
          </div>
        )}

        {page === "contact" && (
          <div className="grid gap-4">
            <h2
              ref={heading}
              tabIndex={-1}
              className="font-heading text-2xl font-bold outline-none"
            >
              Say hello
            </h2>
            <p className="max-w-prose text-muted-foreground">
              Tell us about the thing you're making. We answer every message within two working
              days.
            </p>
            <p className="font-medium">hello@northwind.example</p>
          </div>
        )}
      </div>
    </div>
  );
}

export function TabsDemo() {
  return (
    <div className="mx-auto w-full max-w-xl rounded-2xl border bg-card p-6 shadow-sm">
      <SlideTabs
        tabs={[
          {
            label: "Overview",
            content: (
              <div className="grid gap-2 pt-5">
                <h3 className="font-heading text-lg font-semibold">Overview</h3>
                <p className="text-sm text-muted-foreground">
                  Revenue is up 12% this month, driven by annual plans.
                </p>
              </div>
            ),
          },
          {
            label: "Activity",
            content: (
              <div className="grid gap-2 pt-5">
                <h3 className="font-heading text-lg font-semibold">Activity</h3>
                <p className="text-sm text-muted-foreground">
                  Ada invited two teammates. Grace exported a report.
                </p>
              </div>
            ),
          },
          {
            label: "Settings",
            content: (
              <div className="grid gap-2 pt-5">
                <h3 className="font-heading text-lg font-semibold">Settings</h3>
                <p className="text-sm text-muted-foreground">Billing, members and notifications.</p>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
