import { Bricolage_Grotesque, Figtree } from "next/font/google";
import { Product } from "./product";
import s from "./product-jar.module.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
  variable: "--font-jar-display",
});
const body = Figtree({ subsets: ["latin"], variable: "--font-jar-body" });

export default function ProductJarPage() {
  return (
    <main className={`${s.root} ${display.variable} ${body.variable}`}>
      <Product />
    </main>
  );
}
