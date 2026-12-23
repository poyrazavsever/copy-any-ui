import { Bricolage_Grotesque } from "next/font/google";
import type { CSSProperties } from "react";
import { blockMetadata } from "@/lib/seo";
import { type Film, FilmOrbit } from "./film-orbit";
import s from "./video.module.css";

const grotesk = Bricolage_Grotesque({ subsets: ["latin"], weight: ["400", "500", "800"] });

export const metadata = blockMetadata("sections", "video");

const theme = {
  "--sec-bg": "#070606",
  "--sec-fg": "#f6f1ea",
  "--sec-muted": "#a19a92",
  "--sec-accent": "#f6f1ea",
  "--sec-accent-fg": "#12100e",
  "--sec-light": "#ffeadf",
  "--sec-line": "rgba(246, 241, 234, 0.28)",
  "--film-orange": "#ff8a1f",
  "--film-motel": "#2fb5a6",
  "--film-pint": "#e9b32c",
  "--film-house": "#7f9db3",
  "--film-pool": "#1f9d68",
  "--film-car": "#7a5cff",
  "--film-moon": "#d9d5cf",
  "--film-fire": "#e2412b",
  "--film-desert": "#f0704f",
  "--film-hooves": "#b48a5e",
  "--font-display": grotesk.style.fontFamily,
  "--font-body": grotesk.style.fontFamily,
} as CSSProperties;

/**
 * Stills via Unsplash: Alexandre Daoust (orange), Jon Tyson (motel), Domagoj Horak (pint),
 * Nathan Anderson (house), Vinícius Müller (pool), Keegan Houser (car), NASA (moon),
 * Luke Porter (fire), Rita (desert), Philippe Oursel (hooves).
 */
const films: Film[] = [
  { file: "pint", name: "Slow Pour", line: "A pub that skipped the music", secs: 30, focus: 0.5 },
  {
    file: "motel",
    name: "No Vacancy",
    line: "Road trip spot for a map app",
    secs: 45,
    focus: 0.55,
  },
  { file: "orange", name: "Half an Orange", line: "Juice, told in one cut", secs: 20, focus: 0.52 },
  { file: "car", name: "Still Runs", line: "Insurance for old cars", secs: 40, focus: 0.6 },
  { file: "pool", name: "Deep End", line: "Swim school, winter term", secs: 30, focus: 0.45 },
  {
    file: "house",
    name: "Weather Permitting",
    line: "Windows, tested by wind",
    secs: 45,
    focus: 0.5,
  },
  { file: "fire", name: "Good Company", line: "Camp stove launch film", secs: 25, focus: 0.55 },
  { file: "desert", name: "Dry Season", line: "Water bottles, no dialogue", secs: 35, focus: 0.5 },
  { file: "moon", name: "Quiet Side", line: "Headphones, almost silent", secs: 30, focus: 0.6 },
  {
    file: "hooves",
    name: "Four on the Floor",
    line: "Title sequence for a derby",
    secs: 20,
    focus: 0.5,
  },
];

export default function VideoSection() {
  return (
    <section className={s.root} style={theme} aria-labelledby="video-title">
      <FilmOrbit films={films}>
        <h2 id="video-title" className={s.heading}>
          Small films for stubborn brands
        </h2>
        <p className={s.hint}>Drag to spin the reel, pick a frame to play it.</p>
      </FilmOrbit>
    </section>
  );
}
