import { Albert_Sans } from "next/font/google";
import { Clinic } from "./clinic";
import s from "./dash-clinic.module.css";

const sans = Albert_Sans({ subsets: ["latin"], variable: "--font-clinic" });

export default function DashClinicPage() {
  return (
    <div className={`${s.root} ${sans.variable}`}>
      <Clinic />
    </div>
  );
}
