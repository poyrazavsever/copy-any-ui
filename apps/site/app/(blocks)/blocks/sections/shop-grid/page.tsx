import type { Metadata } from "next";
import { Urbanist } from "next/font/google";
import { Shop } from "./shop";
import s from "./shop-grid.module.css";

export const metadata: Metadata = { title: "Chair catalogue" };

const urbanist = Urbanist({ subsets: ["latin"], variable: "--font-shop-grid" });

export default function ShopGridSection() {
  return (
    <section className={`${s.root} ${urbanist.variable}`} aria-labelledby="shop-grid-title">
      <Shop title={<h2 id="shop-grid-title">Things to sit on</h2>} />
    </section>
  );
}
