import { Abril_Fatface, Libre_Franklin } from "next/font/google";
import s from "./code-entry.module.css";
import { ComposingStick } from "./composing-stick";

const type = Abril_Fatface({ subsets: ["latin"], weight: "400", variable: "--font-code-type" });
const sans = Libre_Franklin({ subsets: ["latin"], variable: "--font-code-sans" });

export default function CodeEntrySection() {
  return (
    <section className={`${s.root} ${type.variable} ${sans.variable}`} aria-labelledby="code-title">
      <h1 id="code-title" className={s.title}>
        Set the six digits we sent you
      </h1>
      <ComposingStick code="730518" start="730" />
    </section>
  );
}
