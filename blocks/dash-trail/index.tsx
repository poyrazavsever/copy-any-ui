import { Host_Grotesk } from "next/font/google";
import s from "./dash-trail.module.css";
import { Trail } from "./trail";

const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-trail" });

export default function DashTrailPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Trail />
    </main>
  );
}
