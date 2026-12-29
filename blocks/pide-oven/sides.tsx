import { Add } from "./basket";
import s from "./pide-oven.module.css";
import { DRINKS, pounds, SALADS, type Side } from "./shop";

function List({ title, items }: { title: string; items: Side[] }) {
  return (
    <div>
      <h3>{title}</h3>
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <span>
              <b>{i.name}</b>
              <small>{i.note}</small>
            </span>
            <span className={s.sidePrice}>{pounds(i.pence)}</span>
            <Add item={{ id: i.id, name: i.name, pence: i.pence, places: 0 }} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A copper cup of ayran from above, foam to the brim. */
function Cup() {
  return (
    <svg
      className={s.cup}
      viewBox="0 0 600 600"
      role="img"
      aria-label="A copper cup of ayran from above"
    >
      <defs>
        <linearGradient id="po-copper" x1=".2" x2=".8" y2="1">
          <stop stopColor="#f3b184" />
          <stop offset=".5" stopColor="#c96f3d" />
          <stop offset="1" stopColor="#8e421f" />
        </linearGradient>
      </defs>
      <circle cx="300" cy="312" r="286" fill="#0b3a42" opacity=".16" />
      <circle cx="300" cy="300" r="286" fill="url(#po-copper)" />
      <circle cx="300" cy="300" r="258" fill="#8e421f" />
      <circle cx="300" cy="306" r="252" fill="#fffdf6" />
      <path
        d="M62 306A238 238 0 0 1 300 68"
        fill="none"
        stroke="#e5e4d6"
        strokeWidth="18"
        strokeLinecap="round"
      />
      <g fill="#fffdf6" stroke="#dcdccd" strokeWidth="5">
        <circle cx="306" cy="200" r="38" />
        <circle cx="362" cy="156" r="24" />
        <circle cx="366" cy="226" r="28" />
        <circle cx="316" cy="268" r="20" />
        <circle cx="416" cy="192" r="16" />
        <circle cx="398" cy="402" r="32" />
        <circle cx="444" cy="360" r="18" />
        <circle cx="352" cy="440" r="19" />
        <circle cx="410" cy="456" r="13" />
      </g>
    </svg>
  );
}

export function Sides() {
  return (
    <section className={s.sides} aria-labelledby="sides-title">
      <Cup />
      <div className={s.sidesText}>
        <h2 id="sides-title">Something cold next to it</h2>
        <List title="To drink" items={DRINKS} />
        <List title="Salads" items={SALADS} />
      </div>
    </section>
  );
}
