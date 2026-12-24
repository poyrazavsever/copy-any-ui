import { Urbanist } from "next/font/google";
import s from "./dash-breath.module.css";
import { Morning } from "./morning";

const sans = Urbanist({ subsets: ["latin"], variable: "--font-breath" });

export default function DashBreathPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Morning />
    </main>
  );
}
