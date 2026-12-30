import { Encode_Sans } from "next/font/google";
import { Finder } from "./finder";

const encode = Encode_Sans({ subsets: ["latin"], axes: ["wdth"] });

export default function FindBranchSection() {
  return <Finder font={encode.style.fontFamily} />;
}
