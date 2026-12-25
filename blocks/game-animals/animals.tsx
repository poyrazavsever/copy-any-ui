import type { Kind, Rect } from "./boards";
import s from "./game-animals.module.css";

/** Every head is drawn around 0,0 and is about 90 wide. The colours come from data-kind. */
const Ears = ({ kind }: { kind: Kind }) => {
  switch (kind) {
    case "fox":
      return (
        <>
          <path className={s.coat} d="M-37 2 -38-37q0-7 6-4L-6-26M37 2 38-37q0-7-6-4L6-26" />
          <path className={s.dark} d="m-31-15-1-16 12 7zM31-15l1-16-12 7z" />
        </>
      );
    case "rabbit":
      return null;
    case "pig":
      return (
        <path
          className={s.coat}
          d="M-34-10c-8-10-9-20-5-28 1-3 4-3 7-2 9 2 17 7 21 13M34-10c8-10 9-20 5-28-1-3-4-3-7-2-9 2-17 7-21 13"
        />
      );
    case "frog":
      return (
        <>
          <circle className={s.coat} cx="-21" cy="-24" r="15" />
          <circle className={s.coat} cx="21" cy="-24" r="15" />
        </>
      );
    case "chick":
      return <path className={s.line} d="M0-32c0-8-3-12-8-14M1-32c0-9 3-13 9-14M0-32v-10" />;
    case "mouse":
      return (
        <>
          <circle className={s.coat} cx="-29" cy="-22" r="18" />
          <circle className={s.coat} cx="29" cy="-22" r="18" />
          <circle className={s.blush} cx="-29" cy="-22" r="9" />
          <circle className={s.blush} cx="29" cy="-22" r="9" />
        </>
      );
  }
};

const skull: Record<Kind, string> = {
  fox: "M0 36C-14 36-43 22-42 0-40-22-20-31 0-31S40-22 42 0C43 22 14 36 0 36Z",
  rabbit: "M0 36C-24 36-37 22-36 1-35-20-18-33 0-33S35-20 36 1C37 22 24 36 0 36Z",
  pig: "M0 36C-27 36-42 22-41 0-40-20-20-31 0-31S40-20 41 0C42 22 27 36 0 36Z",
  frog: "M0 35C-30 35-45 22-43 4-41-14-22-24 0-24S41-14 43 4C45 22 30 35 0 35Z",
  chick: "M0 36C-25 36-38 21-38 1-38-20-20-33 0-33S38-20 38 1C38 21 25 36 0 36Z",
  mouse: "M0 37C-12 37-37 24-37 2-37-18-18-28 0-28S37-18 37 2C37 24 12 37 0 37Z",
};

const Face = ({ kind }: { kind: Kind }) => {
  switch (kind) {
    case "fox":
      return (
        <>
          <path
            className={s.pale}
            d="M-41 3c13-3 25 2 31 13q5 9 10 9t10-9C16 5 28 0 41 3 40 23 14 34.500 0 34.500S-40 23-41 3Z"
          />
          <ellipse className={s.dark} cy="15" rx="7" ry="5" />
          <path className={s.line} d="M0 20v4m-6 1q3 3 6-1 3 4 6 1" />
        </>
      );
    case "rabbit":
      return (
        <>
          <path
            className={s.coat}
            d="M-14-31c-10-8-24-6-31 7-7 14-6 34 0 42 5 6 13 4 14-4 1-12 0-28 17-45ZM14-31c10-8 24-6 31 7 7 14 6 34 0 42-5 6-13 4-14-4-1-12 0-28-17-45Z"
          />
          <ellipse className={s.pale} cy="19" rx="13" ry="10" />
          <path className={s.dark} d="M-5 10h10q-1 6-5 6t-5-6Z" />
          <path className={s.line} d="M0 16v4m-6 0q3 4 6 0 3 4 6 0" />
        </>
      );
    case "pig":
      return (
        <>
          <ellipse className={s.snout} cy="14" rx="16" ry="11" />
          <path className={s.line} d="M-5 12v4m10-4v4" />
        </>
      );
    case "frog":
      return <path className={s.line} d="M-18 12q18 15 36 0" />;
    case "chick":
      return <path className={s.beak} d="M-10 9Q0-1 10 9 4 19 0 19T-10 9Zm1 0q9 4 18 0" />;
    case "mouse":
      return (
        <>
          <circle className={s.dark} cy="18" r="5.500" />
          <path className={s.thin} d="M-15 18-33 14m18 9-17 3M15 18l18-4M15 23l17 3" />
          <path className={s.line} d="M-5 28q5 3 10 0" />
        </>
      );
  }
};

/** Where the eyes sit, and how far apart. */
const eyes: Record<Kind, [number, number]> = {
  fox: [18, 0],
  rabbit: [16, 2],
  pig: [20, -3],
  frog: [21, -24],
  chick: [18, 0],
  mouse: [15, 3],
};

export function Head({ kind, asleep }: { kind: Kind; asleep: boolean }) {
  const [x, y] = eyes[kind];
  return (
    <g data-kind={kind}>
      <Ears kind={kind} />
      <path className={s.coat} d={skull[kind]} />
      <Face kind={kind} />
      {kind === "frog" || kind === "mouse" ? null : (
        <path className={s.cheek} d={`M${-x - 9} ${y + 12}h.1M${x + 9} ${y + 12}h.1`} />
      )}
      {asleep ? (
        <path className={s.line} d={`M${-x - 7} ${y}q7 7 14 0M${x - 7} ${y}q7 7 14 0`} />
      ) : (
        <g className={s.eyes}>
          <path className={s.eye} d={`M${-x} ${y - 1}v2M${x} ${y - 1}v2`} />
          <path className={s.glint} d={`M${-x + 2} ${y - 3}h.1M${x + 2} ${y - 3}h.1`} />
        </g>
      )}
    </g>
  );
}

/** How an animal lies in a bed: head at one end, back or tummy with the number, tail at the other. */
export function lie({ h, w }: Pick<Rect, "h" | "w">) {
  const W = w * 100;
  const H = h * 100;
  const tall = h > w;
  const thick = Math.min(W, H) - 24;
  const thin = thick < 80;
  const scale = 0.7 + ((thick - 76) / 100) * 0.5;
  const near = 16 + 45 * scale;
  const head = tall
    ? { x: W / 2, y: near }
    : { x: near, y: thin ? H / 2 + 6 : H - 24 - 36 * scale };
  // The room for the body: a little air at the sides, more at the front lip.
  const box = tall
    ? { l: thin ? 19 : 26, t: head.y, r: W - (thin ? 19 : 26), b: H - 26 }
    : {
        l: w === h ? 27 : head.x - 6 * scale,
        t: thin ? 16 : 22,
        r: W - (thin ? 16 : 22),
        b: H - 23,
      };
  const number = tall
    ? { x: W / 2, y: head.y + 40 * scale + (box.b - head.y - 40 * scale) * (thin ? 0.42 : 0.46) }
    : thin
      ? { x: (head.x + 44 * scale + box.r) / 2 - 3, y: H / 2 - 2 }
      : {
          x: box.l + (box.r - box.l) * (w === h ? 0.62 : 0.6),
          y: box.t + (box.b - box.t) * (w === h ? 0.24 : 0.3),
        };
  return { tall, thin, scale, head, box, number };
}

/** On its side: a low neck, a high back, a round behind. */
const loaf = (l: number, t: number, r: number, b: number, neck: number) => {
  const m = l + (r - l) * 0.58;
  const h = b - t;
  return (
    `M${l + 34} ${b}Q${l} ${b} ${l} ${b - 34}V${neck}C${l + (m - l) * 0.35} ${neck - (neck - t) * 0.75} ${m - (m - l) * 0.45} ${t} ${m} ${t}` +
    `C${m + (r - m) * 0.62} ${t} ${r} ${t + h * 0.22} ${r} ${t + h * 0.58}` +
    `C${r} ${b - h * 0.08} ${r - (r - m) * 0.3} ${b} ${m + (r - m) * 0.3} ${b}Z`
  );
};

/** Flat on its tummy: narrow at the shoulders, wide at the hips. */
const pear = (l: number, t: number, r: number, b: number, slim: number) => {
  const c = (l + r) / 2;
  const hip = t + (b - t) * 0.66;
  const half = (r - l) / 2;
  const top = half * slim;
  return (
    `M${c - top} ${t}C${c - top} ${t + (hip - t) * 0.5} ${l} ${hip - (hip - t) * 0.4} ${l} ${hip}` +
    `C${l} ${b - (b - hip) * 0.2} ${c - half * 0.6} ${b} ${c} ${b}` +
    `S${r} ${b - (b - hip) * 0.2} ${r} ${hip}C${r} ${hip - (hip - t) * 0.4} ${c + top} ${t + (hip - t) * 0.5} ${c + top} ${t}Z`
  );
};

/** Tails end at 0,0 on the behind and sweep to the left. */
const Tail = ({ kind, x, y, k }: { kind: Kind; x: number; y: number; k: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {kind === "fox" && (
      <>
        <path
          className={s.coat}
          d="M4-40C22-20 18 8-10 11c-24 3-44 0-58-13 16 1 26-5 36-12 11-8 22-10 32-26Z"
        />
        <path className={s.pale} d="M-64-1c14 0 23-5 32-11q-3 11 5 21C-45 10-56 7-64-1Z" />
      </>
    )}
    {kind === "rabbit" && (
      <path
        className={s.puff}
        d="M-10-16a11 11 0 0 1 18-2 11 11 0 0 1 7 18A11 11 0 0 1 0 13a11 11 0 0 1-17-8 11 11 0 0 1 7-21Z"
      />
    )}
    {kind === "pig" && <path className={s.line} d="M6-26c-14 2-16-14-6-17s15 12 3 15-24-4-21-17" />}
    {kind === "frog" && (
      <path className={s.coat} d="M6-46c14 20 10 52-14 54h-40q-9 0-9-7t9-7h12C-50-26-26-54-4-52" />
    )}
    {kind === "chick" && (
      <path className={s.coat} d="M-8-52c14-10 24-6 21 3 9 0 11 9 3 14 5 7-1 14-12 11" />
    )}
    {kind === "mouse" && <path className={s.line} d="M-8 2C16 6 20-14 8-24s-8-22 6-26" />}
  </g>
);

export function Body({ kind, rect }: { kind: Kind; rect: Pick<Rect, "h" | "w"> }) {
  const { tall, thin, scale, head, box } = lie(rect);
  const { l, t, r, b } = box;
  const square = rect.w === rect.h;
  const paw = 8.5 * scale;
  if (tall) {
    const c = (l + r) / 2;
    const half = (r - l) / 2;
    const foot = half * (thin ? 0.3 : 0.27);
    const toes = kind === "chick" ? s.beak : s.tummy;
    return (
      <g className={s.breath}>
        {kind === "frog" &&
          !thin &&
          [-1, 1].map((e) => (
            <ellipse
              key={e}
              className={s.tummy}
              cx={c + e * half * 0.7}
              cy={b - half * 0.7}
              rx={half * 0.32}
              ry={half * 0.68}
              transform={`rotate(${e * -10} ${c + e * half * 0.7} ${b - half * 0.7})`}
            />
          ))}
        <ellipse className={toes} cx={c - half * 0.5} cy={b - 1} rx={foot} ry={foot * 0.62} />
        <ellipse className={toes} cx={c + half * 0.5} cy={b - 1} rx={foot} ry={foot * 0.62} />
        <path
          className={s.tummy}
          d={pear(
            l + (kind === "frog" && !thin ? 14 : 0),
            t,
            r - (kind === "frog" && !thin ? 14 : 0),
            b - 4,
            thin ? 0.82 : 0.6,
          )}
        />
        {kind === "mouse" && (
          <path
            className={s.line}
            d={`M${c + half * 0.3} ${b - 7}C${c + half * 1.25} ${b + 6} ${c + half * 1.2} ${b - half * 1.1} ${c + half * 0.72} ${b - half * 0.95}`}
          />
        )}
        {kind !== "frog" && kind !== "chick" && kind !== "mouse" && (
          <Tail
            kind={kind}
            x={c + (kind === "rabbit" ? 0 : half * 0.55)}
            y={b - 10 * scale}
            k={thin ? 0.5 : scale * 0.8}
          />
        )}
        {kind === "chick" ? (
          [-1, 1].map((e) => (
            <ellipse
              key={e}
              className={s.coat}
              cx={c + e * half * 0.72}
              cy={head.y + 42 * scale + half * 0.46}
              rx={half * 0.17}
              ry={half * 0.5}
              transform={`rotate(${e * -14} ${c + e * half * 0.72} ${head.y + 42 * scale})`}
            />
          ))
        ) : (
          <>
            <circle className={s.tummy} cx={c - 23 * scale} cy={head.y + 35 * scale} r={paw} />
            <circle className={s.tummy} cx={c + 23 * scale} cy={head.y + 35 * scale} r={paw} />
          </>
        )}
      </g>
    );
  }
  const R = (b - t) * 0.42;
  // These two lay the tail or the leg in front, the others stick theirs out behind.
  const sweeps = kind === "fox" || kind === "frog";
  return (
    <g className={s.breath}>
      {!sweeps && (
        <Tail
          kind={kind}
          x={r - (kind === "chick" ? 4 : 8) * scale}
          y={b - (thin ? 14 : 24)}
          k={thin ? 0.6 : scale}
        />
      )}
      <path
        className={s.tummy}
        d={loaf(
          l,
          t,
          r - (sweeps ? 0 : 12 * scale),
          b,
          square ? t + (b - t) * 0.52 : head.y - 14 * scale,
        )}
      />
      {!thin && kind !== "frog" && kind !== "chick" && (
        <path
          className={s.line}
          d={`M${r - R * 1.55} ${b - 2}C${r - R * 1.95} ${b - R * 0.8} ${r - R * 1.1} ${b - R * 1.35} ${r - R * 0.62} ${b - R * 0.98}`}
        />
      )}
      {kind === "chick" && !thin && (
        <path
          className={s.coat}
          d={`M${r - R * 2.1} ${b - R * 0.85}q${R * 0.7} ${-R * 0.25} ${R * 1.3} ${R * 0.05}q${-R * 0.1} ${R * 0.6} ${-R * 0.7} ${R * 0.6}t${-R * 0.6} ${-R * 0.65}Z`}
        />
      )}
      {sweeps && (
        <Tail kind={kind} x={r - 16 * scale} y={b - 7 * scale} k={thin ? 0.55 : scale * 0.95} />
      )}
      <circle className={s.tummy} cx={head.x + 40 * scale} cy={b - paw + 2} r={paw} />
    </g>
  );
}
