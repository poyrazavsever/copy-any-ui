import { Hanken_Grotesk } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Compare, type Feature, type Plan } from "./compare";
import s from "./compare.module.css";

export const metadata = blockMetadata("sections", "compare-table");

const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-compare" });

const plans: Plan[] = [
  { id: "bench", name: "Bench", text: "One teacher, one kiln, a full calendar.", price: "$19" },
  { id: "studio", name: "Studio", text: "A small team with members and regulars.", price: "$49" },
  {
    id: "school",
    name: "School",
    text: "Several rooms, a payroll, and term dates.",
    price: "$120",
  },
];

const features: Feature[] = [
  { name: "Class calendar", values: [true, true, true] },
  { name: "Online booking", values: [true, true, true] },
  { name: "Card payments", values: [true, true, true] },
  { name: "Waiting lists", values: [false, true, true] },
  { name: "Memberships", values: [false, true, true] },
  { name: "Kiln schedule", values: [false, true, true] },
  { name: "Gift vouchers", values: [false, true, true] },
  { name: "Term enrolment", values: [false, false, true] },
  { name: "Payroll export", values: [false, false, true] },
  { name: "Glaze inventory", values: [false, false, true] },
  { name: "Teachers", values: ["1", "6", "Unlimited"] },
  { name: "Locations", values: ["1", "1", "5"] },
  { name: "Booking fee", values: ["2%", "1%", "None"] },
];

export default function CompareTableSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="compare-title">
      <h2 id="compare-title" className={s.title}>
        Simple <span>plans</span>
      </h2>
      <Compare
        intro="Booking software for pottery studios"
        plans={plans}
        features={features}
        initial={1}
      />
    </section>
  );
}
