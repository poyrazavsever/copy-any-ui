import { Hanken_Grotesk, Libre_Caslon_Condensed } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./booking.module.css";
import { StayPicker } from "./stay-picker";

export const metadata = blockMetadata("sections", "booking");

const display = Libre_Caslon_Condensed({ subsets: ["latin"], variable: "--font-book-display" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-book-body" });

export default function BookingSection() {
  return (
    <section
      className={`${display.variable} ${body.variable} ${s.section}`}
      aria-labelledby="booking-title"
    >
      <StayPicker>
        <h2 id="booking-title" className={s.title}>
          Choose your stay
        </h2>
      </StayPicker>
    </section>
  );
}
