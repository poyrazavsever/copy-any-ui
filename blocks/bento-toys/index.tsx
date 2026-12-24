import { Figtree, Zalando_Sans_Expanded } from "next/font/google";
import { Bento } from "./bento";
import s from "./bento-toys.module.css";

const display = Zalando_Sans_Expanded({ subsets: ["latin"], variable: "--font-toys-display" });
const sans = Figtree({ subsets: ["latin"], variable: "--font-toys-body" });

export default function BentoToysPage() {
  return (
    <section className={`${s.root} ${display.variable} ${sans.variable}`}>
      <Bento />
    </section>
  );
}
