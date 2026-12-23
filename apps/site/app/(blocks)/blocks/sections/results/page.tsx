import { Libre_Franklin } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { type Client, Pour } from "./pour";
import s from "./results.module.css";

export const metadata = blockMetadata("sections", "results");

const franklin = Libre_Franklin({ subsets: ["latin"], variable: "--font-results" });

const clients: Client[] = [
  {
    name: "Ottoline",
    work: "A checkout with two steps instead of six.",
    bars: [
      { label: "Fewer carts left behind", value: 32 },
      { label: "Fewer support tickets", value: 41 },
      { label: "More repeat orders", value: 23 },
      { label: "Bigger baskets", value: 17 },
    ],
  },
  {
    name: "Tidewater Rail",
    work: "One timetable that staff and passengers both trust.",
    bars: [
      { label: "Fewer missed connections", value: 18 },
      { label: "Shorter ticket queues", value: 36 },
      { label: "More seats booked early", value: 44 },
      { label: "Fewer refund claims", value: 27 },
    ],
  },
  {
    name: "Fernweh Bank",
    work: "An account you can open on the bus.",
    bars: [
      { label: "More finished sign-ups", value: 45 },
      { label: "Fewer calls to branches", value: 21 },
      { label: "Quicker card delivery", value: 30 },
      { label: "More savers after a year", value: 38 },
    ],
  },
  {
    name: "Marrow Foods",
    work: "A stock tool the night shift asked for.",
    bars: [
      { label: "Less food thrown out", value: 39 },
      { label: "Faster stock counts", value: 28 },
      { label: "Fewer empty shelves", value: 15 },
      { label: "More punctual vans", value: 34 },
    ],
  },
];

export default function ResultsSection() {
  return (
    <section className={`${s.root} ${franklin.variable}`} aria-labelledby="results-title">
      <Pour clients={clients}>
        <h2 id="results-title" className={s.title}>
          One year after we left
        </h2>
      </Pour>
    </section>
  );
}
