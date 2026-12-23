import { Figtree } from "next/font/google";
import { Dock } from "./dock";
import s from "./dock-nav.module.css";

export const metadata = { title: "Dock navigation · Section blocks · drapeui" };

const sans = Figtree({ subsets: ["latin"], variable: "--font-dock" });

export default function DockNavSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-label="Hush, a small desk for the week">
      <Dock />
    </section>
  );
}
