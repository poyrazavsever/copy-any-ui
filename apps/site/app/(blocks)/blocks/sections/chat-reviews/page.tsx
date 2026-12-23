import { Figtree } from "next/font/google";
import { blockMetadata } from "@/lib/seo";
import s from "./chat-reviews.module.css";
import { Thread } from "./thread";

export const metadata = blockMetadata("sections", "chat-reviews");

const sans = Figtree({ subsets: ["latin"], variable: "--font-chat-reviews" });

export default function ChatReviewsSection() {
  return (
    <section className={`${s.root} ${sans.variable}`} aria-labelledby="chat-reviews-title">
      <h2 id="chat-reviews-title" className={s.srOnly}>
        Ask people who own a Ferris sofa
      </h2>
      <Thread />
    </section>
  );
}
