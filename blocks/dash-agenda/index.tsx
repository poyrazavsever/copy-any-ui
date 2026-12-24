import { Golos_Text } from "next/font/google";
import { Agenda } from "./agenda";
import s from "./dash-agenda.module.css";

const sans = Golos_Text({ subsets: ["latin"], variable: "--font-agenda" });

export default function DashAgendaPage() {
  return (
    <div className={`${s.root} ${sans.variable}`}>
      <Agenda />
    </div>
  );
}
