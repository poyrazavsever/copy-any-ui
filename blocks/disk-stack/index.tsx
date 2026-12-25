import { Archivo, VT323 } from "next/font/google";
import s from "./disk-stack.module.css";
import { DiskStack } from "./stack";

const grotesk = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-disks" });
const terminal = VT323({ subsets: ["latin"], weight: "400", variable: "--font-disks-screen" });

export default function DiskStackPage() {
  return (
    <main className={`${s.root} ${grotesk.variable} ${terminal.variable}`}>
      <header className={s.head}>
        <h1 className={s.title}>Every Oddtape release, on disk</h1>
        <p className={s.lead}>Pull one out and push it into the drive to read what changed.</p>
      </header>
      <DiskStack />
    </main>
  );
}
