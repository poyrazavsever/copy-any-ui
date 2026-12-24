import { ArrowDown } from "lucide-react";
import { Geist } from "next/font/google";
import { Columns, type Group, type Plan } from "./columns";
import s from "./pricing-columns.module.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-columns" });

const plans: Plan[] = [
  {
    name: "Basic",
    price: 0,
    unit: "Free, no card",
    about: "For one person who likes to walk into a call prepared.",
    cta: "Start free",
    from: 1,
    upTo: 25,
    before: "To begin with",
    list: [
      "1 user",
      "25 companies a month",
      "One-page briefs",
      "Contact lookup",
      "Gmail and Outlook",
    ],
  },
  {
    name: "Pro",
    price: 49,
    unit: "per user, per month",
    about: "For reps who open a few new accounts every day.",
    cta: "Try Pro",
    from: 26,
    upTo: 300,
    before: "All of Basic, and",
    list: [
      "1 to 20 users",
      "300 companies a month",
      "News and hiring alerts",
      "Lookalike companies",
    ],
  },
  {
    name: "Team",
    price: 99,
    unit: "per user, per month",
    about: "For sales teams that share accounts, notes and a CRM.",
    cta: "Try Team",
    from: 301,
    upTo: 1000,
    before: "All of Pro, and",
    list: [
      "3 users or more",
      "1,000 companies a month",
      "Two-way CRM sync",
      "Shared account notes",
      "Replies within four hours",
    ],
  },
  {
    name: "Scale",
    price: 149,
    unit: "per user, per month",
    about: "For larger companies with access rules and an audit to pass.",
    cta: "Talk to us",
    from: 1001,
    upTo: 2000,
    before: "All of Team, and",
    list: [
      "10 users or more",
      "2,000 companies a month",
      "Roles and permissions",
      "Single sign-on",
    ],
  },
];

const groups: Group[] = [
  {
    name: "Usage",
    rows: [
      ["Price per user, per month", "$0", "$49", "$99", "$149"],
      ["Users", "1", "1 to 20", "3 or more", "10 or more"],
      ["Companies per user, per month", "25", "300", "1,000", "2,000"],
      ["Saved briefs", "50", "No limit", "No limit", "No limit"],
    ],
  },
  {
    name: "Research",
    rows: [
      ["One-page company brief", true, true, true, true],
      ["Contact lookup", true, true, true, true],
      ["News and hiring alerts", false, true, true, true],
      ["Lookalike companies", false, true, true, true],
      ["Annual report summaries", false, true, true, true],
    ],
  },
  {
    name: "Working together",
    rows: [
      ["Shared account notes", false, false, true, true],
      ["Territories", false, false, true, true],
      ["Research history per rep", false, false, true, true],
    ],
  },
  {
    name: "Connections",
    rows: [
      ["Gmail and Outlook", true, true, true, true],
      ["Browser extension", true, true, true, true],
      ["Two-way CRM sync", false, false, true, true],
      ["API", false, false, false, true],
    ],
  },
  {
    name: "Security and support",
    rows: [
      ["Two-step sign-in", true, true, true, true],
      ["Roles and permissions", false, false, false, true],
      ["Single sign-on", false, false, false, true],
      ["Reply time", "2 days", "1 day", "4 hours", "1 hour"],
    ],
  },
];

const questions = [
  [
    "What counts as a company?",
    "The first time a user opens a brief in a month. Coming back to it, sharing it or exporting it is free.",
  ],
  [
    "What if we run out?",
    "Briefs you already opened keep working. New ones wait until the 1st, or you move up a plan the same day.",
  ],
  [
    "Can we mix plans?",
    "One plan per workspace. Most teams pick by their busiest rep, since companies are counted per user.",
  ],
  [
    "How do we leave?",
    "Cancel in settings and you keep access until the month ends. Your notes export as a plain spreadsheet.",
  ],
];

export default function PricingColumnsPage() {
  return (
    <div className={`${s.root} ${sans.variable}`}>
      <header className={s.nav}>
        <a href="#top" className={s.brand}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 2h3.4v16H3zM8.2 10 14 2h3.9L12 10l5.9 8H14z" fill="currentColor" />
          </svg>
          Kestle
        </a>
        <nav aria-label="Main">
          <a href="#product">Product</a>
          <a href="#top" aria-current="page">
            Pricing
          </a>
          <a href="#sign-in">Sign in</a>
        </nav>
      </header>

      <main id="top">
        <div className={s.intro}>
          <h1>Choose your plan</h1>
          <a href="#compare" className={s.jump}>
            Compare every feature
            <ArrowDown aria-hidden="true" />
          </a>
        </div>

        <Columns plans={plans} groups={groups} />

        <section className={s.questions} aria-labelledby="questions-title">
          <h2 id="questions-title">Before you ask</h2>
          <dl>
            {questions.map(([q, a]) => (
              <div key={q}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={s.close} aria-labelledby="close-title">
          <h2 id="close-title">Look up one company before your next call.</h2>
          <a href="#basic" className={s.closeCta}>
            Start with Basic
          </a>
        </section>
      </main>

      <footer className={s.foot}>
        <span>Kestle, Rotterdam</span>
        <a href="#terms">Terms</a>
        <a href="#privacy">Privacy</a>
      </footer>
    </div>
  );
}
