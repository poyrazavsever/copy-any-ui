import { Urbanist } from "next/font/google";
import s from "./bento-tools.module.css";
import { Tiles } from "./tiles";

const thin = Urbanist({ subsets: ["latin"], variable: "--font-tools" });

export default function BentoToolsPage() {
  return (
    <main className={`${s.root} ${thin.variable}`}>
      <Tiles />
    </main>
  );
}
