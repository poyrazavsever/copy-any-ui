import type { ReactNode } from "react";
import s from "./dash-site-plan.module.css";
import { partDone, type Spans } from "./plan";

const STUDS = Array.from({ length: 11 }, (_, i) => 72 + i * 25);
const LOWER = STUDS.filter((x) => x !== 122 && x !== 147 && x !== 297);
const UPPER = STUDS.filter((x) => x !== 122 && x !== 272);
const BOARDS = Array.from({ length: 12 }, (_, i) => 148 + i * 15.5);
const STAIR = `M170 326${Array.from({ length: 8 }, () => "v-11.9h11.5").join("")}v10L188 326Z`;

/** The house cut open. Every piece belongs to a job and appears when it is built. */
export function House({ spans, week, label }: { spans: Spans; week: number; label: string }) {
  const part = (id: string) => partDone(spans[id], week);
  /** Piece `i` of `n` of a job. */
  const piece = (id: string, i: number, n: number, shape: ReactNode, key?: string) => (
    <g
      className={s.piece}
      data-built={part(id) > 0 && part(id) * n >= i + 0.5}
      key={key ?? `${id}${i}`}
      style={{ transitionDelay: `${i * 22}ms` }}
    >
      {shape}
    </g>
  );

  return (
    <svg aria-label={label} className={s.house} role="img" viewBox="14 -6 372 400">
      <rect className={s.earth} height="400" width="800" x="-200" y="330" />
      {piece("dig", 0, 2, <path className={s.trench} d="M50 329H350L338 378H62Z" />)}
      {piece("dig", 1, 2, <path className={s.drain} d="M322 388H700v-6H322Z" />)}
      {piece(
        "base",
        2,
        3,
        <>
          <path className={s.earth} d="M49 330H351L339 379H61Z" />
          <rect className={s.concrete} height="14" width="268" x="66" y="326" />
        </>,
      )}
      {piece(
        "base",
        0,
        3,
        <path
          className={s.concrete}
          d="M62 358H96V378H62ZM304 358H338V378H304ZM183 358H217V378H183Z"
        />,
      )}
      {piece(
        "base",
        1,
        3,
        <path
          className={s.concrete}
          d="M70 338H88V360H70ZM312 338H330V360H312ZM191 338H209V360H191Z"
        />,
      )}

      {LOWER.map((x, i) =>
        piece("lower", i, 10, <rect className={s.wood} height="83" width="6" x={x} y="243" />),
      )}
      {piece("lower", 8, 10, <path className={s.woodDeep} d="M72 238H328V244H72Z" />)}
      {piece(
        "upper",
        0,
        12,
        <path className={s.wood} d="M72 231H196V243H72ZM262 231H328V243H262Z" />,
      )}
      {piece("upper", 1, 12, <path className={s.woodDeep} d={STAIR} />)}
      {UPPER.map((x, i) =>
        piece("upper", i + 2, 12, <rect className={s.wood} height="81" width="6" x={x} y="150" />),
      )}
      {piece("upper", 11, 12, <path className={s.woodDeep} d="M72 148H328V154H72Z" />)}

      {piece("walls", 0, 3, <rect className={s.lining} height="82" width="246" x="77" y="244" />)}
      {piece("walls", 1, 3, <rect className={s.lining} height="77" width="246" x="77" y="154" />)}
      {piece("walls", 2, 3, <path className={s.lining} d="M76 148L200 62L324 148Z" />)}
      {piece(
        "paint",
        0,
        3,
        <path className={s.painted} d="M77 244H323V326H77ZM77 154H323V231H77Z" />,
      )}
      {part("walls") > 0 &&
        piece("upper", 1, 12, <path className={s.woodDeep} d={STAIR} />, "stair")}

      {piece(
        "windows",
        0,
        4,
        <g className={s.window}>
          <rect height="66" width="62" x="106" y="258" />
          <path d="M137 258V324" />
        </g>,
      )}
      {piece(
        "windows",
        1,
        4,
        <g className={s.window}>
          <rect height="34" width="38" x="280" y="256" />
        </g>,
      )}
      {piece(
        "windows",
        2,
        4,
        <g className={s.window}>
          <rect height="42" width="42" x="104" y="166" />
          <path d="M125 166V208" />
        </g>,
      )}
      {piece(
        "windows",
        3,
        4,
        <g className={s.window}>
          <rect height="34" width="42" x="254" y="166" />
          <path d="M275 166V200" />
        </g>,
      )}

      {piece("rafters", 0, 4, <path className={s.wood} d="M48 167L200 60V74L48 181Z" />)}
      {piece("rafters", 1, 4, <path className={s.wood} d="M352 167L200 60V74L352 181Z" />)}
      {piece(
        "rafters",
        2,
        4,
        <path
          className={s.woodDeep}
          d="M197 74H203V148H197ZM140 113H146V148H140ZM254 113H260V148H254Z"
        />,
      )}
      {piece("rafters", 3, 4, <path className={s.woodDeep} d="M140 106H260V112H140Z" />)}
      {piece("roof", 0, 3, <path className={s.slate} d="M40 163L120 107V116L40 172Z" />)}
      {piece(
        "roof",
        1,
        3,
        <path className={s.slate} d="M120 107L200 51L280 107V116L200 60L120 116Z" />,
      )}
      {piece("roof", 2, 3, <path className={s.slate} d="M360 163L280 107V116L360 172Z" />)}

      {BOARDS.map((y, i) =>
        piece(
          "cladding",
          11 - i,
          12,
          <path className={s.cladding} d={`M64 ${y}h8v14h-8ZM328 ${y}h8v14h-8Z`} />,
        ),
      )}

      {piece("power", 0, 3, <path className={s.wire} d="M190 244V262M222 154V172M88 154V231" />)}
      {piece(
        "power",
        1,
        3,
        <path className={s.lamp} d="M180 272a10 10 0 0 1 20 0ZM212 182a10 10 0 0 1 20 0Z" />,
      )}
      {piece("power", 2, 3, <rect className={s.slate} height="16" width="10" x="84" y="280" />)}
      {piece("water", 0, 4, <path className={s.pipe} d="M318 326V216H300" />)}
      {piece("water", 1, 4, <path className={s.slate} d="M24 296H56V330H24Z" />)}
      {piece("water", 1, 4, <circle className={s.fan} cx="40" cy="313" r="10" />, "fan")}
      {piece("water", 2, 4, <path className={s.slate} d="M106 214H144V227H106Z" />)}
      {piece("kitchen", 0, 3, <path className={s.slate} d="M268 300H318V326H268Z" />)}
      {piece("kitchen", 1, 3, <path className={s.woodDeep} d="M264 296H319V301H264Z" />)}
      {piece(
        "kitchen",
        2,
        3,
        <path className={s.bath} d="M262 208H314V216Q314 229 301 229H275Q262 229 262 216Z" />,
      )}
      {piece(
        "paint",
        1,
        3,
        <path
          className={s.woodDeep}
          d="M77 322H323V327H77ZM77 228H196V232H77ZM262 228H323V232H262Z"
        />,
      )}
      {piece(
        "paint",
        2,
        3,
        <path className={s.glow} d="M180 272H200L214 322H166ZM212 182H232L246 228H198Z" />,
      )}
    </svg>
  );
}
