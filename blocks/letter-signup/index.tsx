import { Anek_Latin, Brygada_1918 } from "next/font/google";
import type { CSSProperties } from "react";
import s from "./letter-signup.module.css";
import { Signup } from "./signup";

const sans = Anek_Latin({ subsets: ["latin"] });
const serif = Brygada_1918({ subsets: ["latin"], style: ["normal", "italic"] });

const theme = {
  "--sec-bg": "#f4623f",
  "--sec-fg": "#05291d",
  "--sec-muted": "#3f5a4e",
  "--sec-accent": "#05291d",
  "--sec-accent-fg": "#fffdf9",
  "--sec-paper": "#fffdf9",
  "--sec-paper-back": "#eeeae3",
  "--sec-envelope": "#0f5a40",
  "--sec-envelope-light": "#17694c",
  "--sec-envelope-dark": "#0b4833",
  "--sec-lining": "#8fc4a4",
  "--sec-shade": "rgba(70, 14, 4, 0.34)",
  "--font-display": sans.style.fontFamily,
  "--font-body": sans.style.fontFamily,
  "--font-letter": serif.style.fontFamily,
} as CSSProperties;

export default function LetterSignupPage() {
  return (
    <main className={s.root} style={theme}>
      <Signup />
    </main>
  );
}
