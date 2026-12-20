"use client";

import { Bell, CreditCard, Lock, PackageCheck, ReceiptText, RotateCcw, Truck } from "lucide-react";
import { type CSSProperties, type ReactNode, useId, useState } from "react";
import { DeckFan } from "@/components/motion/deck-fan";
import { LiftAccordion } from "@/components/motion/lift-accordion";
import { OpenReveal, revealAt } from "@/components/motion/open-reveal";
import { PanelStrip } from "@/components/motion/panel-strip";
import { SmoothDisclosure, useDisclosureGroup } from "@/components/motion/smooth-disclosure";
import { StepRail } from "@/components/motion/step-rail";
import { TocMarker } from "@/components/motion/toc-marker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

/* ------------------------------------------------------------------ FAQ */

const FAQ = [
  {
    q: "How long does developing take?",
    a: "Most rolls are back in five to seven working days from the day they reach us. Black-and-white and slide film run in smaller batches, so give those a few extra days.",
  },
  {
    q: "Do you scan every frame?",
    a: "Yes. Every frame is scanned at 3000 pixels on the long edge, including the ones that look empty, and the files arrive as a download link the day your roll is done.",
  },
  {
    q: "Can I send expired film?",
    a: "Please do. Tell us roughly how old it is on the order form and we'll adjust the development time. Film from before 1990 may come back with a colour cast we can't fully correct.",
  },
  {
    q: "How are my negatives returned?",
    a: "Cut into strips of four, sleeved, and posted back in a stiff envelope with tracking. If you'd rather we keep them, we store negatives for ninety days at no charge.",
  },
  {
    q: "What happens if a roll comes out blank?",
    a: "We check the leader and the edge markings first. If the film was never exposed, we'll say so and refund the developing fee; you only pay the return postage.",
  },
];

export function FaqDemo() {
  const group = useDisclosureGroup("multiple", ["0"]);
  return (
    <div className="mx-auto w-full max-w-2xl">
      <p className="label text-muted-foreground">Mail-in lab</p>
      <h2 className="mt-1 font-heading text-2xl font-bold">Questions before you post a roll</h2>
      <div className="mt-6 divide-y rounded-2xl border bg-card" data-accordion="">
        {FAQ.map((f, i) => (
          <SmoothDisclosure
            key={f.q}
            title={f.q}
            open={group.isOpen(String(i))}
            onToggle={() => group.toggle(String(i))}
            triggerClassName="rounded-2xl px-4 py-4 font-medium sm:px-5"
            panelClassName="px-4 pb-5 text-sm leading-relaxed text-muted-foreground sm:px-5 sm:pr-12"
          >
            {f.a}
          </SmoothDisclosure>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Lift */

export function LiftDemo() {
  return (
    <div className="mx-auto w-full max-w-xl">
      <h2 className="font-heading text-xl font-bold">Help with your order</h2>
      <p className="mt-1 text-sm text-muted-foreground">Order #20418 · placed 14 December</p>
      <LiftAccordion
        className="mt-5"
        initial="ship"
        items={[
          {
            id: "ship",
            title: "Where is my parcel?",
            subtitle: "Shipped Tuesday with a tracked courier",
            icon: <Truck />,
            body: (
              <div className="grid gap-3">
                <p>
                  It left our warehouse in Leeds on Tuesday and is due on Friday between 9am and
                  1pm. The courier will text you an hour before.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm">Track parcel</Button>
                  <Button size="sm" variant="outline">
                    Change delivery day
                  </Button>
                </div>
              </div>
            ),
          },
          {
            id: "return",
            title: "Return an item",
            subtitle: "Free within 30 days",
            icon: <RotateCcw />,
            body: (
              <p>
                Pick the items you're sending back and print the label, or show the QR code at any
                drop-off point. Refunds reach your card three to five days after we receive them.
              </p>
            ),
          },
          {
            id: "pay",
            title: "Payment and invoices",
            subtitle: "Paid by card · invoice ready",
            icon: <CreditCard />,
            body: (
              <p>
                Your invoice for £86.40 is ready to download. If you need a company name or VAT
                number on it, add them in your account and we'll reissue it the same day.
              </p>
            ),
          },
          {
            id: "damaged",
            title: "Something arrived damaged",
            subtitle: "We'll replace it at no cost",
            icon: <PackageCheck />,
            body: (
              <p>
                Send us a photo of the item and the box within seven days. Most replacements ship
                the next working day; you don't need to send the broken one back.
              </p>
            ),
          },
        ]}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ Panels */

interface SceneProps {
  sky: [string, string];
  far: string;
  near: string;
  sun: string;
  sunAt: [number, number];
  farShape: string;
  nearShape: string;
}

function Scene({ sky, far, near, sun, sunAt, farShape, nearShape }: SceneProps) {
  return (
    <div
      className="absolute inset-0"
      style={{ background: `linear-gradient(180deg, ${sky[0]}, ${sky[1]})` }}
    >
      <span
        className="absolute size-[14cqw] max-h-24 max-w-24 rounded-full"
        style={{ background: sun, left: `${sunAt[0]}%`, top: `${sunAt[1]}%` }}
      />
      <span
        className="absolute inset-0"
        style={{ background: far, clipPath: `polygon(${farShape})` }}
      />
      <span
        className="absolute inset-0"
        style={{ background: near, clipPath: `polygon(${nearShape})` }}
      />
    </div>
  );
}

const TRAILS = [
  {
    id: "salt",
    label: "Saltpan Loop",
    km: "12 km",
    climb: "40 m",
    note: "Flat and bright. Go early; there is no shade after the first kilometre.",
    scene: {
      sky: ["#e8b48c", "#f6e2c4"] as [string, string],
      far: "#b98068",
      near: "#f3ede3",
      sun: "#fbf3e4",
      sunAt: [58, 30] as [number, number],
      farShape: "0% 66%, 18% 58%, 34% 63%, 52% 55%, 70% 62%, 86% 57%, 100% 61%, 100% 100%, 0% 100%",
      nearShape: "0% 74%, 100% 72%, 100% 100%, 0% 100%",
    },
  },
  {
    id: "cedar",
    label: "Cedar Ridge",
    km: "18 km",
    climb: "860 m",
    note: "A steady climb through old cedar to a bare ridge with views on both sides.",
    scene: {
      sky: ["#b7cfd4", "#e9efe6"] as [string, string],
      far: "#6f8f86",
      near: "#2c463c",
      sun: "#f4f1e6",
      sunAt: [30, 18] as [number, number],
      farShape:
        "0% 56%, 12% 40%, 24% 50%, 40% 28%, 56% 46%, 70% 34%, 86% 48%, 100% 38%, 100% 100%, 0% 100%",
      nearShape:
        "0% 78%, 10% 66%, 18% 74%, 30% 58%, 44% 76%, 60% 62%, 74% 78%, 88% 64%, 100% 74%, 100% 100%, 0% 100%",
    },
  },
  {
    id: "orrin",
    label: "Lake Orrin",
    km: "9 km",
    climb: "120 m",
    note: "Around the water and back through the boathouse meadow. Good with children.",
    scene: {
      sky: ["#c4d3ea", "#eef1f6"] as [string, string],
      far: "#7c8fb1",
      near: "#8eb2c9",
      sun: "#ffffff",
      sunAt: [70, 22] as [number, number],
      farShape: "0% 60%, 20% 44%, 36% 54%, 50% 42%, 66% 56%, 84% 46%, 100% 56%, 100% 100%, 0% 100%",
      nearShape: "0% 66%, 100% 66%, 100% 100%, 0% 100%",
    },
  },
  {
    id: "basalt",
    label: "Basalt Coast",
    km: "14 km",
    climb: "310 m",
    note: "Cliff path above dark columns of rock. Windy; the last stretch closes in storms.",
    scene: {
      sky: ["#95a3b1", "#d7dce1"] as [string, string],
      far: "#4a5560",
      near: "#5b7d92",
      sun: "#e7eaee",
      sunAt: [16, 26] as [number, number],
      farShape: "0% 40%, 22% 42%, 30% 52%, 46% 54%, 52% 62%, 100% 64%, 100% 100%, 0% 100%",
      nearShape: "0% 72%, 100% 68%, 100% 100%, 0% 100%",
    },
  },
  {
    id: "ember",
    label: "Ember Canyon",
    km: "21 km",
    climb: "640 m",
    note: "Down into red rock and out the far side. Carry three litres of water.",
    scene: {
      sky: ["#eda673", "#f7dab4"] as [string, string],
      far: "#b4553a",
      near: "#76301f",
      sun: "#fbe7c8",
      sunAt: [44, 14] as [number, number],
      farShape: "0% 36%, 26% 36%, 30% 60%, 70% 60%, 74% 34%, 100% 34%, 100% 100%, 0% 100%",
      nearShape: "0% 62%, 20% 62%, 34% 84%, 66% 84%, 80% 62%, 100% 62%, 100% 100%, 0% 100%",
    },
  },
];

export function PanelsDemo() {
  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 className="font-heading text-xl font-bold">Five walks this weekend</h2>
        <p className="text-sm text-muted-foreground">Hover, tap, or use ← →</p>
      </div>
      <PanelStrip
        className="mt-4 h-72 sm:h-96"
        initial={1}
        panels={TRAILS.map((t) => ({
          id: t.id,
          label: t.label,
          art: <Scene {...t.scene} />,
          caption: (
            <div className="grid gap-1">
              <p className="font-heading text-lg font-bold sm:text-2xl">{t.label}</p>
              <p className="text-xs text-white/85 sm:text-sm">
                {t.km} · {t.climb} climb
              </p>
              <p className="hidden max-w-sm text-sm text-white/85 sm:block">{t.note}</p>
            </div>
          ),
        }))}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ Steps */

const STEPS = [
  {
    id: "bank",
    title: "Connect your bank",
    meta: "2 min",
    text: "Link the account your clients pay into. We only read transactions; we can never move money.",
    action: "Account connected",
  },
  {
    id: "import",
    title: "Import last year's invoices",
    meta: "1 min",
    text: "Drop in a spreadsheet or pick the folder. 214 invoices found in Invoices 2025.",
    action: "Import 214 invoices",
  },
  {
    id: "accountant",
    title: "Invite your accountant",
    meta: "Optional",
    text: "They get read-only access to your books and can leave notes on any transaction.",
    action: "Send invite",
  },
  {
    id: "tax",
    title: "Set tax reminders",
    meta: "30 sec",
    text: "We'll remind you two weeks before each quarterly payment, with the amount already worked out.",
    action: "Turn on reminders",
  },
];

export function StepsDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="mx-auto w-full max-w-xl rounded-2xl border bg-card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-heading text-xl font-bold">Set up your books</h2>
          <p className="text-sm text-muted-foreground">Four steps, about five minutes</p>
        </div>
        <Button size="sm" variant="outline" onClick={() => setRun((r) => r + 1)}>
          Start over
        </Button>
      </div>
      <StepRail
        key={run}
        steps={STEPS.map((s, i) => ({
          id: s.id,
          title: s.title,
          meta: s.meta,
          body: (next) => (
            <div className="grid justify-items-start gap-3">
              <p>{s.text}</p>
              <Button size="sm" onClick={next}>
                {i === STEPS.length - 1 ? `${s.action} and finish` : s.action}
              </Button>
            </div>
          ),
        }))}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ Nested */

function Toggle({ label, hint, on }: { label: string; hint?: string; on?: boolean }) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the Switch inside renders the control.
    <label className="flex min-w-0 items-center justify-between gap-4 py-2">
      <span className="grid min-w-0">
        <span className="text-sm text-foreground">{label}</span>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </span>
      <Switch defaultChecked={on} />
    </label>
  );
}

function SubSection({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <SmoothDisclosure
      title={title}
      open={open}
      onToggle={() => setOpen((o) => !o)}
      icon="chevron"
      className="rounded-xl border bg-background"
      triggerClassName="rounded-xl px-3 py-2.5 text-sm font-medium"
      panelClassName="border-t px-3 py-2"
    >
      {children}
    </SmoothDisclosure>
  );
}

export function NestedDemo() {
  const rid = useId();
  const group = useDisclosureGroup("multiple", ["notify"]);
  const groups = [
    {
      id: "notify",
      icon: <Bell />,
      title: "Notifications",
      note: "Email, push and quiet hours",
      subs: [
        {
          title: "Email",
          body: (
            <>
              <Toggle label="Weekly summary" hint="Mondays at 8am" on />
              <Toggle label="When someone mentions you" on />
              <Toggle label="When an invoice is paid" />
            </>
          ),
        },
        {
          title: "Mobile push",
          body: (
            <>
              <Toggle label="Direct messages" on />
              <Toggle label="Comments on your files" />
            </>
          ),
        },
        {
          title: "Quiet hours",
          body: (
            <div className="flex flex-wrap items-center gap-2 py-2 text-sm">
              <span className="text-muted-foreground">From</span>
              <Input type="time" defaultValue="22:00" aria-label="Quiet from" className="w-28" />
              <span className="text-muted-foreground">to</span>
              <Input type="time" defaultValue="07:30" aria-label="Quiet until" className="w-28" />
            </div>
          ),
        },
      ],
    },
    {
      id: "privacy",
      icon: <Lock />,
      title: "Privacy",
      note: "Who can see you, your data",
      subs: [
        {
          title: "Profile visibility",
          body: (
            <fieldset className="grid gap-1 py-2 text-sm">
              <legend className="sr-only">Who can see your profile</legend>
              {["Everyone in the workspace", "Only my team", "Only me"].map((o, i) => (
                <label key={o} className="flex items-center gap-2 py-1">
                  <input
                    type="radio"
                    name={`${rid}-visibility`}
                    defaultChecked={i === 1}
                    className="accent-primary"
                  />
                  {o}
                </label>
              ))}
            </fieldset>
          ),
        },
        {
          title: "Export your data",
          body: (
            <div className="grid justify-items-start gap-2 py-2 text-sm text-muted-foreground">
              <p>A zip of your files, comments and history. It usually takes about ten minutes.</p>
              <Button size="sm" variant="outline">
                Request export
              </Button>
            </div>
          ),
        },
      ],
    },
    {
      id: "billing",
      icon: <ReceiptText />,
      title: "Billing",
      note: "Plan, invoices",
      subs: [
        {
          title: "Plan",
          body: (
            <p className="py-2 text-sm text-muted-foreground">
              Team plan, 8 seats, billed yearly. Renews on 3 March.
            </p>
          ),
        },
        {
          title: "Invoices",
          body: (
            <ul className="grid py-1 text-sm">
              {[
                ["INV-0312", "3 Mar 2026", "£768.00"],
                ["INV-0207", "3 Mar 2025", "£672.00"],
                ["INV-0141", "3 Mar 2024", "£576.00"],
              ].map(([n, d, a]) => (
                <li key={n} className="flex justify-between gap-3 py-1.5">
                  <span className="truncate">
                    {n} <span className="text-muted-foreground">· {d}</span>
                  </span>
                  <span className="tabular-nums">{a}</span>
                </li>
              ))}
            </ul>
          ),
        },
      ],
    },
  ];
  return (
    <div className="mx-auto w-full max-w-xl">
      <h2 className="font-heading text-xl font-bold">Settings</h2>
      <div className="mt-4 grid gap-2" data-accordion="">
        {groups.map((g) => (
          <SmoothDisclosure
            key={g.id}
            title={
              <span className="grid">
                <span className="font-medium">{g.title}</span>
                <span className="text-sm text-muted-foreground">{g.note}</span>
              </span>
            }
            leading={
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4">
                {g.icon}
              </span>
            }
            open={group.isOpen(g.id)}
            onToggle={() => group.toggle(g.id)}
            icon="chevron"
            className="rounded-2xl border bg-card"
            triggerClassName="rounded-2xl p-3 sm:p-4"
          >
            <div className="grid gap-2 px-3 pb-3 sm:px-4 sm:pb-4" data-accordion="">
              {g.subs.map((s) => (
                <SubSection key={s.title} title={s.title}>
                  {s.body}
                </SubSection>
              ))}
            </div>
          </SmoothDisclosure>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Lines */

const TAG: Record<string, string> = {
  New: "bg-[oklch(0.93_0.06_150)] text-[oklch(0.38_0.1_150)] dark:bg-[oklch(0.32_0.06_150)] dark:text-[oklch(0.9_0.08_150)]",
  Fixed:
    "bg-[oklch(0.93_0.05_250)] text-[oklch(0.4_0.12_250)] dark:bg-[oklch(0.32_0.06_250)] dark:text-[oklch(0.9_0.06_250)]",
  Changed:
    "bg-[oklch(0.94_0.06_80)] text-[oklch(0.42_0.09_70)] dark:bg-[oklch(0.34_0.06_80)] dark:text-[oklch(0.92_0.07_85)]",
};

const RELEASES = [
  {
    v: "4.2",
    date: "18 December",
    lines: [
      ["New", "Recurring invoices can now skip a month without being cancelled."],
      ["New", "Export any report as a spreadsheet, with your filters kept."],
      ["Changed", "The dashboard opens on this month instead of the last 30 days."],
      ["Fixed", "Totals no longer round twice when a discount and tax both apply."],
    ],
  },
  {
    v: "4.1",
    date: "27 November",
    lines: [
      ["New", "Clients can pay part of an invoice and see what's left."],
      ["Fixed", "Reminder emails were sent in the sender's time zone, not the client's."],
      ["Fixed", "The search box kept old results after clearing a filter."],
    ],
  },
  {
    v: "4.0",
    date: "4 November",
    lines: [
      ["New", "A new invoice editor that saves as you type."],
      ["Changed", "Expenses and receipts now live in one list."],
      ["New", "Dark mode follows your system setting."],
    ],
  },
];

export function LinesDemo() {
  const group = useDisclosureGroup("single", ["4.2"]);
  return (
    <div className="mx-auto w-full max-w-2xl">
      <h2 className="font-heading text-xl font-bold">What's new</h2>
      <div className="mt-4 grid gap-2" data-accordion="">
        {RELEASES.map((r) => {
          const open = group.isOpen(r.v);
          return (
            <SmoothDisclosure
              key={r.v}
              title={
                <span className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-semibold">Version {r.v}</span>
                  <span className="text-sm text-muted-foreground">{r.date}</span>
                </span>
              }
              open={open}
              onToggle={() => group.toggle(r.v)}
              icon="chevron"
              className="rounded-2xl border bg-card"
              triggerClassName="rounded-2xl px-4 py-3.5"
            >
              <OpenReveal open={open} className="px-4 pb-4">
                <ul className="grid gap-2.5">
                  {r.lines.map(([tag, text], i) => (
                    <li key={text} data-line="" style={revealAt(i)} className="flex gap-3 text-sm">
                      <span
                        className={`mt-px h-fit w-16 shrink-0 rounded-full px-2 py-0.5 text-center text-xs font-medium ${TAG[tag]}`}
                      >
                        {tag}
                      </span>
                      <span className="min-w-0 text-muted-foreground">{text}</span>
                    </li>
                  ))}
                </ul>
              </OpenReveal>
            </SmoothDisclosure>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ TOC */

const CHAPTERS = [
  {
    id: "welcome",
    title: "Welcome to the studio",
    meta: "3 min",
    body: "Who we are, what we make, and how this handbook is organised. Read this one first; the rest you can dip into.",
  },
  {
    id: "hours",
    title: "Working hours",
    meta: "4 min",
    body: "Core hours are 10 to 4. Outside them, work when it suits you and tell your team when you'll be away.",
  },
  {
    id: "tools",
    title: "Tools we use",
    meta: "6 min",
    body: "One chat, one place for files, one tracker. If you want to add a tool, write a short note on why.",
  },
  {
    id: "pay",
    title: "Pay and expenses",
    meta: "5 min",
    body: "Salaries land on the 25th. Expenses under £50 need only a photo of the receipt; above that, ask first.",
  },
  {
    id: "leave",
    title: "Holidays and leave",
    meta: "5 min",
    body: "Thirty days plus public holidays. Book them in the shared calendar at least two weeks ahead.",
  },
  {
    id: "reviews",
    title: "Feedback and reviews",
    meta: "7 min",
    body: "Short check-ins every month, a longer conversation twice a year. Nothing in a review should be a surprise.",
  },
  {
    id: "learning",
    title: "Learning budget",
    meta: "3 min",
    body: "£1,200 a year for books, courses or conferences. Share one thing you learned with the team afterwards.",
  },
  {
    id: "security",
    title: "Laptops and security",
    meta: "6 min",
    body: "Disk encryption on, updates within a week, and a password manager for everything. IT can help set it up.",
  },
  {
    id: "leaving",
    title: "If you leave",
    meta: "2 min",
    body: "Give a month's notice. We'll plan the handover together and you keep your learning budget books.",
  },
];

export function TocDemo() {
  const [active, setActive] = useState("hours");
  const chapter = CHAPTERS.find((c) => c.id === active) ?? CHAPTERS[0];
  const index = CHAPTERS.indexOf(chapter);
  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6 rounded-2xl border bg-card p-5 sm:grid-cols-[17rem_minmax(0,1fr)] sm:p-6">
      <div className="min-w-0">
        <p className="label mb-3 text-muted-foreground">Team handbook</p>
        <TocMarker entries={CHAPTERS} shown={4} active={active} onSelect={setActive} />
      </div>
      <OpenReveal
        key={active}
        open
        className="min-w-0 border-t pt-5 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6"
      >
        <p data-line="" style={revealAt(0)} className="text-sm text-muted-foreground">
          Chapter {index + 1} · {chapter.meta} read
        </p>
        <h2 data-line="" style={revealAt(1)} className="mt-1 font-heading text-2xl font-bold">
          {chapter.title}
        </h2>
        <p data-line="" style={revealAt(2)} className="mt-3 leading-relaxed text-muted-foreground">
          {chapter.body}
        </p>
      </OpenReveal>
    </div>
  );
}

/* ------------------------------------------------------------------ Compare */

const PLANS = [
  { name: "Solo", price: "£0" },
  { name: "Team", price: "£12" },
  { name: "Studio", price: "£29" },
];

type Cell = boolean | string;
const FEATURES: { id: string; title: string; rows: [string, Cell, Cell, Cell][] }[] = [
  {
    id: "projects",
    title: "Projects",
    rows: [
      ["Active projects", "3", "Unlimited", "Unlimited"],
      ["File storage", "2 GB", "100 GB", "1 TB"],
      ["Version history", "7 days", "90 days", "Forever"],
      ["Templates", true, true, true],
      ["Custom fields", false, true, true],
    ],
  },
  {
    id: "collab",
    title: "Working together",
    rows: [
      ["Guests", false, "5", "Unlimited"],
      ["Comments and mentions", true, true, true],
      ["Shared views", false, true, true],
      ["Client portal", false, false, true],
    ],
  },
  {
    id: "admin",
    title: "Security and admin",
    rows: [
      ["Two-step sign-in", true, true, true],
      ["Single sign-on", false, false, true],
      ["Audit log", false, "30 days", "1 year"],
      ["Data residency", false, false, true],
    ],
  },
];

function CellMark({ v, i }: { v: Cell; i: number }) {
  if (v === true)
    return (
      <span
        data-pop=""
        style={revealAt(i)}
        className="inline-grid size-5 place-items-center rounded-full bg-primary text-primary-foreground"
      >
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          className="size-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3.5 8.5l3 3 6-7" />
        </svg>
        <span className="sr-only">Included</span>
      </span>
    );
  if (v === false)
    return (
      <span className="text-muted-foreground/60">
        <span aria-hidden>–</span>
        <span className="sr-only">Not included</span>
      </span>
    );
  return <span className="text-xs sm:text-sm">{v}</span>;
}

export function CompareDemo() {
  const group = useDisclosureGroup("multiple", ["projects"]);
  const cols =
    "grid grid-cols-[minmax(0,1fr)_repeat(3,3.75rem)] sm:grid-cols-[minmax(0,1fr)_repeat(3,7rem)] items-center gap-x-1";
  return (
    <div className="mx-auto w-full max-w-3xl overflow-hidden rounded-2xl border bg-card">
      <div className={`${cols} border-b px-3 py-4 sm:px-5`}>
        <p className="font-heading text-lg font-bold">Compare plans</p>
        {PLANS.map((p) => (
          <div key={p.name} className="text-center">
            <p className="text-sm font-semibold">{p.name}</p>
            <p className="text-xs text-muted-foreground">{p.price}/mo</p>
          </div>
        ))}
      </div>
      <div data-accordion="">
        {FEATURES.map((f) => {
          const open = group.isOpen(f.id);
          return (
            <SmoothDisclosure
              key={f.id}
              title={
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-medium">{f.title}</span>
                  <span className="text-xs text-muted-foreground">{f.rows.length} features</span>
                </span>
              }
              open={open}
              onToggle={() => group.toggle(f.id)}
              icon="chevron"
              className="border-b last:border-b-0"
              triggerClassName="bg-muted/50 px-3 py-3 sm:px-5"
            >
              <OpenReveal open={open}>
                <table className="block w-full text-sm">
                  <caption className="sr-only">{f.title}</caption>
                  <thead className="sr-only">
                    <tr>
                      <th scope="col">Feature</th>
                      {PLANS.map((p) => (
                        <th key={p.name} scope="col">
                          {p.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="block">
                    {f.rows.map(([name, ...cells], r) => (
                      <tr
                        key={name}
                        data-line=""
                        style={revealAt(r)}
                        className={`${cols} border-t px-3 py-2.5 first:border-t-0 sm:px-5`}
                      >
                        <th
                          scope="row"
                          className="min-w-0 text-left font-normal text-muted-foreground"
                        >
                          {name}
                        </th>
                        {cells.map((c, ci) => (
                          <td key={PLANS[ci].name} className="text-center">
                            <CellMark v={c} i={r * 2 + ci} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </OpenReveal>
            </SmoothDisclosure>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Deck */

const NOTES = [
  {
    id: "1",
    who: "Mara Lindqvist",
    tone: 20,
    text: "Approved the cover for the spring catalogue. Two small notes on the back page.",
    when: "2m",
  },
  {
    id: "2",
    who: "Tomás Reyes",
    tone: 160,
    text: "Uploaded 48 photos to Shoot · Harbour market.",
    when: "18m",
  },
  {
    id: "3",
    who: "Invoices",
    tone: 250,
    text: "INV-0318 for £2,400 was paid by Northgate Builders.",
    when: "1h",
  },
  {
    id: "4",
    who: "Ade Okafor",
    tone: 60,
    text: "Can we move Thursday's review to 3pm? The printer can't do the morning.",
    when: "3h",
  },
  {
    id: "5",
    who: "Calendar",
    tone: 300,
    text: "Studio closed on 26 December. Out-of-office replies are on.",
    when: "5h",
  },
];

export function DeckDemo() {
  return (
    <div className="mx-auto w-full max-w-md">
      <DeckFan
        title="Notifications"
        cards={NOTES.map((n) => ({
          id: n.id,
          content: (
            <div className="flex gap-3 p-3 sm:p-4">
              <span
                aria-hidden
                className="grid size-9 shrink-0 place-items-center rounded-full text-xs font-semibold text-white"
                style={{ background: `oklch(0.55 0.11 ${n.tone})` } as CSSProperties}
              >
                {n.who
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-medium">{n.who}</p>
                  <span className="shrink-0 text-xs text-muted-foreground">{n.when}</span>
                </div>
                <p className="mt-0.5 text-sm text-muted-foreground">{n.text}</p>
              </div>
            </div>
          ),
        }))}
      />
      <p className="mt-4 text-sm text-muted-foreground">Press the stack to deal out all five.</p>
    </div>
  );
}
