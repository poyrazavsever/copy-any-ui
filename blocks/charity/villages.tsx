"use client";

import { ArrowUpRight } from "lucide-react";
import s from "./charity.module.css";

const villages = [
  {
    name: "Carrick Mill",
    photo: "handpump",
    alt: "A hand pump with a bucket hung on its spout",
    text: "The handle moves and nothing comes. We think the lowest valve has gone.",
    needs: "Seals and a foot valve",
    sum: 45,
  },
  {
    name: "Lower Sallow",
    photo: "winch",
    alt: "A stone well under a wooden frame",
    text: "Sound walls and a rotten lid. It has to close before the lambs are out.",
    needs: "An oak lid with hinges",
    sum: 90,
  },
  {
    name: "Hob’s Ford",
    photo: "bucket",
    alt: "A wooden bucket hanging from a rope",
    text: "Good water at nineteen metres, and a rope nobody trusts any more.",
    needs: "Rope, bucket and bearings",
    sum: 320,
  },
];

export function Villages() {
  return (
    <section className={s.villages} id="villages" aria-labelledby="villages-title">
      <h2 id="villages-title">Next on the van</h2>
      <ul>
        {villages.map((v) => (
          <li key={v.name}>
            {/* biome-ignore lint/a11y/useValidAnchor: it does navigate, and hands the sum over on the way */}
            <a
              href="#give"
              onClick={() => dispatchEvent(new CustomEvent("wellmend:give", { detail: v.sum }))}
            >
              <h3>
                {v.name}
                <ArrowUpRight aria-hidden="true" />
              </h3>
              <span className={s.shot}>
                {/* biome-ignore lint/performance/noImgElement: fixed local asset */}
                <img
                  src={`/blocks/charity/${v.photo}.webp`}
                  width={760}
                  height={920}
                  alt={v.alt}
                  loading="lazy"
                />
              </span>
              <span className={s.story}>{v.text}</span>
              <span className={s.needs}>
                {v.needs}
                <b>£{v.sum}</b>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
