import { Antonio, Mulish } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { Carousel } from "./carousel";
import s from "./product-carousel.module.css";

export const metadata = blockMetadata("sections", "product-carousel");

const display = Antonio({ subsets: ["latin"], weight: "700", variable: "--font-carousel-display" });
const body = Mulish({ subsets: ["latin"], variable: "--font-carousel-body" });

export default function ProductCarouselSection() {
  return (
    <section
      className={`${s.root} ${display.variable} ${body.variable}`}
      aria-label="Ceramics"
      aria-roledescription="carousel"
    >
      <Carousel />
    </section>
  );
}
