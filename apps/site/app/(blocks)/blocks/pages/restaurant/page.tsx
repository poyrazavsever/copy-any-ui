import type { Metadata } from "next";
import { Anton, Barlow } from "next/font/google";
import { Lowboy } from "./lowboy";
import s from "./restaurant.module.css";

export const metadata: Metadata = { title: "Lowboy · Landing pages" };

const display = Anton({ subsets: ["latin"], weight: "400", variable: "--font-lowboy-display" });
const body = Barlow({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-lowboy-body",
});

export default function RestaurantPage() {
  return (
    <div className={`${s.root} ${display.variable} ${body.variable}`}>
      <Lowboy />
    </div>
  );
}
