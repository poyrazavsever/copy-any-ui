"use client";

import { useKitchen } from "./kitchen";
import { matches, pounds, sauces, shapeNames } from "./menu";
import s from "./pasta-bar.module.css";

/** Five shapes, the sauce that holds best to each, and why. */
export function Matches() {
  const { change } = useKitchen();
  return (
    <ul className={s.matches}>
      {matches.map(({ shape, sauce, why, src }) => (
        <li key={shape}>
          <h3>{shapeNames[shape]}</h3>
          {/* biome-ignore lint/performance/noImgElement: a plain local webp, sized by hand */}
          <img src={src} alt="" width={960} height={640} loading="lazy" />
          <div>
            <h4>{sauces[sauce].name}</h4>
            <p>{why}</p>
            {/* biome-ignore lint/a11y/useValidAnchor: it goes to the bowl and fills it on the way */}
            <a href="#bowl" onClick={() => change({ shape, sauce })}>
              Have it for {pounds(sauces[sauce].price)}
              <span className={s.hidden}>
                : {shapeNames[shape]} with {sauces[sauce].name}
              </span>
            </a>
          </div>
        </li>
      ))}
    </ul>
  );
}
