import { Bagel_Fat_One, Figtree } from "next/font/google";
import { Bobbin } from "./bobbin";
import s from "./coffee.module.css";

const display = Bagel_Fat_One({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bobbin-display",
});
const body = Figtree({ subsets: ["latin"], variable: "--font-bobbin-body" });

export default function CoffeePage() {
  return (
    <div className={`${s.root} ${display.variable} ${body.variable}`}>
      <Bobbin />
    </div>
  );
}
