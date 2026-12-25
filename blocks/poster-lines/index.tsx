import { Gloock, Host_Grotesk } from "next/font/google";
import { Poster } from "./poster";
import s from "./poster-lines.module.css";

// A heavy serif as large as the window allows for the words, a quiet grotesque for the notes.
const serif = Gloock({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-poster-lines-display",
});
const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-poster-lines" });

export default function PosterLinesPage() {
  return (
    <main className={`${s.root} ${serif.variable} ${sans.variable}`}>
      <Poster />
    </main>
  );
}
