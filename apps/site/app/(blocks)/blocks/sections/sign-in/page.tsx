import { Host_Grotesk } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { SignIn } from "./sign-in";
import s from "./sign-in.module.css";

const face = Host_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata = blockMetadata("sections", "sign-in");

const theme = {
  "--sec-bg": "#fdfdfb",
  "--sec-fg": "#17191a",
  "--sec-muted": "#6b6f70",
  "--sec-line": "#dcdedb",
  "--sec-accent": "#17191a",
  "--sec-accent-fg": "#fdfdfb",
  "--sec-error": "#b3341d",
  "--sec-ink": "#121516",
  "--sec-paper": "#f4f4ee",
  "--font-display": face.style.fontFamily,
  "--font-body": face.style.fontFamily,
} as CSSProperties;

export default function SignInSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="sign-in-title">
      <SignIn />
    </section>
  );
}
