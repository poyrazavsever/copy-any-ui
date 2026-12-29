import { Anek_Latin } from "next/font/google";
import { Hours } from "./hours";

const anek = Anek_Latin({ subsets: ["latin"], axes: ["wdth"] });

export default function OpeningHoursSection() {
  return <Hours font={anek.style.fontFamily} />;
}
