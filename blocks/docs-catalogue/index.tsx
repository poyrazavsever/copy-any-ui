import { Hanken_Grotesk, Martian_Mono } from "next/font/google";
import type { CSSProperties } from "react";
import { Docs } from "./docs";

const mono = Martian_Mono({ subsets: ["latin"], axes: ["wdth"] });
const sans = Hanken_Grotesk({ subsets: ["latin"] });

const fonts = {
  "--font-display": mono.style.fontFamily,
  "--font-body": sans.style.fontFamily,
  "--sec-tab-1": "#ff5a3c",
  "--sec-tab-2": "#3b8bff",
  "--sec-tab-3": "#ffc62e",
  "--sec-tab-4": "#a67bff",
  "--sec-tab-5": "#18c3c0",
  "--sec-tab-fg": "#1b1f23",
  "--sec-accent": "#4fe07f",
  "--sec-accent-fg": "#14251a",
};

const light = {
  ...fonts,
  "--sec-bg": "#eef0f1",
  "--sec-fg": "#25292d",
  "--sec-muted": "#565d64",
  "--sec-line": "#cfd4d8",
  "--sec-card": "#fbfcfc",
  "--sec-back": "#e3e7e9",
  "--sec-rule": "#e59a90",
  "--sec-shade": "#8e989f",
  "--sec-drawer": "#32383d",
  "--sec-drawer-fg": "#f1f3f4",
  "--sec-inside": "#c3c9cd",
  "--sec-string": "#0b7a3b",
  "--sec-number": "#b3401f",
  "--sec-word": "#7040cf",
  "--sec-call": "#1460c4",
  "--sec-wrong": "#b42a12",
} as CSSProperties;

const dark = {
  ...fonts,
  "--sec-bg": "#1b1e21",
  "--sec-fg": "#eceff0",
  "--sec-muted": "#a9b1b7",
  "--sec-line": "#3b4146",
  "--sec-card": "#282d31",
  "--sec-back": "#343a3f",
  "--sec-rule": "#a3564b",
  "--sec-shade": "#0f1113",
  "--sec-drawer": "#454c52",
  "--sec-drawer-fg": "#f1f3f4",
  "--sec-inside": "#101214",
  "--sec-string": "#7be69c",
  "--sec-number": "#ff9d7f",
  "--sec-word": "#c3a6ff",
  "--sec-call": "#8dbbff",
  "--sec-wrong": "#ff9684",
} as CSSProperties;

export default function DocsCataloguePage() {
  return <Docs light={light} dark={dark} />;
}
