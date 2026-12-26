import { Literata, Sofia_Sans_Semi_Condensed } from "next/font/google";
import s from "./inbox-holes.module.css";
import { Room } from "./room";

const display = Sofia_Sans_Semi_Condensed({ subsets: ["latin"], variable: "--font-post-sans" });
const letter = Literata({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-post-letter",
});

export default function InboxHolesSection() {
  return (
    <main className={`${s.root} ${display.variable} ${letter.variable}`}>
      <Room />
    </main>
  );
}
