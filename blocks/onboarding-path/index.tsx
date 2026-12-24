import { Cabin } from "next/font/google";
import s from "./onboarding-path.module.css";
import { Planner } from "./planner";

const face = Cabin({ subsets: ["latin"], variable: "--font-path" });

export default function OnboardingPathPage() {
  return (
    <main className={`${s.root} ${face.variable}`}>
      <Planner />
    </main>
  );
}
