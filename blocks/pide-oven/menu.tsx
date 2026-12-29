import { Boat } from "./art";
import { Add } from "./basket";
import s from "./pide-oven.module.css";
import { LAHMACUN, PIDES, pounds } from "./shop";
import { Turkish } from "./turkish";

export function Menu() {
  return (
    <section className={s.menu} id="menu" aria-labelledby="menu-title">
      <h2 id="menu-title">Six boats and a round one</h2>
      <ul>
        {PIDES.map((p) => (
          <li key={p.id}>
            <div className={s.what}>
              <h3>
                <Turkish>{p.name}</Turkish>
              </h3>
              <p>{p.inside}</p>
            </div>
            <Boat
              filling={p.id}
              pieces={p.pieces}
              className={s.boat}
              title={`${p.plain} pide from above, cut in ${p.pieces}`}
            />
            <p className={s.cut}>
              Cut in <b>{p.pieces}</b>
            </p>
            <p className={s.price}>{pounds(p.pence)}</p>
            <Add item={{ id: p.id, name: p.name, pence: p.pence, places: 1 }} />
          </li>
        ))}
        <li>
          <div className={s.what}>
            <h3>{LAHMACUN.name}</h3>
            <p>Paper-thin, with spiced mince. Squeeze lemon, add parsley, roll it up.</p>
          </div>
          <svg
            className={s.boat}
            viewBox="0 0 640 192"
            role="img"
            aria-label="Three round lahmacun from above"
          >
            {[30, 230, 430].map((x) => (
              <g key={x}>
                <circle cx={x + 90} cy="99" r="86" fill="#0b3a42" opacity=".2" />
                <use href="#po-lahmacun" x={x} width="180" height="180" />
              </g>
            ))}
          </svg>
          <p className={s.cut}>Left whole</p>
          <p className={s.price}>{pounds(LAHMACUN.pence)}</p>
          <Add item={{ ...LAHMACUN, places: 1 }} />
        </li>
      </ul>
      <p className={s.allergy}>
        Every dough here is wheat, and the flour gets everywhere, so nothing is gluten free. Most
        boats contain milk, two contain egg. Tell us about an allergy before you order. Our meat is
        beef and lamb.
      </p>
    </section>
  );
}
