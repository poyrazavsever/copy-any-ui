import { Inter_Tight } from "next/font/google";
import { Fan } from "./fan";
import s from "./voices-fan.module.css";

const sans = Inter_Tight({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-voices",
});

export default function VoicesFanPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Fan>
        <h2 className={s.title}>
          Nine swimmers on why <br />
          they keep coming back
        </h2>
      </Fan>
    </main>
  );
}
