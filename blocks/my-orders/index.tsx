import { Figtree } from "next/font/google";
import type { CSSProperties } from "react";
import { Account } from "./account";
import s from "./my-orders.module.css";

const figtree = Figtree({ subsets: ["latin"] });

const theme = {
  "--sec-bg": "#ffffff",
  "--sec-fg": "#3b1a42",
  "--sec-muted": "#6f5874",
  "--sec-line": "#e6dbe7",
  "--sec-accent": "#1f7a45",
  "--sec-accent-fg": "#ffffff",
  "--sec-pink": "#fde9ee",
  "--sec-pink-deep": "#f3b9c8",
  "--font-display": figtree.style.fontFamily,
  "--font-body": figtree.style.fontFamily,
} as CSSProperties;

export default function MyOrdersPage() {
  return (
    <div className={s.root} style={theme}>
      <Account />
    </div>
  );
}
