import { Commissioner } from "next/font/google";
import type { CSSProperties } from "react";
import { BenchProvider, Estimate, Repairs } from "./bench";
import { Post } from "./post";
import { Stage } from "./stage";
import { Status } from "./status";
import { Timing } from "./timing";
import s from "./watch-repair.module.css";

const sans = Commissioner({ subsets: ["latin"] });

const theme = {
  "--page-bg": "#eff5f2",
  "--page-fg": "#12342a",
  "--page-muted": "#4a665d",
  "--page-line": "#c5d3cd",
  "--page-steel": "#dbe4e1",
  "--page-white": "#fafdfb",
  "--page-accent": "#0f4a39",
  "--page-accent-fg": "#f1f8f4",
  "--page-deep": "#0c3b2e",
  "--page-deep-muted": "#a9c9bd",
  "--page-deep-line": "#2a5a4b",
  "--page-ruby": "#c4183c",
  "--page-ruby-text": "#b01434",
  "--page-plate": "#14503e",
  "--page-plate-edge": "#0a3125",
  "--page-plate-lit": "#23705a",
  "--page-plate-lit-edge": "#0a2f24",
  "--page-face": "#f8fbf9",
  "--page-hand": "#0d2b22",
  "--page-axis": "#7f9a90",
  "--page-axis-lit": "#5f9583",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

const links = [
  ["Repairs", "#repairs"],
  ["Repair status", "#status"],
  ["Test your watch", "#test"],
  ["Hours", "#visit"],
];

export default function WatchRepairPage() {
  return (
    <BenchProvider>
      <div className={s.root} style={theme} id="top">
        <header className={s.header}>
          <a className={s.brand} href="#top">
            Steady Pin
          </a>
          <nav aria-label="Main">
            {links.map(([name, href]) => (
              <a key={href} href={href}>
                {name}
              </a>
            ))}
          </nav>
          <a className={s.headerPost} href="#post">
            Post a watch
          </a>
        </header>
        <main>
          <Stage />
          <Repairs />
          <Estimate />
          <Status />
          <Timing />
          <Post />
        </main>
        <footer className={s.footer}>
          <p>
            A steady pin is the small peg that holds a bridge in its exact place, so that a watch
            goes back together the way it came apart.
          </p>
          <p>
            <a href="mailto:bench@steadypin.example">bench@steadypin.example</a>
            <a href="tel:+441632960187">01632 960187</a>
          </p>
        </footer>
      </div>
    </BenchProvider>
  );
}
