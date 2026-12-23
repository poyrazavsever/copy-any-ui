import {
  ArrowRight,
  Bell,
  Crown,
  Eye,
  EyeOff,
  Plus,
  ReceiptText,
  SlidersHorizontal,
} from "lucide-react";
import { Inter, Inter_Tight } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./hero.module.css";

const display = Inter_Tight({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--la-display",
});
const body = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--la-body" });

export const metadata = blockMetadata("heroes", "landscape-app");

const theme = {
  "--font-display": "var(--la-display), ui-sans-serif, system-ui, sans-serif",
  "--font-body": "var(--la-body), ui-sans-serif, system-ui, sans-serif",
  "--hero-bg": "#14352c",
  "--hero-fg": "#ffffff",
  "--hero-muted": "rgba(255, 255, 255, 0.9)",
  "--hero-accent": "#c9f27e",
  "--hero-accent-fg": "#163a2b",
  "--hero-accent-deep": "#1d4a3a",
  "--hero-shade": "rgba(8, 26, 14, 0.62)",
  "--hero-fade": "#eef1f3",
  "--hero-glass": "rgba(255, 255, 255, 0.12)",
  "--hero-glass-line": "rgba(255, 255, 255, 0.55)",
  "--hero-surface": "#ffffff",
  "--hero-surface-fg": "#121713",
  "--hero-surface-muted": "#6c726d",
  "--hero-line": "rgba(18, 23, 19, 0.09)",
  "--hero-ink": "#151815",
  "--hero-screen": "#e3f3e2",
  "--hero-chip-a": "#1d57d8",
  "--hero-chip-b": "#30e0bd",
  "--hero-pay-from": "#2c6a55",
  "--hero-red": "#eb3b2f",
  "--hero-amber": "#f7a51c",
  "--hero-flag-blue": "#2b3f9e",
} as CSSProperties;

function Mark() {
  return (
    <svg viewBox="0 0 40 40" className={s.mark} aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill="var(--hero-accent)" />
      <circle cx="20" cy="12.5" r="4.6" fill="var(--hero-accent-deep)" />
      <circle cx="20" cy="27.5" r="4.6" fill="var(--hero-accent-deep)" />
      <circle cx="12.5" cy="20" r="4.6" fill="var(--hero-accent-deep)" />
      <circle cx="27.5" cy="20" r="4.6" fill="var(--hero-accent-deep)" />
      <circle cx="20" cy="20" r="2.2" fill="var(--hero-accent)" />
    </svg>
  );
}

function CtaLabel({ children }: { children: string }) {
  return (
    <>
      <span>{children}</span>
      <span className={s.ctaDot} aria-hidden="true">
        <ArrowRight strokeWidth={2.2} />
      </span>
    </>
  );
}

function Phone() {
  return (
    <div className={s.phone} aria-hidden="true">
      <div className={s.screen}>
        <div className={s.status}>
          <span>9:41</span>
          <span className={s.island} />
          <span className={s.bars}>
            <i />
            <i />
            <i />
          </span>
        </div>
        <div className={s.appTop}>
          <span className={s.round}>
            <SlidersHorizontal />
          </span>
          <span className={s.round}>
            <Bell />
          </span>
        </div>
        <div className={s.tabs}>
          <span className={s.tabOn}>Accounts</span>
          <span className={s.tabOff}>Savings goals</span>
        </div>
        <div className={s.balance}>
          <span className={s.balanceTag}>Account balance</span>
          <div className={s.balanceRow}>
            <strong>$9,412.60</strong>
            <EyeOff />
          </div>
          <div className={s.balanceActions}>
            <span>Details</span>
            <span>
              Add account <Plus />
            </span>
          </div>
        </div>
        <div className={s.sync}>
          <span className={s.syncLogo}>M</span>
          <span className={s.syncText}>
            <b>Track every card</b>
            <small>Sync your wallet</small>
          </span>
          <span className={s.syncBtn}>Connect</span>
        </div>
        <div className={s.dots}>
          <i />
          <i />
          <i />
        </div>
        <div className={s.premium}>
          <Crown />
          <b>Go further with Plus</b>
          <small>Smarter budgets, automatic reports, and nudges before you overspend.</small>
          <span className={s.premiumBtn}>Try Plus free</span>
        </div>
      </div>
    </div>
  );
}

export default function LandscapeAppHero() {
  return (
    <div className={`${display.variable} ${body.variable}`}>
      <section className={s.hero} style={theme}>
        {/* Photo: green rolling hills by Qingbao Meng on Unsplash */}
        {/* biome-ignore lint/performance/noImgElement: a plain image, so the block needs no image config */}
        <img
          className={s.photo}
          src="https://images.unsplash.com/photo-1501854140801-50d01698950b?w=2000&q=80"
          alt="Rolling green hills under soft light"
        />
        <div className={s.shade} aria-hidden="true" />

        <header className={s.nav}>
          <a href="#top" className={s.brand}>
            <Mark />
            <span>Pastura</span>
          </a>
          <nav aria-label="Main" className={s.links}>
            <a href="#top" aria-current="page" className={s.linkOn}>
              Home
            </a>
            <a href="#product">Product</a>
            <a href="#integrations">Integrations</a>
            <a href="#resources">Resources</a>
            <a href="#pricing">Pricing</a>
          </nav>
          <a href="#demo" className={s.navCta}>
            <CtaLabel>Book a demo</CtaLabel>
          </a>
        </header>

        <div className={s.copy}>
          <h1 className={s.title}>
            <span className={s.line}>Turn Messy Spending into</span>
            <span className={s.line}>Calm, Confident Decisions</span>
          </h1>
          <p className={s.lede}>
            Bring every account, card and invoice into one live view, and let reports build
            themselves. Teams save up to 12 hours a month and catch waste before it grows.
          </p>
          <a href="#demo" className={s.cta}>
            <CtaLabel>Book a demo</CtaLabel>
          </a>
        </div>

        <div className={s.stage}>
          <Phone />

          <div className={`${s.card} ${s.account}`} aria-hidden="true">
            <div className={s.accountTop}>
              <span className={s.cardThumb}>
                <em>NOVA</em>
              </span>
              <span>
                <b>Nova Gold Everyday</b>
                <small>**** 4417</small>
              </span>
            </div>
            <div className={s.accountLink}>
              <ReceiptText />
              View account details
            </div>
          </div>

          <div className={s.pay} aria-hidden="true">
            <span className={s.avatar} />
            <span className={s.payText}>
              <small>Upfront pay</small>
              <b>$14,820.5 USD</b>
            </span>
            <span className={s.settle}>Settle</span>
          </div>

          <div className={`${s.card} ${s.currency}`} aria-hidden="true">
            <div className={s.currencyTop}>
              <span className={s.pill}>
                <span className={s.flag} />
                US Dollar
              </span>
              <em className={s.network}>NOVA</em>
            </div>
            <small className={s.label}>Your balance</small>
            <div className={s.amount}>
              <strong>$42,180.75</strong>
              <Eye />
            </div>
            <div className={s.meta}>
              <span>
                <small>Account number</small>
                ****** 2051
              </span>
              <span className={s.metaRight}>
                <small>Valid thru</small>
                11/28
              </span>
            </div>
          </div>

          <div className={s.credit} aria-hidden="true">
            <div className={s.creditTop}>
              <span className={s.chipMark} />
              <span className={s.circles}>
                <i />
                <i />
              </span>
            </div>
            <small>Card number</small>
            <div className={s.creditNum}>
              <span>5218</span>
              <span>0943</span>
              <span>7726</span>
              <span>3081</span>
            </div>
            <div className={s.creditMeta}>
              <span>
                <small>Name</small>Ada
              </span>
              <span>
                <small>Exp.</small>06/29
              </span>
              <span>
                <small>CVV</small>•••
              </span>
            </div>
          </div>
        </div>
        <div className={s.fade} aria-hidden="true" />
      </section>
    </div>
  );
}
