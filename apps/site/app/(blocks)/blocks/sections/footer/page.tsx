import { Schibsted_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./footer.module.css";
import { Meadow } from "./meadow";

const display = Schibsted_Grotesk({ subsets: ["latin"], weight: ["400", "500", "700"] });

export const metadata = blockMetadata("sections", "footer");

const theme = {
  "--sec-bg": "#f3f5f4",
  "--sec-sky-mid": "#a9dcf6",
  "--sec-sky": "#5fbdf0",
  "--sec-sky-low": "#c9ecfa",
  "--sec-fg": "#17231d",
  "--sec-muted": "#4d5f58",
  "--sec-accent": "#ffffff",
  "--sec-accent-low": "#e6f5fc",
  "--sec-accent-fg": "#17231d",
  "--sec-ground": "#2f7a2c",
  "--sec-ground-shade": "rgba(8, 48, 22, 0.42)",
  "--font-display": display.style.fontFamily,
  "--font-body": display.style.fontFamily,
} as CSSProperties;

const columns = [
  { title: "Product", links: ["Notes", "Shared pages", "Calendar", "Pricing"] },
  { title: "Learn", links: ["Field guide", "Templates", "What changed", "Help"] },
  { title: "Company", links: ["About us", "Jobs", "Press", "Say hello"] },
  { title: "Legal", links: ["Privacy", "Terms", "Security"] },
];

const slug = (text: string) => `#${text.toLowerCase().replaceAll(" ", "-")}`;

export default function FooterSection() {
  return (
    <footer className={s.root} style={theme}>
      <div className={s.top}>
        <div className={s.brand}>
          <a href="#top" className={s.logo} aria-label="Hillock, home">
            <svg viewBox="0 0 32 20" aria-hidden="true">
              <path d="M0 20a11 11 0 0 1 22 0Z" />
              <path d="M17 7.6A9 9 0 0 1 32 14.3V20H24.6A13.6 13.6 0 0 0 17 7.6Z" />
            </svg>
            Hillock
          </a>
          <p>A quiet place for a small team to keep its notes.</p>
          <small>© 2026 Hillock Works</small>
        </div>
        <nav className={s.nav} aria-label="Footer">
          {columns.map(({ title, links }) => (
            <div key={title}>
              <h2>{title}</h2>
              <ul>
                {links.map((link) => (
                  <li key={link}>
                    <a href={slug(link)}>{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <Meadow word="hillock" />
    </footer>
  );
}
