import { Host_Grotesk } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./ai.module.css";
import { Oriel } from "./oriel";

export const metadata = blockMetadata("pages", "ai");

const grotesk = Host_Grotesk({ subsets: ["latin"], variable: "--font-oriel" });

export default function AiPage() {
  return (
    <div className={`${s.root} ${grotesk.variable}`}>
      <Oriel />
    </div>
  );
}
