"use client";

import { type ReactNode, useId } from "react";
import { cn } from "@/lib/utils";
import {
  accordionKeys,
  ChevronMark,
  DisclosureRegion,
  useDisclosureGroup,
} from "./smooth-disclosure";

/**
 * A list of cards where only one is open. The open card rises a couple of pixels and casts a
 * deeper shadow; the closed ones shrink a touch and dim, so the eye goes to the open one. The
 * icon tile at the left fills in. Only transform, opacity and box-shadow move; the height comes
 * from the shared `DisclosureRegion`. With reduced motion nothing scales or rises.
 */
const css = `
.drape-lift { display: grid; gap: 0.5rem; }
.drape-lift__card { transform-origin: 50% 50%;
  transition: transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)),
    opacity var(--dui-duration-base, 220ms) var(--dui-ease-out, ease-out), box-shadow var(--dui-duration-slow, 360ms) var(--dui-ease-out, ease-out); }
.drape-lift[data-has-open="true"] .drape-lift__card[data-open="false"] { transform: scale(0.975); opacity: 0.6; }
.drape-lift[data-has-open="true"] .drape-lift__card[data-open="false"]:hover,
.drape-lift[data-has-open="true"] .drape-lift__card[data-open="false"]:focus-within { opacity: 0.9; }
.drape-lift__card[data-open="true"] { transform: translateY(-2px); box-shadow: 0 14px 30px -18px rgb(0 0 0 / 0.45); }
.drape-lift__tile { transition: background-color var(--dui-duration-base, 220ms) ease-out, color var(--dui-duration-base, 220ms) ease-out,
  transform var(--dui-duration-slow, 360ms) var(--dui-ease-spring, cubic-bezier(0.2, 0.8, 0.2, 1)); }
.drape-lift__card[data-open="true"] .drape-lift__tile { transform: rotate(-6deg); }
@media (prefers-reduced-motion: reduce) {
  .drape-lift__card, .drape-lift__tile { transition: opacity 120ms linear; transform: none !important; }
}
`;

export interface LiftItem {
  id: string;
  title: string;
  subtitle?: string;
  icon: ReactNode;
  body: ReactNode;
}

export function LiftAccordion({
  items,
  initial,
  className,
}: {
  items: LiftItem[];
  initial?: string;
  className?: string;
}) {
  const uid = useId();
  const group = useDisclosureGroup("single", initial ? [initial] : []);
  return (
    <div
      className={cn("drape-lift", className)}
      data-accordion=""
      data-has-open={group.open.length > 0}
    >
      <style href="drapeui-lift-accordion" precedence="drapeui">
        {css}
      </style>
      {items.map((item) => {
        const open = group.isOpen(item.id);
        const tid = `${uid}-${item.id}-trigger`;
        const pid = `${uid}-${item.id}-panel`;
        return (
          <div
            key={item.id}
            data-open={open}
            className="drape-lift__card min-w-0 rounded-2xl border bg-card text-card-foreground"
          >
            <h3 className="m-0">
              <button
                type="button"
                id={tid}
                aria-expanded={open}
                aria-controls={pid}
                data-accordion-trigger=""
                onClick={() => group.toggle(item.id)}
                onKeyDown={accordionKeys}
                className="flex w-full min-w-0 items-center gap-3 rounded-2xl p-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-4"
              >
                <span
                  aria-hidden
                  className={cn(
                    "drape-lift__tile grid size-10 shrink-0 place-items-center rounded-xl [&_svg]:size-5",
                    open ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                  )}
                >
                  {item.icon}
                </span>
                <span className="grid min-w-0 flex-1">
                  <span className="truncate font-medium">{item.title}</span>
                  {item.subtitle && (
                    <span className="truncate text-sm text-muted-foreground">{item.subtitle}</span>
                  )}
                </span>
                <ChevronMark open={open} className="text-muted-foreground" />
              </button>
            </h3>
            <DisclosureRegion
              open={open}
              id={pid}
              labelledBy={tid}
              className="px-3 pb-4 text-sm text-muted-foreground sm:pl-[4.25rem] sm:pr-6"
            >
              {item.body}
            </DisclosureRegion>
          </div>
        );
      })}
    </div>
  );
}
