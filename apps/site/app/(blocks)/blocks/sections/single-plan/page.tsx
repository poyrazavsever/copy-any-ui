import { Host_Grotesk } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Folder, type Plan } from "./folder";
import s from "./single-plan.module.css";

export const metadata = blockMetadata("sections", "single-plan");

const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-single-plan" });

const plans: [Plan, Plan] = [
  {
    id: "solo",
    tab: "Solo",
    name: "Solo licence",
    note: "For one designer, on any job.",
    price: "$149",
    features: [
      "One person, two computers",
      "All 2,140 icons in three weights",
      "SVG, Figma and font files",
      "Client work included",
      "New icons every month, free",
      "Help from the people who drew it",
    ],
  },
  {
    id: "team",
    tab: "Team",
    name: "Team licence",
    note: "For a studio of up to twelve people.",
    price: "$399",
    features: [
      "Twelve seats, swap people any time",
      "All 2,140 icons in three weights",
      "SVG, Figma, font and React files",
      "Client work included",
      "Ten custom icons in our style",
      "Answers the same working day",
    ],
  },
];

export default function SinglePlanSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-label="Licences">
      <Folder plans={plans} />
    </section>
  );
}
