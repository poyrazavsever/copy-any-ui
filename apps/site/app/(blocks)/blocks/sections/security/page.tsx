import { Albert_Sans, Archivo } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Guard } from "./guard";
import s from "./security.module.css";

export const metadata = blockMetadata("sections", "security");

// Archivo at its widest setting stands in for the extended grotesque of the reference.
const display = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-security-display",
});
const body = Albert_Sans({ subsets: ["latin"], variable: "--font-security-body" });

export default function SecuritySection() {
  return (
    <section
      className={`${s.root} ${display.variable} ${body.variable}`}
      aria-labelledby="security-title"
    >
      <Guard>
        <h2 id="security-title" className={s.title}>
          Let people in. Keep bots&nbsp;out.
        </h2>
        <p className={s.intro}>
          Gatehouse looks at every request before your app does. Your visitors never notice it.
        </p>
      </Guard>
    </section>
  );
}
