import { Archivo } from "next/font/google";
import { Halftone } from "./halftone";
import { Members } from "./members";
import s from "./team-shapes.module.css";

const sans = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-members" });

export default function TeamShapesPage() {
  return (
    <>
      <Halftone />
      <Members className={`${s.root} ${sans.variable}`} />
    </>
  );
}
