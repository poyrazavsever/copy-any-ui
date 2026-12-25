import { Anybody } from "next/font/google";
import { Season } from "./season";
import s from "./ticket-stubs.module.css";

const loud = Anybody({ subsets: ["latin"], axes: ["wdth"], variable: "--font-tickets" });

export default function TicketStubsPage() {
  return (
    <main className={`${s.root} ${loud.variable}`}>
      <Season />
    </main>
  );
}
