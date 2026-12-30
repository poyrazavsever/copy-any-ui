import { Source_Sans_3, Source_Serif_4 } from "next/font/google";
import { Reviews } from "./reviews";

const serif = Source_Serif_4({ subsets: ["latin"], axes: ["opsz"] });
const sans = Source_Sans_3({ subsets: ["latin"] });

export default function ReviewReplySection() {
  return <Reviews body={sans.style.fontFamily} display={serif.style.fontFamily} />;
}
