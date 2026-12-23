import { Hanken_Grotesk, Poppins } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./careers.module.css";
import { FoldedPaper } from "./folded-paper";
import { Roles } from "./roles";

export const metadata = blockMetadata("sections", "careers");

const display = Poppins({ subsets: ["latin"], weight: "500", variable: "--font-careers-display" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-careers-body" });

export default function CareersSection() {
  return (
    <section
      className={`${s.root} ${display.variable} ${body.variable}`}
      aria-labelledby="careers-title"
    >
      <FoldedPaper />
      <Roles>
        <h2 id="careers-title" className={s.title}>
          Open <span>roles</span>
        </h2>
        <p className={s.intro}>
          We are 34 people making bicycle lights in&nbsp;Ghent. These chairs are empty.
        </p>
      </Roles>
    </section>
  );
}
