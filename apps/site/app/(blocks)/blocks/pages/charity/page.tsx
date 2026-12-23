import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./charity.module.css";
import { Give } from "./give";
import { Header } from "./header";
import { History } from "./history";
import { Opening } from "./opening";
import { Report } from "./report";
import { Villages } from "./villages";

export const metadata: Metadata = { title: "Wellmend · Landing pages" };

const grotesk = Host_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--page-bg": "#ffffff",
  "--page-fg": "#0d2119",
  "--page-muted": "#53645b",
  "--page-accent": "#a3e79b",
  "--page-accent-fg": "#0d2119",
  "--frame": "#c4f7c0",
  "--deep": "#05201a",
  "--deep-soft": "#16382f",
  "--deep-muted": "#9db5aa",
  "--pale": "#e4f7e1",
  "--line": "#d5e0d6",
  "--field": "#74877c",
  "--font-display": grotesk.style.fontFamily,
  "--font-body": grotesk.style.fontFamily,
} as CSSProperties;

export default function CharityPage() {
  return (
    <div className={s.root} style={theme} id="top">
      <div className={s.sheet}>
        <Header />
        <main>
          <Opening />
          <History />
          <Give />
          <Villages />
          <Report />
        </main>
      </div>
      <footer className={s.footer}>
        <a href="#top" className={s.footLogo}>
          Wellmend
        </a>
        <p>
          The Old Smithy, Mill Lane
          <br />
          Upper Sallow
        </p>
        <p>
          <a href="tel:+441632960177">01632 960 177</a>
          <br />
          <a href="mailto:yard@wellmend.example">yard@wellmend.example</a>
        </p>
      </footer>
    </div>
  );
}
