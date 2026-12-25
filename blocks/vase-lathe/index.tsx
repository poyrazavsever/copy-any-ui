import { Schibsted_Grotesk } from "next/font/google";
import { Studio } from "./studio";
import s from "./vase-lathe.module.css";

const sans = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font-vase-lathe" });

export default function VaseLathePage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Studio />
    </main>
  );
}
