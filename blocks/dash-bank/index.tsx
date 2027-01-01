import { Instrument_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Bank } from "./bank";
import s from "./dash-bank.module.css";

const sans = Instrument_Sans({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#f2f5f3",
  "--sec-fg": "#123528",
  "--sec-muted": "#52685d",
  "--sec-accent": "#ffad85",
  "--sec-accent-fg": "#123528",
  "--sec-panel": "#ffffff",
  "--sec-line": "#d9e1dc",
  "--sec-first": "#14452f",
  "--sec-second": "#4f8a6d",
  "--sec-third": "#a9c9b8",
  "--sec-alert": "#a3361a",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashBankPage() {
  return (
    <main className={s.root} style={theme}>
      <Bank />
    </main>
  );
}
