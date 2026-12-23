import { Red_Hat_Display } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import s from "./contact.module.css";
import { PhoneForm } from "./phone-form";

const face = Red_Hat_Display({ subsets: ["latin"], weight: ["500", "700", "800"] });

export const metadata = blockMetadata("sections", "contact");

const theme = {
  "--sec-bg": "#f1532f",
  "--sec-surface": "#faf6f2",
  "--sec-surface-shade": "#eee6df",
  "--sec-fg": "#33201b",
  "--sec-muted": "#78625b",
  "--sec-accent": "#d92412",
  "--sec-accent-fg": "#ffffff",
  "--sec-field": "#f5e0d8",
  "--sec-shadow": "rgba(110, 24, 6, 0.38)",
  "--sec-cord": "#d8200d",
  "--sec-cord-back": "#8d1206",
  "--sec-cord-shine": "#ff8f73",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function ContactSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="contact-title">
      <PhoneForm />
    </section>
  );
}
