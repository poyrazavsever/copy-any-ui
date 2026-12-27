import { Outfit } from "next/font/google";
import type { CSSProperties } from "react";
import { SignUp } from "./sign-up";
import s from "./signup-key.module.css";

const sans = Outfit({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ccd4ff",
  "--sec-fg": "#1a2458",
  "--sec-muted": "#414c86",
  "--sec-accent": "#1a2458",
  "--sec-accent-fg": "#f7f8ff",
  "--sec-field": "#f3f5ff",
  "--sec-line": "#8f9ce0",
  "--sec-error": "#9c123e",
  "--enamel": "#0c5560",
  "--enamel-dark": "#063a43",
  "--plug": "#1a7a83",
  "--plug-light": "#2b98a0",
  "--brass": "#dc9d2c",
  "--brass-light": "#f8cf6b",
  "--brass-dark": "#a8701a",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
} as CSSProperties;

export default function SignupKeyPage() {
  return (
    <section className={s.root} style={theme} aria-labelledby="key-title">
      <SignUp />
    </section>
  );
}
