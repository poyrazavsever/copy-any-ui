import { Hammer, Ruler, Truck } from "lucide-react";
import { Instrument_Sans } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Journey, type Step } from "./journey";
import s from "./steps.module.css";

export const metadata = blockMetadata("sections", "steps");

const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-steps" });

const steps: Step[] = [
  {
    title: "We measure",
    text: "An hour at your place with a laser and a notebook. You get a 3D drawing by Friday.",
    icon: <Ruler aria-hidden="true" />,
  },
  {
    title: "We build",
    text: "You sign off the drawing and our joiners cut it in oak, ash or birch. Allow five weeks.",
    icon: <Hammer aria-hidden="true" />,
  },
  {
    title: "We fit it",
    text: "Two people, two days, and the old units leave with them. Cook on it that evening.",
    icon: <Truck aria-hidden="true" />,
  },
];

export default function StepsSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="steps-title">
      <div className={s.head}>
        <h2 id="steps-title" className={s.title}>
          A new kitchen in three steps
        </h2>
        <p className={s.lead}>
          No showroom tour and no surprise extras. Here is exactly what happens after you call.
        </p>
        <a href="#book" className={s.cta}>
          Book a free measure
        </a>
      </div>
      <Journey steps={steps} />
    </section>
  );
}
