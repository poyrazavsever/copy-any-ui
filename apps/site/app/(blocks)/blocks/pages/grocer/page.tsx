import type { Metadata } from "next";
import { Bitter, Outfit } from "next/font/google";
import { Greengage } from "./greengage";
import s from "./grocer.module.css";

export const metadata: Metadata = { title: "Greengage · Landing pages" };

const display = Bitter({ subsets: ["latin"], variable: "--font-greengage-display" });
const body = Outfit({ subsets: ["latin"], variable: "--font-greengage-body" });

export default function GrocerPage() {
  return (
    <div className={`${s.root} ${display.variable} ${body.variable}`}>
      <Greengage />
    </div>
  );
}
