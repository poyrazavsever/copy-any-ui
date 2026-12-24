import { Geist_Mono, Host_Grotesk } from "next/font/google";
import s from "./dash-climate.module.css";
import { Wall } from "./wall";

const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-climate" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-climate-mono" });

export default function DashClimatePage() {
  return (
    <main className={`${s.root} ${sans.variable} ${mono.variable}`}>
      <Wall />
    </main>
  );
}
