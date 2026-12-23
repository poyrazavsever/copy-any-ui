"use client";

import { X } from "lucide-react";
import {
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import s from "./gallery.module.css";

export interface Photo {
  file: string;
  w: number;
  h: number;
  alt: string;
  title: string;
  note: string;
  x: number;
  y: number;
  size: number;
  m: [number, number, number];
  depth: number;
}

const src = (p: Photo) => `/sections/gallery/${p.file}.jpg`;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Far photos soften and pale; the front half stays crisp. */
const blurOf = (depth: number) => Math.max(0, (0.4 - depth) * 14);

function vars(p: Photo, i: number) {
  return {
    "--x": p.x,
    "--y": p.y,
    "--w": p.size,
    "--mx": p.m[0],
    "--my": p.m[1],
    "--mw": p.m[2],
    "--ratio": `${p.w} / ${p.h}`,
    "--blur": `${blurOf(p.depth)}px`,
    "--fade": p.depth < 0.4 ? 0.5 : 1,
    "--i": i,
    zIndex: p.depth < 0.4 ? 0 : 2 + i,
  } as CSSProperties;
}

export function FloatingGallery({ photos, children }: { photos: Photo[]; children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const thumbs = useRef<(HTMLButtonElement | null)[]>([]);
  const dialog = useRef<HTMLDialogElement>(null);
  const big = useRef<HTMLImageElement>(null);
  const flight = useRef<Animation | null>(null);
  const paused = useRef(false);
  const opened = useRef<number | null>(null);
  const [shown, setShown] = useState<number | null>(null);
  // Splits "is it open" from "which photo is mounted": the photo stays mounted while it flies home.
  const [open, setOpen] = useState(false);

  // Cursor parallax plus a slow idle drift, scaled by each photo's depth.
  useEffect(() => {
    const el = stage.current;
    if (!el || still()) return;
    const target = { x: 0, y: 0 };
    const at = { x: 0, y: 0 };
    let raf = 0;
    let last = 0;
    let clock = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      target.x = (e.clientX / innerWidth) * 2 - 1;
      target.y = (e.clientY / innerHeight) * 2 - 1;
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      if (paused.current) return;
      clock += dt;
      const k = 1 - Math.exp(-dt * 4.5);
      at.x += (target.x - at.x) * k;
      at.y += (target.y - at.y) * k;
      photos.forEach((p, i) => {
        const b = thumbs.current[i];
        if (!b) return;
        const reach = 8 + p.depth * 58;
        const sway = 3 + p.depth * 6;
        const x = -at.x * reach + Math.sin(clock * 0.42 + i * 1.9) * sway;
        const y = -at.y * reach * 0.75 + Math.cos(clock * 0.35 + i * 2.6) * sway;
        b.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      });
    };

    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry?.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    seen.observe(el);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [photos]);

  /** The transform that lays the big image exactly over its thumbnail. */
  const thumbPose = (i: number): Keyframe | null => {
    const from = thumbs.current[i];
    const img = big.current;
    const p = photos[i];
    if (!from || !img || !p) return null;
    const a = from.getBoundingClientRect();
    // offset* ignores transforms, so this is right even in the middle of a flight.
    const frame = img.offsetParent?.getBoundingClientRect();
    if (!frame) return null;
    const cx = frame.left + img.offsetLeft + img.offsetWidth / 2;
    const cy = frame.top + img.offsetTop + img.offsetHeight / 2;
    const k = a.width / img.offsetWidth;
    const radius = Number.parseFloat(getComputedStyle(from).borderTopLeftRadius) || 0;
    return {
      transform: `translate(${a.left + a.width / 2 - cx}px, ${a.top + a.height / 2 - cy}px) scale(${k})`,
      borderRadius: `${radius / k}px`,
      filter: `blur(${blurOf(p.depth) / k}px)`,
    };
  };

  const restPose = () => {
    const img = big.current;
    const radius = img ? getComputedStyle(img).borderTopLeftRadius : "0px";
    return { transform: "translate(0px, 0px) scale(1)", borderRadius: radius, filter: "blur(0px)" };
  };

  /** Fly from wherever the photo is right now, so a close in mid-air simply turns around. */
  const fly = (to: Keyframe, from: Keyframe | null, ms: number, done?: () => void) => {
    const img = big.current;
    if (!img) return;
    let start = from;
    if (!start) {
      const c = getComputedStyle(img);
      start = { transform: c.transform, borderRadius: c.borderTopLeftRadius, filter: c.filter };
      if (c.transform === "none") start.transform = "translate(0px, 0px) scale(1)";
      if (c.filter === "none") start.filter = "blur(0px)";
    }
    flight.current?.cancel();
    const a = img.animate([start, to], {
      duration: still() ? 0 : ms,
      easing: "cubic-bezier(0.22, 1, 0.3, 1)",
      fill: "both",
    });
    flight.current = a;
    a.onfinish = () => done?.();
  };

  const show = (i: number) => {
    if (shown !== null) return;
    paused.current = true;
    setShown(i);
    setOpen(true);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs once per opened photo, after it mounts
  useEffect(() => {
    if (shown === null) {
      // The thumbnail is hidden while its photo is out, so focus goes home only once it is back.
      if (opened.current !== null) thumbs.current[opened.current]?.focus({ preventScroll: true });
      opened.current = null;
      return;
    }
    opened.current = shown;
    dialog.current?.showModal();
    const rest = restPose();
    fly(rest, thumbPose(shown), 780, () => flight.current?.cancel());
  }, [shown]);

  const settle = () => {
    flight.current?.cancel();
    flight.current = null;
    paused.current = false;
    if (dialog.current?.open) dialog.current.close();
    setOpen(false);
    setShown(null);
  };

  const hide = () => {
    if (shown === null || !open) return;
    setOpen(false);
    const home = thumbPose(shown);
    if (home) fly(home, null, 620, settle);
    else settle();
  };

  const onDialogClick = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest("figcaption")) hide();
  };

  const current = shown === null ? null : photos[shown];

  return (
    <div ref={stage} className={s.stage} data-open={open || undefined}>
      <div className={s.copy}>{children}</div>
      <ul className={s.photos}>
        {photos.map((p, i) => (
          <li key={p.file} className={s.item} style={vars(p, i)}>
            <button
              type="button"
              ref={(el) => {
                thumbs.current[i] = el;
              }}
              className={s.thumb}
              data-away={shown === i || undefined}
              aria-label={`Open photo: ${p.title}`}
              onClick={() => show(i)}
            >
              {/* biome-ignore lint/performance/noImgElement: plain <img>, credits in page.tsx */}
              <img src={src(p)} alt={p.alt} width={p.w} height={p.h} draggable={false} />
            </button>
          </li>
        ))}
      </ul>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape and the close button cover the keyboard */}
      <dialog
        ref={dialog}
        className={s.dialog}
        aria-labelledby="gallery-caption"
        data-open={open || undefined}
        onClick={onDialogClick}
        onCancel={(e) => {
          e.preventDefault();
          hide();
        }}
        onClose={() => shown !== null && settle()}
      >
        {current && (
          <figure
            className={s.figure}
            style={{ "--r": current.w / current.h } as CSSProperties}
            key={current.file}
          >
            {/* biome-ignore lint/performance/noImgElement: plain <img>, credits in page.tsx */}
            <img ref={big} src={src(current)} alt={current.alt} className={s.big} />
            <figcaption className={s.caption}>
              <p id="gallery-caption" className={s.captionTitle}>
                {current.title}
              </p>
              <p className={s.captionNote}>{current.note}</p>
              <button type="button" className={s.close} onClick={hide}>
                <X aria-hidden="true" />
                Close
              </button>
            </figcaption>
          </figure>
        )}
      </dialog>
    </div>
  );
}
