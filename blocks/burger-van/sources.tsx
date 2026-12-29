import s from "./burger-van.module.css";

const BUN = "#e0962a";
const BROWN = "#3a1d12";

/** One burger pulled apart, a supplier beside every layer. */
export function Sources() {
  return (
    <section className={s.sources} aria-labelledby="sources-title">
      <h2 id="sources-title">Four layers, four addresses</h2>
      <ol>
        <li>
          <svg viewBox="0 0 520 170" aria-hidden="true" focusable="false">
            <path
              d="M20 152 C20 44 130 10 260 10 S500 44 500 152 Q500 166 486 166 H34 Q20 166 20 152 Z"
              fill={BUN}
            />
            <g fill="#fff">
              <ellipse cx={150} cy={78} rx={14} ry={8} transform="rotate(-30 150 78)" />
              <ellipse cx={216} cy={44} rx={14} ry={8} transform="rotate(-12 216 44)" />
              <ellipse cx={262} cy={92} rx={14} ry={8} />
              <ellipse cx={318} cy={48} rx={14} ry={8} transform="rotate(14 318 48)" />
              <ellipse cx={378} cy={88} rx={14} ry={8} transform="rotate(32 378 88)" />
            </g>
          </svg>
          <div>
            <h3>Buns</h3>
            <p>
              Nettle Row Bakery, Stavering. Soft potato buns with sesame, baked at four in the
              morning and on the van by nine.
            </p>
          </div>
        </li>
        <li>
          <svg viewBox="0 0 520 96" aria-hidden="true" focusable="false">
            <path
              d="M40 14 H480 Q504 14 504 36 T482 58 H452 Q440 58 440 70 T420 90 T400 70 T386 58 H250 Q238 58 238 66 T222 82 T206 66 T192 58 H38 Q16 58 16 36 T40 14 Z"
              fill="#c5221c"
            />
          </svg>
          <div>
            <h3>Red sauce</h3>
            <p>
              Our own yard, every Monday. Tomatoes, vinegar, mustard seed and chopped gherkins,
              cooked slowly while the van has its day off.
            </p>
          </div>
        </li>
        <li>
          <svg viewBox="0 0 520 96" aria-hidden="true" focusable="false">
            <path d="M12 16 H508 L496 36 H404 L330 88 L256 36 H24 Z" fill="#f6b91f" />
          </svg>
          <div>
            <h3>Cheese</h3>
            <p>
              Aldercote Dairy, 23 miles north. A young cow’s milk cheese, sliced thin so it melts
              before the beef is done.
            </p>
          </div>
        </li>
        <li>
          <svg viewBox="0 0 520 190" aria-hidden="true" focusable="false">
            <path d="M44 10 H476 Q510 10 510 42 T476 74 H44 Q10 74 10 42 T44 10 Z" fill={BROWN} />
            <path
              d="M34 104 H486 Q500 104 500 118 V132 Q500 180 452 180 H68 Q20 180 20 132 V118 Q20 104 34 104 Z"
              fill={BUN}
            />
          </svg>
          <div>
            <h3>Beef</h3>
            <p>
              Cobb Hill Farm, 11 miles away. Chuck and brisket from their own Hereford cattle,
              minced fresh each morning, salt added on the grill.
            </p>
          </div>
        </li>
      </ol>
    </section>
  );
}
