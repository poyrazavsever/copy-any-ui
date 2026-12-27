import type { ReactNode } from "react";
import s from "./tea-house.module.css";
import { teaById, teaColour } from "./teas";

/** Everything on the plates is drawn from above in a 300 box; the plate itself is a circle of 140. */
const crumpet = (
  <>
    <circle cx="150" cy="152" r="78" fill="#b8732f" />
    <circle cx="150" cy="148" r="77" fill="#dca457" />
    <circle cx="150" cy="148" r="66" fill="#efc987" />
    {[
      [112, 118, 4],
      [130, 104, 3],
      [152, 98, 4],
      [176, 108, 3],
      [194, 126, 4],
      [203, 150, 3],
      [196, 174, 4],
      [176, 192, 3],
      [152, 200, 4],
      [126, 192, 3],
      [106, 172, 4],
      [98, 146, 3],
      [122, 138, 3],
      [118, 160, 3],
      [136, 178, 3],
      [160, 182, 3],
      [184, 158, 3],
      [178, 136, 3],
    ].map(([x, y, r]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#b97e38" />
    ))}
    <path
      d="M116 130C126 112 160 108 180 124S196 160 184 172S150 192 132 180S106 150 116 130Z"
      fill="#f8dc7c"
      opacity=".75"
    />
    <path d="M130 128L166 120L176 152L140 162Z" fill="#fff0ad" />
    <path d="M140 162L176 152L177 160L141 170Z" fill="#e8c55c" />
  </>
);
const rice = (
  <>
    <path
      d="M150 78C164 78 172 90 182 108L212 162C222 182 212 204 190 204H110C88 204 78 182 88 162L118 108C128 90 136 78 150 78Z"
      fill="#cfd8cf"
    />
    <path
      d="M150 74C164 74 172 86 182 104L212 158C222 178 212 198 190 198H110C88 198 78 178 88 158L118 104C128 86 136 74 150 74Z"
      fill="#fff"
    />
    {[
      [140, 96, 20],
      [160, 108, -30],
      [126, 126, 50],
      [174, 132, 10],
      [108, 158, -20],
      [194, 162, 40],
      [146, 118, 80],
      [100, 180, 15],
      [200, 184, -15],
    ].map(([x, y, a]) => (
      <ellipse
        key={`${x}-${y}`}
        cx={x}
        cy={y}
        rx="6"
        ry="2.600"
        fill="#e6ece6"
        transform={`rotate(${a} ${x} ${y})`}
      />
    ))}
    <path d="M118 150H182V198H118Z" fill="#17352b" />
    <path d="M118 150H182V155H118Z" fill="#2b5143" />
    <circle cx="150" cy="128" r="13" fill="#b12d3c" />
    <path
      d="M142 124Q148 118 155 120"
      stroke="#e58a8d"
      strokeWidth="3"
      strokeLinecap="round"
      fill="none"
    />
  </>
);
const shortbread = (
  <>
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${112 + i * 38} ${176 - i * 26}) rotate(${-14 + i * 15})`}>
        <circle cy="5" r="43" fill="#b98436" />
        <path
          d={`${Array.from({ length: 16 }, (_, k) => {
            const p = (n: number, r: number) =>
              `${(Math.cos((n / 16) * Math.PI * 2) * r).toFixed(1)} ${(Math.sin((n / 16) * Math.PI * 2) * r).toFixed(1)}`;
            return `${k ? "" : `M${p(0, 41)}`}Q${p(k + 0.5, 50)} ${p(k + 1, 41)}`;
          }).join("")}Z`}
          fill="#f0cd85"
        />
        <circle r="33" fill="none" stroke="#dcae5a" strokeWidth="2" />
        <path
          d="M-12 -8L-4 -12M8 -14L14 -8M-14 8L-8 13M4 6L12 4M-2 18L6 19"
          stroke="#e4b62c"
          strokeWidth="3.500"
          strokeLinecap="round"
        />
      </g>
    ))}
  </>
);
const tart = (
  <>
    <path d="M78 176L214 108C232 128 236 164 222 190Z" fill="#6d3e1d" transform="translate(0 8)" />
    <path d="M78 176L214 108C232 128 236 164 222 190Z" fill="#c98e4e" />
    <path d="M92 173L207 116C221 134 224 160 213 182Z" fill="#3a1a10" />
    <path d="M110 168L200 124C206 131 210 139 211 147Z" fill="#5a2d1d" />
    {[
      [166, 160, 10],
      [178, 150, 50],
      [186, 166, -20],
      [152, 164, 70],
      [196, 156, 30],
      [174, 168, 0],
    ].map(([x, y, a]) => (
      <rect
        key={`${x}-${y}`}
        x={x}
        y={y}
        width="6"
        height="3"
        rx="1"
        fill="#fff"
        transform={`rotate(${a} ${x} ${y})`}
      />
    ))}
  </>
);

const dishes: { name: string; price: string; tea: string; why: string; art: ReactNode }[] = [
  {
    name: "Crumpet, salted butter",
    price: "£5",
    tea: "assam",
    why: "Malt wants butter.",
    art: crumpet,
  },
  {
    name: "Rice ball, pickled plum",
    price: "£6",
    tea: "sencha",
    why: "Salt makes it sweeter.",
    art: rice,
  },
  {
    name: "Lemon shortbread",
    price: "£4",
    tea: "darjeeling",
    why: "Sharp meets muscat.",
    art: shortbread,
  },
  { name: "Dark chocolate tart", price: "£7", tea: "pu-erh", why: "Two kinds of deep.", art: tart },
];

export function Food() {
  return (
    <section className={s.food} id="food" aria-labelledby="food-title">
      <h2 id="food-title">Something next to it</h2>
      <ul>
        {dishes.map((d) => {
          const tea = teaById(d.tea);
          return (
            <li key={d.name}>
              <svg viewBox="0 0 380 300" aria-hidden="true">
                <circle cx="150" cy="158" r="138" fill="#9fbcae" opacity=".45" />
                <circle cx="150" cy="150" r="140" fill="#fbfdfb" />
                <circle cx="150" cy="150" r="118" fill="none" stroke="#e4ece7" strokeWidth="2" />
                <g transform="translate(150 150) scale(1.25) translate(-150 -145)">{d.art}</g>
                <circle cx="314" cy="74" r="60" fill="#9fbcae" opacity=".45" />
                <circle cx="314" cy="68" r="60" fill="#fbfdfb" />
                <circle cx="314" cy="68" r="51" fill={teaColour(tea, 0.85)} />
                <circle
                  cx="314"
                  cy="68"
                  r="51"
                  fill="none"
                  stroke={teaColour(tea, 1.3)}
                  strokeOpacity=".6"
                  strokeWidth="3"
                />
                <path
                  d="M280 48A40 40 0 0 1 304 29"
                  fill="none"
                  stroke="#fff"
                  strokeOpacity=".7"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
              <h3>
                {d.name} <span>{d.price}</span>
              </h3>
              <p>
                With {tea.name}. {d.why}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
