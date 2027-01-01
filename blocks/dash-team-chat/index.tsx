import { Rubik } from "next/font/google";
import type { CSSProperties } from "react";
import { Chat } from "./chat";
import s from "./dash-team-chat.module.css";

const rubik = Rubik({ subsets: ["latin"], weight: ["400", "500", "600"] });

const theme = {
  "--sec-bg": "#1d1220",
  "--sec-fg": "#f5ecdf",
  "--sec-muted": "#b5a3b3",
  "--sec-accent": "#ff8166",
  "--sec-accent-fg": "#2a0f14",
  "--sec-side": "#160c19",
  "--sec-lift": "#33223a",
  "--sec-line": "#3d2b44",
  "--sec-paper": "#f5ecdf",
  "--sec-paper-fg": "#2b1a30",
  "--sec-paper-muted": "#6d5569",
  "--tone-1": "#8fb4e8",
  "--tone-2": "#e7b48a",
  "--tone-3": "#9fd0b4",
  "--tone-4": "#e6a5c4",
  "--tone-5": "#e9d27c",
  "--tone-6": "#ff8166",
  "--font-display": rubik.style.fontFamily,
  "--font-body": rubik.style.fontFamily,
} as CSSProperties;

export default function DashTeamChatPage() {
  return (
    <main className={s.root} style={theme}>
      <Chat />
    </main>
  );
}
