import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import s from "./ai.module.css";
import { Oriel } from "./oriel";

export const metadata: Metadata = { title: "Oriel · Landing pages" };

const grotesk = Host_Grotesk({ subsets: ["latin"], variable: "--font-oriel" });

export default function AiPage() {
  return (
    <div className={`${s.root} ${grotesk.variable}`}>
      <Oriel />
    </div>
  );
}
