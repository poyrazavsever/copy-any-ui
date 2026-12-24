import { Albert_Sans } from "next/font/google";
import s from "./dash-house.module.css";
import { HouseApp } from "./house-app";

const sans = Albert_Sans({ subsets: ["latin"], variable: "--font-house" });

export default function DashHousePage() {
  return (
    <div className={`${s.root} ${sans.variable}`}>
      <HouseApp />
    </div>
  );
}
