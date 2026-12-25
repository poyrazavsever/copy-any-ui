import { Host_Grotesk } from "next/font/google";
import { Coach } from "./coach";
import s from "./seat-sun.module.css";

const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-seat-sun" });

export default function SeatSunPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Coach />
    </main>
  );
}
