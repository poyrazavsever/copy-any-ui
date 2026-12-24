import { Geist } from "next/font/google";
import { Picker } from "./picker";
import s from "./seat-picker.module.css";

const sans = Geist({ subsets: ["latin"], variable: "--font-seat" });

export default function SeatPickerPage() {
  return (
    <main className={`${s.root} ${sans.variable}`}>
      <Picker />
    </main>
  );
}
