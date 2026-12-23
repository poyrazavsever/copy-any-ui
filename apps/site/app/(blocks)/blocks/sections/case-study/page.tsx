import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import { CaseRow } from "./case-row";
import s from "./case-study.module.css";

export const metadata: Metadata = { title: "Case study cards" };

const grotesk = Host_Grotesk({ subsets: ["latin"], variable: "--font-case-study" });

export default function CaseStudySection() {
  return (
    <section className={`${s.root} ${grotesk.variable}`} aria-labelledby="case-study-title">
      <CaseRow
        heading={
          <h2 id="case-study-title" className={s.title}>
            What changes when
            <span> the box comes back.</span>
          </h2>
        }
        note="One year of returnable crates at six companies, in their own numbers."
      />
    </section>
  );
}
