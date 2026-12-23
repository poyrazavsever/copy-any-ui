import type { Metadata } from "next";
import { Albert_Sans, Urbanist } from "next/font/google";
import { Fairlead } from "./fairlead";
import s from "./logistics.module.css";

export const metadata: Metadata = { title: "Fairlead · Landing pages" };

const display = Urbanist({ subsets: ["latin"], variable: "--font-fairlead-display" });
const body = Albert_Sans({ subsets: ["latin"], variable: "--font-fairlead-body" });

/*
 * Photos: Wikimedia Commons, colour graded, other companies' marks painted out.
 * hero, horizon, sea: "CMA CGM Seine au port du Havre" (CC0), mirrored, hull lettered for this page.
 * yard: "Roberts Bank Superport aerial view 2014" (public domain).
 * wake: "Container ships President Truman and President Kennedy" (public domain).
 * cranes: "Ship Empire" (CC0).
 */
export default function LogisticsPage() {
  return (
    <div className={`${s.root} ${display.variable} ${body.variable}`}>
      <Fairlead />
    </div>
  );
}
