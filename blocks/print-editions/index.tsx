import { Familjen_Grotesk } from "next/font/google";
import s from "./print-editions.module.css";
import { Shop } from "./shop";

const sans = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-print-editions" });

export default function PrintEditionsPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Shop />
    </main>
  );
}
