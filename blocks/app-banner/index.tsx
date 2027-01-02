import { Gantari } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./app-banner.module.css";
import { Banner } from "./banner";

const gantari = Gantari({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#6fc24c",
  "--sec-fg": "#0e2d1d",
  "--sec-muted": "#4c6354",
  "--sec-accent": "#ff8fc0",
  "--sec-accent-fg": "#0e2d1d",
  "--sec-cream": "#fffdf5",
  "--sec-line": "#dfe5d6",
  "--sec-phone": "#0b2116",
  "--sec-error": "#6b0f2e",
  "--font-display": gantari.style.fontFamily,
  "--font-body": gantari.style.fontFamily,
} as CSSProperties;

export default function AppBannerPage() {
  return (
    <main className={s.root} style={theme}>
      <Banner />
    </main>
  );
}
