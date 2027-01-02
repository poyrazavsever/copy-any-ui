"use client";

import s from "./apartment-building.module.css";
import { freeFlats, type KindId, kinds, pounds, sizeOf } from "./flats";
import { useFlat } from "./home";

const words: { id: KindId; src: string; alt: string; text: string }[] = [
  {
    id: "one",
    src: "/blocks/apartment-building/bedroom.webp",
    alt: "A wide bed with orange cushions under a red painting, daylight from the right",
    text: "The bedroom keeps the whole back wall, away from the street.",
  },
  {
    id: "two",
    src: "/blocks/apartment-building/kitchen.webp",
    alt: "A white and oak kitchen with an island and four wooden stools",
    text: "A living room of 32 m² with the kitchen along one side and two windows to the street.",
  },
  {
    id: "three",
    src: "/blocks/apartment-building/living.webp",
    alt: "A long living room with a green sofa, two armchairs and a wooden table",
    text: "Only two, side by side on the top floor. A terrace runs along the whole front, and the end wall has a window too.",
  },
];

export function Kinds() {
  const { pick } = useFlat();
  function show(id: number) {
    pick(id);
    document.getElementById("flats")?.scrollIntoView();
  }
  return (
    <section className={s.kinds} id="kinds" aria-labelledby="kinds-title">
      <h2 id="kinds-title">Three kinds, as wide as they are on the street</h2>
      <div className={s.kindRow}>
        {words.map(({ id, src, alt, text }) => {
          const kind = kinds[id];
          const free = freeFlats.filter((f) => f.kind === kind);
          return (
            <article key={id} style={{ flexGrow: kind.width }}>
              {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
              <img src={src} alt={alt} loading="lazy" />
              <p className={s.ruler}>
                <span>{kind.width.toFixed(1)} m</span>
              </p>
              <h3>
                {kind.name} <span>{sizeOf(kind)} m²</span>
              </h3>
              <p>{text}</p>
              <ul>
                {free.map((f) => (
                  <li key={f.id}>
                    <button type="button" onClick={() => show(f.id)}>
                      <span>Flat {f.id}</span> {pounds(f.price)}
                    </button>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
      <p className={s.small}>
        The photographs show furnished homes elsewhere, for a sense of the rooms. Linnet House is
        still being built.
      </p>
    </section>
  );
}
