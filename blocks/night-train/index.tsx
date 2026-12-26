import { Encode_Sans } from "next/font/google";
import type { CSSProperties } from "react";
import { Booking } from "./booking";
import { Carriage } from "./carriage";
import { Diner } from "./diner";
import { Hero } from "./hero";
import { Line } from "./line";
import { Bring, Morning } from "./morning";
import s from "./night-train.module.css";
import { TripProvider } from "./trip";

const encode = Encode_Sans({ subsets: ["latin"], axes: ["wdth"] });

const theme = {
  "--sec-bg": "#164a37",
  "--sec-fg": "#fbf1df",
  "--sec-muted": "#c5d6c6",
  "--sec-accent": "#ffc877",
  "--sec-accent-fg": "#12301f",
  "--sec-deep": "#0b2c20",
  "--sec-line": "#3d6b57",
  "--night": "#1230a0",
  "--night-deep": "#0b1f78",
  "--night-line": "#4a66d0",
  "--morning": "#ffc4c8",
  "--ink": "#1c2a5c",
  "--lamp": "#ffcb8e",
  "--brass": "#dcb66f",
  "--linen": "#efd9b0",
  "--font-display": encode.style.fontFamily,
  "--font-body": encode.style.fontFamily,
} as CSSProperties;

export default function NightTrainPage() {
  return (
    <div className={s.root} style={theme}>
      <TripProvider>
        <Hero />
        <main>
          <Line />
          <Carriage />
          <Diner />
          <Booking />
          <Bring />
        </main>
        <Morning />
      </TripProvider>
    </div>
  );
}
