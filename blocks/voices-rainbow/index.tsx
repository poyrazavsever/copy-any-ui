import { Plus_Jakarta_Sans } from "next/font/google";
import { Rows } from "./rows";
import s from "./voices-rainbow.module.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-voices",
});

export default function VoicesRainbowPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Rows>
        <h1>Letters from plant owners</h1>
        <p>We drive the plants over. Weeks later, the post starts coming.</p>
      </Rows>
    </main>
  );
}
