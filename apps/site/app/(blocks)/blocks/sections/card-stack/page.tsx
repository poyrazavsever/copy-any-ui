import { ArrowUpRight } from "lucide-react";
import { Rethink_Sans } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./card-stack.module.css";
import { type Service, Stack } from "./stack";

export const metadata = blockMetadata("sections", "card-stack");

const sans = Rethink_Sans({ subsets: ["latin"], variable: "--font-card-stack" });

const services: Service[] = [
  {
    title: ["Show", "Writing"],
    parts: ["Story line", "Wall texts", "Audio guide"],
    text: "We sit with your curators until the whole show fits in one sentence. Every label, room name and audio track grows from that line.",
  },
  {
    title: ["Room", "Building"],
    parts: ["Floor plans", "Walls and plinths", "Paint", "On-site crew"],
    text: "Drawn at 1:20, built in our own workshop in Ghent and fitted by the same eight people who sanded it. Most rooms open within nine days.",
  },
  {
    title: ["Light", "Planning"],
    parts: ["Lux limits", "Daylight study", "Night testing"],
    text: "Paper wants fifty lux, visitors want to read. We test every beam after closing time, with the real objects in the real cases.",
  },
  {
    title: ["Object", "Mounting"],
    parts: ["Brass mounts", "Glass cases", "Condition reports"],
    text: "Each mount is bent by hand to one object and holds it without a screw, a pin or a drop of glue. You only see the object.",
  },
  {
    title: ["Tour", "Packing"],
    parts: ["Crates", "Couriers", "Rehang manual"],
    text: "The show leaves in numbered crates with a drawing for every nail. The next museum can hang it in four days without calling us.",
  },
];

export default function CardStackSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="card-stack-title">
      <Stack services={services}>
        <header className={s.head}>
          <h2 id="card-stack-title" className={s.title}>
            Five trades, one show
          </h2>
          <a className={s.call} href="#card-stack-title">
            Plan a show
            <span>
              <ArrowUpRight aria-hidden="true" />
            </span>
          </a>
        </header>
      </Stack>
    </section>
  );
}
