import { Geist } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./app-download.module.css";
import { Showcase } from "./showcase";

export const metadata = blockMetadata("sections", "app-download");

const sans = Geist({ subsets: ["latin"], variable: "--font-appdl" });

export default function AppDownloadSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="app-title">
      <Showcase>
        <h2 id="app-title" className={s.title}>
          Know the water <span>before you get&nbsp;in</span>
        </h2>
      </Showcase>
    </section>
  );
}
