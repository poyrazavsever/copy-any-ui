import { Albert_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-mail.module.css";
import { Mailbox } from "./mailbox";

const sans = Albert_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#fdfdfb",
  "--sec-fg": "#25272d",
  "--sec-muted": "#5f626b",
  "--sec-accent": "#4643dc",
  "--sec-accent-fg": "#ffffff",
  "--sec-side": "#f3f3ef",
  "--sec-line": "#e3e3dd",
  "--sec-label": "#dcf29a",
  "--sec-label-fg": "#2f3a0c",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashMailPage() {
  return (
    <main className={s.root} style={theme}>
      <Mailbox />
    </main>
  );
}
