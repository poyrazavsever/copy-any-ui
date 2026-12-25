import { Familjen_Grotesk } from "next/font/google";
import { Freight } from "./freight";
import s from "./freight-lanes.module.css";

const grotesk = Familjen_Grotesk({ subsets: ["latin"], variable: "--font-freight" });

export default function FreightLanesPage() {
  return (
    <main className={`${s.root} ${grotesk.variable}`}>
      <Freight />
    </main>
  );
}
