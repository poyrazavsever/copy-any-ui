import { Bricolage_Grotesque } from "next/font/google";
import s from "./footer-sun.module.css";
import { Shore } from "./shore";

const face = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-sun",
});

export default function FooterSunPage() {
  return (
    <footer id="top" className={`${s.root} ${face.variable}`}>
      <Shore />
    </footer>
  );
}
