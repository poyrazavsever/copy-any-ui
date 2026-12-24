import { DM_Sans } from "next/font/google";
import s from "./dash-parcel.module.css";
import { Desk } from "./desk";

const sans = DM_Sans({ subsets: ["latin"], variable: "--font-parcel" });

export default function DashParcelPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Desk />
    </main>
  );
}
