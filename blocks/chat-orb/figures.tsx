import type { CSSProperties } from "react";
import type { Figure, Span } from "./answers";
import s from "./chat-orb.module.css";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const inWords = ([from, to]: Span) =>
  to - from === 1 ? months[from] : `${months[from]} to ${months[to - 1]}`;
const css = (vars: Record<string, number>) => vars as CSSProperties;

export function FigureView({ figure, title }: { figure: Figure; title: string }) {
  if (figure.kind === "months")
    return (
      <div className={s.months}>
        <table>
          <caption className={s.srOnly}>{title}</caption>
          <thead>
            <tr>
              <th scope="col">
                <span className={s.srOnly}>Plant</span>
              </th>
              <th scope="col">
                <span className={s.srOnly}>{figure.keys.filter(Boolean).join(", then ")}</span>
                <span className={s.scale} aria-hidden="true">
                  {months.map((m) => (
                    <i key={m}>{m[0]}</i>
                  ))}
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {figure.rows.map((row, i) => (
              <tr key={row.name}>
                <th scope="row">{row.name}</th>
                <td>
                  <span className={s.srOnly}>
                    {inWords(row.first)}
                    {row.later ? `, then ${inWords(row.later)}` : ""}
                  </span>
                  <span className={s.year} aria-hidden="true">
                    {row.later && (
                      <i
                        data-late
                        style={css({ "--a": row.later[0], "--b": row.later[1], "--i": i })}
                      />
                    )}
                    <i style={css({ "--a": row.first[0], "--b": row.first[1], "--i": i })} />
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {figure.keys[1] && (
          <p className={s.legend} aria-hidden="true">
            <span>{figure.keys[0]}</span>
            <span data-late>{figure.keys[1]}</span>
          </p>
        )}
      </div>
    );

  if (figure.kind === "bed")
    return (
      <ul className={s.bed} aria-label="Plan of the bed, from the north side to the south side">
        {figure.crops.map(({ name, plants, box: [x, y, w, h] }, i) => (
          <li
            key={name}
            style={{
              ...css({ "--i": i }),
              gridArea: `${y + 1} / ${x + 1} / span ${h} / span ${w}`,
            }}
          >
            <span>{name}</span>
            <b>{plants} plants</b>
          </li>
        ))}
      </ul>
    );

  return (
    <dl className={s.list}>
      {figure.rows.map((row) => (
        <div key={row.name}>
          <dt>{row.name}</dt>
          <dd>{row.note}</dd>
          <dd>{row.value}</dd>
        </div>
      ))}
      {figure.total && (
        <div data-total>
          <dt>{figure.total[0]}</dt>
          <dd>{figure.total[1]}</dd>
        </div>
      )}
    </dl>
  );
}
