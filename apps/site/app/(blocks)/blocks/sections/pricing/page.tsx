import { Poppins } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Glass, type Plan } from "./glass";
import s from "./pricing.module.css";

export const metadata = blockMetadata("sections", "pricing");

const sans = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-pricing",
});

const plans: Plan[] = [
  {
    name: "Solo",
    monthly: 0,
    yearly: 0,
    cta: "Start for nothing",
    features: [
      "Three masters a month",
      "WAV and MP3 export",
      "Thirty days of history",
      "Email replies in two days",
    ],
  },
  {
    name: "Studio",
    monthly: 12,
    yearly: 10,
    cta: "Choose Studio",
    main: true,
    features: [
      "As many masters as you like",
      "Stems up to 2 GB",
      "Match a reference track",
      "Email replies the same day",
    ],
  },
  {
    name: "Label",
    monthly: 30,
    yearly: 25,
    cta: "Choose Label",
    features: [
      "Ten people on one account",
      "Loudness reports per release",
      "Approval links for artists",
      "A person on the phone",
    ],
  },
];

export default function PricingSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="pricing-title">
      <h2 id="pricing-title" className={s.word}>
        <span>Pricing</span>
      </h2>
      <Glass plans={plans} />
    </section>
  );
}
