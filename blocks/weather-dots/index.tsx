import { DM_Mono, DM_Sans } from "next/font/google";
import { Sky } from "./sky";
import s from "./weather-dots.module.css";

const digits = DM_Mono({
  subsets: ["latin"],
  weight: ["300", "400"],
  variable: "--font-weather-digits",
});
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-weather-sans" });

export default function WeatherDotsPage() {
  return (
    <main className={`${s.root} ${digits.variable} ${sans.variable}`}>
      <Sky />
    </main>
  );
}
