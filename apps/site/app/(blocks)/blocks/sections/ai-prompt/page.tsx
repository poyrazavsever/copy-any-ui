import { Google_Sans_Flex } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./ai-prompt.module.css";
import { Prompt } from "./prompt";

const face = Google_Sans_Flex({ subsets: ["latin"] });

export const metadata = blockMetadata("sections", "ai-prompt");

const theme = {
  "--sec-bg": "#fbfcf8",
  "--sec-bg-2": "#dfe5d8",
  "--sec-fg": "#1f2a22",
  "--sec-muted": "#59665b",
  "--sec-accent": "#2f5a41",
  "--sec-accent-fg": "#f6faf1",
  "--sec-surface": "#f3f6ed",
  "--sec-line": "rgba(31, 42, 34, 0.12)",
  "--glow-1": "#ef8f5f",
  "--glow-2": "#f6c84f",
  "--glow-3": "#b9cf5e",
  "--glow-4": "#6fb08c",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function AiPromptSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="prompt-title">
      <h2 id="prompt-title" className={s.title}>
        Ask the gardener
      </h2>
      <p className={s.lede}>Describe the spot. Fennel plans around your light and soil.</p>
      <Prompt />
    </section>
  );
}
