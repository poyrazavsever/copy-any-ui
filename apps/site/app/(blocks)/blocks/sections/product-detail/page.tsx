import { Hanken_Grotesk, Italiana } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Product } from "./product";
import s from "./product-detail.module.css";

export const metadata = blockMetadata("sections", "product-detail");

const display = Italiana({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-product-detail-display",
});
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-product-detail-body" });

export default function ProductDetailSection() {
  return (
    <section
      className={`${s.root} ${display.variable} ${body.variable}`}
      aria-labelledby="product-detail-title"
    >
      <Product titleId="product-detail-title" />
    </section>
  );
}
