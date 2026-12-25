import { Lexend } from "next/font/google";
import { Bay } from "./bay";
import s from "./dash-car.module.css";

const lexend = Lexend({ subsets: ["latin"], variable: "--font-bay" });

export default function DashCarPage() {
  return (
    <main className={`${s.root} ${lexend.variable}`}>
      <Bay />
    </main>
  );
}
