import {
  ArrowRight,
  BarChart3,
  Bell,
  CheckCircle2,
  Folder,
  Hexagon,
  LayoutGrid,
  ListChecks,
  Search,
  Settings,
  Triangle,
  Users,
  Waves,
  Zap,
} from "lucide-react";
import { Archivo, Caveat, Inter } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./giant-saas.module.css";

const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display" });
const body = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
});
const hand = Caveat({ subsets: ["latin"], weight: ["600"], variable: "--font-hand" });

export const metadata = blockMetadata("heroes", "giant-saas");

const links = ["Product", "Solutions", "Resources", "Pricing"];
const tabs = ["Plan", "Track", "Automate", "Grow"];
/** Letters double as React keys, so keep them unique. */
const word = ["S", "Y", "N", "C"];
const lines = ["One workspace", "for teams that", "ship together"];

const stats = [
  { label: "Open projects", value: "31", delta: "+9%" },
  { label: "Active members", value: "8.6K", delta: "+14%" },
  { label: "On-time rate", value: "94%", delta: "+3%" },
];
const activity = [
  { who: "MR", text: "Maya closed the Q3 roadmap", when: "3 min ago" },
  { who: "JO", text: "Jonas shared a new brief", when: "11 min ago" },
  { who: "LA", text: "Lena commented on Billing", when: "26 min ago" },
  { who: "YO", text: "You opened a new sprint", when: "40 min ago" },
];
const side = [
  { icon: LayoutGrid, label: "Overview" },
  { icon: Folder, label: "Projects" },
  { icon: ListChecks, label: "Tasks" },
  { icon: BarChart3, label: "Reports" },
  { icon: Users, label: "People" },
  { icon: Settings, label: "Settings" },
];
const clients = [
  { icon: Hexagon, name: "hexabit" },
  { icon: Waves, name: "Tidewell" },
  { icon: Triangle, name: "Northpeak" },
  { icon: Zap, name: "voltline" },
  { icon: LayoutGrid, name: "Quadra" },
  { icon: CheckCircle2, name: "Okayo" },
];

const delay = (i: number) => ({ "--i": i }) as CSSProperties;

function Logo() {
  return (
    <svg className={s.logoMark} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="9" cy="12" r="7" fill="currentColor" />
      <circle cx="15" cy="12" r="7" fill="none" stroke="currentColor" strokeWidth="2.4" />
    </svg>
  );
}

function Dashboard() {
  return (
    <div className={s.screen}>
      <aside className={s.side}>
        <span className={s.sideBrand}>
          <Logo />
          Syncro
        </span>
        <ul>
          {side.map(({ icon: Icon, label }, i) => (
            <li key={label} className={i === 0 ? s.sideActive : undefined}>
              <Icon aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </aside>
      <div className={s.main}>
        <div className={s.topbar}>
          <span className={s.searchBox}>
            <Search aria-hidden="true" />
            Search anything…
          </span>
          <Bell className={s.bell} aria-hidden="true" />
          <span className={s.me}>DK</span>
        </div>
        <p className={s.greet}>Good morning, Dara</p>
        <p className={s.greetSub}>Here is where your projects stand today.</p>
        <div className={s.stats}>
          {stats.map((st) => (
            <div key={st.label} className={s.stat}>
              <span className={s.statLabel}>{st.label}</span>
              <span className={s.statValue}>{st.value}</span>
              <span className={s.statDelta}>{st.delta}</span>
            </div>
          ))}
        </div>
        <div className={s.panels}>
          <div className={s.panel}>
            <span className={s.panelTitle}>Delivery trend</span>
            <svg
              className={s.chart}
              viewBox="0 0 200 90"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                className={s.chartFill}
                d="M0 78 C20 74 30 70 45 72 S70 58 88 62 S112 46 128 50 S152 30 168 30 S190 14 200 10 V90 H0Z"
              />
              <path
                className={s.chartLine}
                d="M0 78 C20 74 30 70 45 72 S70 58 88 62 S112 46 128 50 S152 30 168 30 S190 14 200 10"
              />
            </svg>
            <span className={s.chartTag}>+28%</span>
            <div className={s.months}>
              <span>Jan</span>
              <span>Feb</span>
              <span>Mar</span>
              <span>Apr</span>
              <span>May</span>
              <span>Jun</span>
            </div>
          </div>
          <div className={s.panel}>
            <span className={s.panelTitle}>Recent activity</span>
            <ul className={s.feed}>
              {activity.map((a) => (
                <li key={a.who}>
                  <span className={s.avatar}>{a.who}</span>
                  <span>
                    <span className={s.feedText}>{a.text}</span>
                    <span className={s.feedWhen}>{a.when}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GiantSaasHero() {
  return (
    <section
      className={`${s.hero} ${display.variable} ${body.variable} ${hand.variable}`}
      aria-labelledby="giant-saas-title"
    >
      <div className={s.frame}>
        <header className={s.nav}>
          <a href="#top" className={s.brand} aria-label="Syncro, home">
            <Logo />
            Syncro
          </a>
          <nav aria-label="Main">
            <ul className={s.links}>
              {links.map((l) => (
                <li key={l}>
                  <a href={`#${l.toLowerCase()}`}>{l}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className={s.actions}>
            <button type="button" className={s.iconBtn} aria-label="Search">
              <Search aria-hidden="true" />
            </button>
            <a href="#login" className={s.ghost}>
              Log in
            </a>
            <a href="#signup" className={s.dark}>
              Get started
              <ArrowRight aria-hidden="true" />
            </a>
          </div>
        </header>

        <div className={s.top}>
          <h1 id="giant-saas-title" className={s.title}>
            {lines.map((l, i) => (
              <span key={l} className={s.line} style={delay(i)}>
                <span>{l}</span>
              </span>
            ))}
          </h1>
          <div className={s.aside}>
            <p className={s.lead}>
              Plan the work, keep everyone in the loop and move faster from one calm, connected
              place.
            </p>
            <a href="#signup" className={s.cta}>
              Try it free
              <ArrowRight aria-hidden="true" />
            </a>
            <ul className={s.checks}>
              <li>
                <CheckCircle2 aria-hidden="true" />
                No card needed
              </li>
              <li>
                <CheckCircle2 aria-hidden="true" />
                14 days free
              </li>
            </ul>
          </div>
        </div>

        <div className={s.stage}>
          <ul className={s.tabs} aria-label="What Syncro does">
            {tabs.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>

          <p className={s.word} aria-hidden="true">
            {word.map((ch, i) => (
              <span key={ch} className={s.letter} style={delay(i)}>
                {ch}
              </span>
            ))}
          </p>

          <div className={s.device}>
            <div className={s.tablet}>
              <Dashboard />
            </div>
            <span className={s.shadow} aria-hidden="true" />
          </div>

          <p className={s.hand} aria-hidden="true">
            <span>Less chasing,</span>
            <span>more doing</span>
            <svg className={s.handArrow} viewBox="0 0 80 60" fill="none" aria-hidden="true">
              <path d="M6 6 C28 4 54 14 68 44" />
              <path d="M75 33 L68 46 L55 38" />
            </svg>
          </p>
        </div>

        <ul className={s.clients} aria-label="Teams using Syncro">
          {clients.map(({ icon: Icon, name }) => (
            <li key={name}>
              <Icon aria-hidden="true" />
              {name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
