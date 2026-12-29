import { Wix_Madefor_Text } from "next/font/google";
import { Widget } from "./widget";

const text = Wix_Madefor_Text({ subsets: ["latin"], weight: ["400", "500", "600"] });

export default function BookBarberWidgetSection() {
  return <Widget font={text.style.fontFamily} />;
}
