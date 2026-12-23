"use client";

import { useRef, useState } from "react";
import s from "./vet.module.css";

const SERVICES = [
  {
    name: "Vaccinations",
    bone: "Jabs",
    text: "Yearly boosters, and the first course for anyone new in the house.",
    more: "£48 with a full check-up. The nurse does the talking, somebody else does the biscuit, and most dogs miss the needle entirely.",
    src: "s-jabs",
    alt: "A sandy puppy with soft ears",
  },
  {
    name: "Blood tests and scans",
    bone: "Scans",
    text: "Done here, read here, explained the same afternoon.",
    more: "Bloods £62, ultrasound £140. We have our own lab bench, so you go home knowing rather than waiting for a call.",
    src: "s-tests",
    alt: "A Siamese cat looking to the side",
  },
  {
    name: "Teeth",
    bone: "Teeth",
    text: "Cleaning, X-rays, and the odd extraction when it has to be.",
    more: "From £210, asleep and warm throughout. Bad breath is usually a sore tooth, so mention it.",
    src: "s-teeth",
    alt: "A black and white dog showing its teeth in a wide grin",
  },
  {
    name: "Operations",
    bone: "Stitches",
    text: "Neutering, lumps, knees. One vet stays from first sleep to first wag.",
    more: "Neutering from £160. You can bring a blanket that smells of home, and we ring you the minute they wake up.",
    src: "s-surgery",
    alt: "A small black and tan dog resting its chin",
  },
  {
    name: "Coats and claws",
    bone: "Claws",
    text: "Mats, burrs, nails and the fur between the toes.",
    more: "Claws £14, no appointment. A full untangle takes an hour and costs £45. We will not judge the state of it.",
    src: "s-coat",
    alt: "A curly golden dog with hair falling over its eyes",
  },
];

const Bone = () => (
  <svg viewBox="0 0 160 62" preserveAspectRatio="none" aria-hidden="true">
    <path d="M31 14C31 5 24 1 17 2 8 3 4 11 7 19c-7 4-8 20 0 24-3 8 1 16 10 17 7 1 14-3 14-12 0-3 2-4 5-4h88c3 0 5 1 5 4 0 9 7 13 14 12 9-1 13-9 10-17 8-4 7-20 0-24 3-8-1-16-10-17-7-1-14 3-14 12 0 3-2 4-5 4H36c-3 0-5-1-5-4Z" />
  </svg>
);

export function Services() {
  const [open, setOpen] = useState(1);
  const list = useRef<HTMLUListElement>(null);

  /** The pet trots in with its picture: four steps, each with a small hop. */
  const walk = (index: number) => {
    const photo = list.current?.children[index]?.querySelector("figure");
    if (!photo || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const steps = 5;
    const frames = Array.from({ length: steps * 2 + 1 }, (_, i) => ({
      transform: `translate(${-120 * (1 - i / (steps * 2)) ** 1.4}%, ${i % 2 ? -9 : 0}px) rotate(${i === steps * 2 ? 0 : i % 4 < 2 ? -2.5 : 2.5}deg)`,
      easing: i % 2 ? "ease-in" : "ease-out",
    }));
    photo.animate(frames, { duration: 1000 });
  };
  const show = (index: number) => {
    const next = open === index ? -1 : index;
    setOpen(next);
    if (next >= 0) walk(next);
  };
  const fetchBone = (index: number) => {
    if (open !== index) show(index);
    list.current?.children[index]?.querySelector("button")?.focus({ preventScroll: true });
    list.current?.children[index]?.scrollIntoView({ block: "center" });
  };

  return (
    <>
      <div className={s.better}>
        <span aria-hidden="true">all better</span>
        <ul aria-label="Jump to a service">
          {SERVICES.map(({ bone, name }, i) => (
            <li key={bone}>
              <button type="button" onClick={() => fetchBone(i)} aria-label={name}>
                <Bone />
                <b>{bone}</b>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <h2 id="services-title">What usually brings them in, and what it costs</h2>
      <ul className={s.rows} ref={list}>
        {SERVICES.map(({ name, text, more, src, alt }, i) => {
          const on = open === i;
          return (
            <li key={name} data-open={on}>
              <div className={s.thumb}>
                <figure>
                  {/* biome-ignore lint/performance/noImgElement: a block is one file with plain images */}
                  <img
                    src={`/blocks/vet/${src}.webp`}
                    alt={on ? alt : ""}
                    width={560}
                    height={460}
                  />
                </figure>
              </div>
              <div className={s.row}>
                <h3>{name}</h3>
                <p>{text}</p>
                <div className={s.more} id={`service-${src}`} inert={!on}>
                  <p>{more}</p>
                </div>
              </div>
              <button
                type="button"
                aria-expanded={on}
                aria-controls={`service-${src}`}
                aria-label={`${name}: ${on ? "close" : "read more"}`}
                onClick={() => show(i)}
              >
                {on ? "Close" : "Read more"}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
