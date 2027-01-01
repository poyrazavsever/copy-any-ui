import { Check, Mail, MessageSquare } from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./dash-posts.module.css";
import {
  CLOSE,
  channelOf,
  clock,
  DAYS,
  FIRST_DATE,
  isQuiet,
  LAST,
  nameOf,
  OPEN,
  type Post,
  QUIET,
  settle,
  TILE,
  tooNear,
  when,
} from "./data";

const HOURS = CLOSE - OPEN;
const share = (hours: number) => `${(hours / HOURS) * 100}%`;
type Drag = { id: number; x: number; y: number; day: number; time: number };

export function Board({
  posts,
  open,
  held,
  day,
  onDay,
  onOpen,
  onPlace,
}: {
  posts: Post[];
  open: number | null;
  held: number | null;
  day: number;
  onDay: (day: number) => void;
  onOpen: (id: number) => void;
  onPlace: (id: number, day: number, time: number) => void;
}) {
  const board = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const start = useRef<{ x: number; y: number; id: number; at: number; lifted: boolean } | null>(
    null,
  );
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  const justDragged = useRef(false);

  /** While a tile is in the air the others already make room for it. */
  const live = drag
    ? posts.map((p) => (p.id === drag.id ? { ...p, day: drag.day, time: drag.time } : p))
    : posts;
  const places = settle(live, drag?.id ?? held);
  const resting = settle(posts, held);

  // A lifted tile must not scroll the page on a touch screen.
  useEffect(() => {
    const el = board.current;
    const hold = (e: TouchEvent) => start.current?.lifted && e.preventDefault();
    el?.addEventListener("touchmove", hold, { passive: false });
    return () => {
      el?.removeEventListener("touchmove", hold);
      clearTimeout(wait.current);
    };
  }, []);

  const down = (e: PointerEvent<HTMLButtonElement>, p: Post) => {
    if (e.button) return;
    justDragged.current = false;
    const tile = e.currentTarget;
    const { pointerId, clientX, clientY } = e;
    start.current = { x: clientX, y: clientY, id: p.id, at: resting.get(p.id) ?? 0, lifted: false };
    const lift = () => {
      if (!start.current) return;
      start.current.lifted = true;
      tile.setPointerCapture(pointerId);
      setDrag({ id: p.id, x: 0, y: 0, day: p.day, time: p.time });
    };
    if (e.pointerType === "touch") wait.current = setTimeout(lift, 260);
  };
  const move = (e: PointerEvent<HTMLButtonElement>, p: Post) => {
    const from = start.current;
    const box = board.current;
    if (!from || !box) return;
    const x = e.clientX - from.x;
    const y = e.clientY - from.y;
    if (!from.lifted) {
      if (Math.hypot(x, y) < 5) return;
      if (e.pointerType === "touch") return end();
      from.lifted = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    const days = Number(getComputedStyle(box).getPropertyValue("--days"));
    const wide = box.clientWidth / days;
    const high = box.clientHeight / HOURS;
    const time = Math.round((OPEN + from.at + y / high) * 2) / 2;
    setDrag({
      id: p.id,
      x: days === 1 ? 0 : x,
      y,
      day: days === 1 ? p.day : Math.max(0, Math.min(6, p.day + Math.round(x / wide))),
      time: Math.max(OPEN, Math.min(LAST, time)),
    });
  };
  function end() {
    clearTimeout(wait.current);
    start.current = null;
    setDrag(null);
  }
  const up = () => {
    if (drag) {
      justDragged.current = true;
      onPlace(drag.id, drag.day, drag.time);
    }
    end();
  };
  const keys = (e: KeyboardEvent, p: Post) => {
    if (e.key === "Escape" && drag) return end();
    const step = {
      ArrowUp: [0, -0.5],
      ArrowDown: [0, 0.5],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
    }[e.key];
    if (!step) return;
    e.preventDefault();
    onPlace(
      p.id,
      Math.max(0, Math.min(6, p.day + step[0])),
      Math.max(OPEN, Math.min(LAST, p.time + step[1])),
    );
  };

  return (
    <section className={s.week} aria-label="The week">
      <p id="posts-how" className={s.hidden}>
        Drag a post to another day or hour, or use the arrow keys.
      </p>
      <ol className={s.days}>
        {DAYS.map((d, i) => (
          <li key={d} data-over={drag?.day === i}>
            <span>
              {d} <b>{FIRST_DATE + i}</b>
            </span>
            <button type="button" aria-pressed={day === i} onClick={() => onDay(i)}>
              {d} <b>{FIRST_DATE + i}</b>
              <i>{posts.filter((p) => p.day === i).length}</i>
            </button>
          </li>
        ))}
      </ol>
      <div className={s.hours} aria-hidden="true">
        {Array.from({ length: HOURS / 2 }, (_, i) => OPEN + i * 2).map((h) => (
          <span key={h} style={{ top: share(h - OPEN) }}>
            {h}:00
          </span>
        ))}
      </div>
      <div className={s.board} ref={board} data-drag={Boolean(drag)}>
        <div className={s.lanes} aria-hidden="true">
          {DAYS.map((d, i) => (
            <span key={d} data-over={drag?.day === i} />
          ))}
          <i style={{ top: 0, height: share(QUIET.until - OPEN) }}>Quiet hours</i>
          <i style={{ top: share(QUIET.from - OPEN), bottom: 0 }} />
        </div>
        {posts.map((p) => {
          const air = drag?.id === p.id ? drag : null;
          const now = air ? { ...p, day: air.day, time: air.time } : p;
          const near = tooNear(now, live).length > 0;
          const spot = {
            "--day": air ? p.day : now.day,
            "--at": air ? resting.get(p.id) : places.get(p.id),
            "--high": TILE,
            "--hours": HOURS,
            "--dx": `${air?.x ?? 0}px`,
            "--dy": `${air?.y ?? 0}px`,
          } as CSSProperties;
          return (
            <button
              key={p.id}
              type="button"
              className={s.tile}
              style={spot}
              data-air={Boolean(air)}
              data-held={held === p.id}
              data-away={p.day !== day}
              data-ready={p.ready}
              data-channel={p.channel}
              aria-pressed={open === p.id}
              aria-describedby="posts-how"
              aria-label={`${when(now)}, ${channelOf(p.channel).label}: ${nameOf(p)}${p.ready ? ", ready" : ", not ready"}${near ? ", less than an hour from another post" : ""}`}
              onPointerDown={(e) => down(e, p)}
              onPointerMove={(e) => move(e, p)}
              onPointerUp={up}
              onPointerCancel={end}
              onKeyDown={(e) => keys(e, p)}
              onClick={() => {
                if (justDragged.current) justDragged.current = false;
                else onOpen(p.id);
              }}
            >
              <span className={s.face}>
                {p.picture ? (
                  // biome-ignore lint/performance/noImgElement: the block runs without next/image
                  <img src={p.picture} alt="" draggable={false} />
                ) : (
                  <span>{p.text || "Empty post"}</span>
                )}
              </span>
              <span className={s.foot} data-near={near} data-quiet={isQuiet(now.time)}>
                {clock(now.time)}
                {p.channel === "letter" && <Mail aria-hidden="true" />}
                {p.channel === "short" && p.picture && <MessageSquare aria-hidden="true" />}
                {p.ready && <Check aria-hidden="true" />}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
