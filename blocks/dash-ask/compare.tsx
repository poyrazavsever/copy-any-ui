import type { CSSProperties } from "react";
import s from "./dash-ask.module.css";
import { PIECES, type Piece, type PieceId, pounds } from "./data";
import { KeepButton } from "./pieces";

const LINES: { name: string; of: (p: Piece) => number; unit: string }[] = [
  { name: "Width", of: (p) => p.width, unit: " cm" },
  { name: "Depth", of: (p) => p.depth, unit: " cm" },
  { name: "Seat height", of: (p) => p.seat, unit: " cm" },
  { name: "Price", of: (p) => p.price, unit: "" },
];

export function Compare({ pieces }: { pieces: [PieceId, PieceId] }) {
  const [a, b] = pieces.map((id) => PIECES[id]);
  const widest = Math.max(a.width, b.width);
  const tell = (n: number, unit: string) => (unit ? `${n}${unit}` : pounds(n));

  return (
    <div className={s.compare}>
      {pieces.map((id, i) => (
        <div className={`${s.rise} ${s.rival}`} data-side={i ? "right" : "left"} key={id}>
          <img
            alt={PIECES[id].what}
            src={PIECES[id].picture}
            style={{ "--size": PIECES[id].width / widest } as CSSProperties}
          />
          <h3>{PIECES[id].name}</h3>
          <p>{PIECES[id].trait}</p>
          <KeepButton id={id} />
        </div>
      ))}
      <table className={s.rise}>
        <caption className={s.hidden}>
          {a.name} and {b.name} side by side
        </caption>
        <thead className={s.hidden}>
          <tr>
            <th scope="col">{a.name}</th>
            <th scope="col">Measure</th>
            <th scope="col">{b.name}</th>
          </tr>
        </thead>
        <tbody>
          {LINES.map(({ name, of, unit }) => (
            <tr key={name}>
              <td data-less={of(a) < of(b) || undefined}>{tell(of(a), unit)}</td>
              <th scope="row">{name}</th>
              <td data-less={of(b) < of(a) || undefined}>{tell(of(b), unit)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
