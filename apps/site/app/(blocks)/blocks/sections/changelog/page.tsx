import { Host_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./changelog.module.css";
import { Steps } from "./steps";

const face = Host_Grotesk({ subsets: ["latin"] });

export const metadata = blockMetadata("sections", "changelog");

const theme = {
  "--sec-bg": "#121113",
  "--sec-fg": "#f4f0f1",
  "--sec-muted": "#a39c9f",
  "--sec-accent": "#ff3358",
  "--sec-accent-fg": "#fff1ea",
  "--sec-ember": "#5e1024",
  "--sec-metal": "#454145",
  "--sec-line": "rgba(244, 240, 241, 0.09)",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function ChangelogSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="roadmap-title">
      <div className={s.head}>
        <h2 id="roadmap-title" className={s.title}>
          Roadmap
        </h2>
        <p className={s.lede}>
          What Tarn has finished, what is on the anvil now, and what waits its turn. Dates may move.
          The order won’t.
        </p>
      </div>
      <Steps />
    </section>
  );
}
