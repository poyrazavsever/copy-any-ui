import { Wix_Madefor_Text } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./dash-automation.module.css";
import { Workshop } from "./workshop";

const sans = Wix_Madefor_Text({ subsets: ["latin", "latin-ext"] });

const theme = {
  "--sec-bg": "#faf9f8",
  "--sec-fg": "#123038",
  "--sec-muted": "#53686e",
  "--sec-accent": "#0e5a69",
  "--sec-accent-fg": "#ffffff",
  "--sec-orange": "#ff9950",
  "--sec-pink": "#ffc8d4",
  "--sec-panel": "#ffffff",
  "--sec-line": "#dfe3e3",
  "--sec-wire": "#9db3b8",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function DashAutomationPage() {
  return (
    <main className={s.root} style={theme}>
      <Workshop />
    </main>
  );
}
