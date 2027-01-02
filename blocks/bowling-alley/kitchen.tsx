import s from "./bowling-alley.module.css";
import { FOOD, pounds } from "./data";

function Shake() {
  return (
    <svg className={s.shake} viewBox="0 0 300 560" role="img" aria-label="A tall cherry shake">
      <ellipse cx="172" cy="540" rx="112" ry="13" fill="#8ccdb6" />
      <path d="M176 210L226 12L240 16L192 214Z" fill="#c91c39" />
      <path
        d="M226 12L240 16L236.500 30L222.500 26ZM215 56L229 60L225.500 74L211.500 70ZM204 100L218 104L214.500 118L200.500 114Z"
        fill="#fff"
      />
      <path
        d="M58 196C50 160 78 140 100 142C104 108 142 92 168 108C196 100 222 122 218 148C240 152 252 176 242 196Z"
        fill="#fff"
      />
      <path
        d="M168 108C196 100 222 122 218 148C240 152 252 176 242 196H190C208 176 204 152 184 148C190 130 184 116 168 108Z"
        fill="#d6ece4"
      />
      <path
        d="M126 76C122 46 104 30 82 24"
        fill="none"
        stroke="#1f6f5d"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="130" cy="96" r="25" fill="#c91c39" />
      <path d="M146 77A25 25 0 0 1 113 114A31 31 0 0 0 146 77Z" fill="#a5132d" />
      <path d="M50 190H250L214 476H86Z" fill="#f2a3b0" />
      <path d="M206 190H250L214 476H182Z" fill="#e58496" />
      <path d="M78 206H94L116 460H104Z" fill="#fff" opacity=".65" />
      <rect x="42" y="182" width="216" height="18" rx="9" fill="#fff" />
      <path d="M86 476H214L204 500H96Z" fill="#fff" />
      <path d="M134 500H166V520H134Z" fill="#d6ece4" />
      <path d="M84 540C84 524 110 518 134 518H166C190 518 216 524 216 540Z" fill="#fff" />
      <path d="M166 518C190 518 216 524 216 540H176C184 532 178 522 166 518Z" fill="#d6ece4" />
    </svg>
  );
}

export function Kitchen() {
  return (
    <section className={s.kitchen} id="kitchen" aria-labelledby="kitchen-title">
      <h2 id="kitchen-title">Eat between frames</h2>
      <Shake />
      {FOOD.map((list) => (
        <div key={list.title} className={s.menu}>
          <h3>{list.title}</h3>
          <ul>
            {list.items.map((item) => (
              <li key={item.name}>
                <span>
                  <b>{item.name}</b>
                  {item.note}
                </span>
                <span className={s.price}>{pounds(item.price, true)}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className={s.kitchenNote}>
        Brought to your lane until 22:00. Allergies: tell us before you order, we keep a list for
        every dish.
      </p>
    </section>
  );
}
