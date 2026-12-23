import { Figtree } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Dock } from "./dock";
import s from "./dock-nav.module.css";

export const metadata = blockMetadata("sections", "dock-nav");

const sans = Figtree({ subsets: ["latin"], variable: "--font-dock" });

export default function DockNavSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-label="Hush, a small desk for the week">
      <Dock />
    </section>
  );
}
