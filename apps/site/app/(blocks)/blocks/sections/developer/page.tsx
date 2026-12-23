import { ArrowRight } from "lucide-react";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./developer.module.css";
import { Editor } from "./editor";

const face = Instrument_Sans({ subsets: ["latin"] });
const mono = JetBrains_Mono({ subsets: ["latin"] });

export const metadata = blockMetadata("sections", "developer");

const theme = {
  "--sec-bg": "#e6e8ea",
  "--sec-bg-light": "#f8f9f9",
  "--sec-fg": "#1b1c1f",
  "--sec-muted": "#5d6067",
  "--sec-accent": "#ffdc2e",
  "--sec-accent-fg": "#201c08",
  "--sec-window": "#1d1e21",
  "--sec-window-side": "#17181a",
  "--sec-window-fg": "#e9eaec",
  "--sec-window-muted": "#92959c",
  "--sec-window-line": "rgba(255, 255, 255, 0.07)",
  "--sec-shadow": "rgba(24, 28, 36, 0.34)",
  "--code-keyword": "#ff7f9f",
  "--code-string": "#f4b183",
  "--code-number": "#9fd0ff",
  "--code-type": "#ffdc2e",
  "--code-call": "#b7e08a",
  "--code-key": "#c9ccd3",
  "--code-punct": "#8b8f97",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
  "--font-mono": mono.style.fontFamily,
} as CSSProperties;

export default function DeveloperSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="dev-title">
      <div className={s.copy}>
        <h2 id="dev-title" className={s.title}>
          One call prints the label.
        </h2>
        <p className={s.lede}>
          Send two addresses and a weight. Kitebox picks the carrier, books the pickup and hands you
          the tracking number.
        </p>
        <a href="#docs" className={s.link}>
          Read the docs
          <ArrowRight aria-hidden="true" />
        </a>
      </div>
      <Editor />
    </section>
  );
}
