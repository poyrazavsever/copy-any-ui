import { Bitter, Outfit } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Greengage } from "./greengage";
import s from "./grocer.module.css";

export const metadata = blockMetadata("pages", "grocer");

const display = Bitter({ subsets: ["latin"], variable: "--font-greengage-display" });
const body = Outfit({ subsets: ["latin"], variable: "--font-greengage-body" });

export default function GrocerPage() {
  return (
    <div className={`${s.root} ${display.variable} ${body.variable}`}>
      <Greengage />
    </div>
  );
}
