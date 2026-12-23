import { Host_Grotesk } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import { ReviewPile } from "./review-pile";
import s from "./reviews-wall.module.css";

export const metadata = blockMetadata("sections", "reviews-wall");

const grotesk = Host_Grotesk({ subsets: ["latin"], variable: "--font-reviews" });

export default function ReviewsWallSection() {
  return (
    <section className={`${s.root} ${grotesk.variable}`} aria-labelledby="reviews-title">
      <h2 id="reviews-title" className={s.title}>
        Moved in, no regrets
      </h2>
      <ReviewPile />
    </section>
  );
}
