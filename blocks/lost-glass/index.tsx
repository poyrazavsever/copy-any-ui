import { Urbanist } from "next/font/google";
import { Glass } from "./glass";
import s from "./lost-glass.module.css";

const sans = Urbanist({ subsets: ["latin"], variable: "--font-lost" });

export default function LostGlassPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Glass />
    </main>
  );
}
