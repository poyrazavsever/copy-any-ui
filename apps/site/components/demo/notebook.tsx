"use client";

import {
  AtSign,
  CalendarDays,
  Check,
  CircleUser,
  Info,
  Layers,
  type Mail,
  Newspaper,
} from "lucide-react";
import { useContext, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ActionButton, at, NotifyContext } from "./parts";

/*
 * Notebook's settings, written as a Notion page: properties at the top whose values open a small
 * select, a to-do list, and a grey callout. No boxes; headings and white space make the structure.
 */

const TAG: Record<string, string> = {
  gray: "#9B9A97",
  brown: "#9F6B53",
  orange: "#D9730D",
  yellow: "#CB912F",
  green: "#448361",
  blue: "#337EA9",
  purple: "#9065B0",
};

function Tag({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span
      className="inline-flex items-center rounded-[3px] px-1.5 py-px text-sm leading-5 text-foreground"
      style={{ background: `color-mix(in oklab, ${TAG[color]} 22%, transparent)` }}
    >
      {children}
    </span>
  );
}

type Option = { value: string; color: string };

function Select({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Option[];
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value) ?? options[0];
  return (
    <div className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`${label}: ${value}`}
        onClick={() => setOpen((o) => !o)}
        className="-mx-1.5 rounded-[var(--radius-sm)] px-1.5 py-1 text-left transition-colors hover:bg-foreground/[0.05]"
      >
        <Tag color={current.color}>{current.value}</Tag>
      </button>
      {open ? (
        <>
          {/* biome-ignore lint/a11y/noStaticElementInteractions: clicking outside closes the menu */}
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes it from the list */}
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <ul
            aria-label={label}
            onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
            className="drape-pop absolute top-full left-0 z-20 mt-1 w-56 rounded-[var(--radius-md)] border bg-popover p-1 text-popover-foreground shadow-lg"
          >
            <li className="px-2 pt-1 pb-1.5 text-xs text-muted-foreground">Select an option</li>
            {options.map((o) => (
              <li key={o.value}>
                <button
                  type="button"
                  aria-pressed={o.value === value}
                  onClick={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-[var(--radius-sm)] px-2 py-1 hover:bg-foreground/[0.05]"
                >
                  <Tag color={o.color}>{o.value}</Tag>
                  {o.value === value ? <Check className="size-3.5 text-muted-foreground" /> : null}
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  );
}

const PLAN: Option[] = [
  { value: "Free", color: "gray" },
  { value: "Reader", color: "blue" },
  { value: "Team", color: "orange" },
];
const DELIVERY: Option[] = [
  { value: "Every Tuesday", color: "green" },
  { value: "Every other week", color: "yellow" },
  { value: "Once a month", color: "brown" },
];
const FORMAT: Option[] = [
  { value: "Full issue", color: "purple" },
  { value: "Headlines only", color: "gray" },
];

const TOPICS = [
  { id: "revenue", label: "Revenue and growth", on: true },
  { id: "launches", label: "Product launches", on: true },
  { id: "stories", label: "Customer stories", on: false },
  { id: "hiring", label: "Hiring and the team", on: false },
];

function Property({
  icon: Icon,
  name,
  children,
}: {
  icon: typeof Mail;
  name: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-[9.5rem_1fr] items-center gap-2 py-0.5 @md:grid-cols-[11rem_1fr]">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="size-4 opacity-70" />
        {name}
      </span>
      <div className="flex min-h-8 min-w-0 items-center text-sm">{children}</div>
    </div>
  );
}

export function NotebookSettings() {
  const notify = useContext(NotifyContext);
  const [plan, setPlan] = useState("Team");
  const [delivery, setDelivery] = useState("Every Tuesday");
  const [format, setFormat] = useState("Full issue");
  const [topics, setTopics] = useState(() => Object.fromEntries(TOPICS.map((t) => [t.id, t.on])));
  const saved = (what: string) => (v: string) => {
    notify(`${what}: ${v}`);
    return v;
  };

  return (
    <div className="mx-auto max-w-xl">
      <h3 className="drape-enter font-heading text-4xl font-bold tracking-tight" style={at(0)}>
        Your subscription
      </h3>

      <div className="drape-enter mt-5 grid gap-0.5" style={at(1)}>
        <Property icon={Layers} name="Plan">
          <Select
            label="Plan"
            options={PLAN}
            value={plan}
            onChange={(v) => setPlan(saved("Plan")(v))}
          />
        </Property>
        <Property icon={CalendarDays} name="Delivery">
          <Select
            label="Delivery"
            options={DELIVERY}
            value={delivery}
            onChange={(v) => setDelivery(saved("Delivery")(v))}
          />
        </Property>
        <Property icon={Newspaper} name="Format">
          <Select
            label="Format"
            options={FORMAT}
            value={format}
            onChange={(v) => setFormat(saved("Format")(v))}
          />
        </Property>
        <Property icon={AtSign} name="Email">
          <span className="px-0 py-1">ada@acme.com</span>
        </Property>
        <Property icon={CircleUser} name="Readers">
          <span className="py-1">12 of 20 seats</span>
        </Property>
      </div>

      <div className="mt-6 border-t" />

      <h4 className="drape-enter mt-6 font-heading text-xl font-semibold" style={at(2)}>
        Topics
      </h4>
      <p className="drape-enter mt-1 text-sm text-muted-foreground" style={at(2)}>
        We only send the sections you tick.
      </p>
      <ul className="drape-enter mt-2 grid" style={at(3)}>
        {TOPICS.map((t) => {
          const on = topics[t.id];
          return (
            <li key={t.id}>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-[var(--radius-sm)] py-1">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => setTopics((s) => ({ ...s, [t.id]: !s[t.id] }))}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "grid size-4 place-items-center rounded-[3px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                    on
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-foreground/40",
                  )}
                >
                  {on ? <Check className="size-3" strokeWidth={3} /> : null}
                </span>
                <span
                  className={cn(
                    "transition-colors",
                    on ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {t.label}
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <div
        className="drape-enter mt-6 flex gap-3 rounded-[var(--radius-sm)] bg-muted px-4 py-3.5 text-sm"
        style={at(4)}
      >
        <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
        <p>
          Going away? You can pause the newsletter for up to three months and keep your seat.{" "}
          <button
            type="button"
            className="underline decoration-foreground/30 underline-offset-2 hover:decoration-foreground"
          >
            Pause instead
          </button>
        </p>
      </div>

      <div className="mt-7 flex items-center justify-between gap-3">
        <Button
          variant="ghost"
          className="drape-press text-muted-foreground hover:text-destructive"
        >
          Cancel subscription
        </Button>
        <ActionButton toast="Subscription updated" done="Saved">
          Save changes
        </ActionButton>
      </div>
    </div>
  );
}
