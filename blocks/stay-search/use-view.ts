import {
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { WORLD } from "./map";

type View = { x: number; y: number; zoom: number };
type Size = { width: number; height: number };

const MAX_ZOOM = 4;
export const WHOLE: View = { x: 800, y: 585, zoom: 1 };

const scaleOf = (size: Size, zoom: number) =>
  Math.max(size.width / WORLD.width, size.height / WORLD.height) * zoom;

/** Never shows anything beyond the edge of the drawing. */
const keep = (v: View, size: Size): View => {
  const zoom = Math.min(MAX_ZOOM, Math.max(1, v.zoom));
  const scale = scaleOf(size, zoom);
  const halfX = size.width / 2 / scale;
  const halfY = size.height / 2 / scale;
  return {
    zoom,
    x: Math.min(WORLD.width - halfX, Math.max(halfX, v.x)),
    y: Math.min(WORLD.height - halfY, Math.max(halfY, v.y)),
  };
};

/** Moving and zooming the map with mouse, fingers, wheel and keys. */
export function useView(box: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState<Size>({ width: 1000, height: 828 });
  const [view, setView] = useState<View>(WHOLE);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const glide = useRef(0);

  const at = keep(view, size);
  const scale = scaleOf(size, at.zoom);
  const now = useRef({ at, size });
  now.current = { at, size };

  /** Zooms while the point under the finger stays where it is. */
  const zoomAt = useCallback(
    (by: number, point: { x: number; y: number }) =>
      setView((v) => {
        const frame = now.current.size;
        const old = keep(v, frame);
        const zoom = Math.min(MAX_ZOOM, Math.max(1, old.zoom * by));
        const a = scaleOf(frame, old.zoom);
        const b = scaleOf(frame, zoom);
        const dx = point.x - frame.width / 2;
        const dy = point.y - frame.height / 2;
        return keep({ zoom, x: old.x + dx / a - dx / b, y: old.y + dy / a - dy / b }, frame);
      }),
    [],
  );

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setSize({ width: el.clientWidth || 1, height: el.clientHeight || 1 });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      cancelAnimationFrame(glide.current);
      const frame = el.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0016), {
        x: e.clientX - frame.left,
        y: e.clientY - frame.top,
      });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      watch.disconnect();
      el.removeEventListener("wheel", wheel);
      cancelAnimationFrame(glide.current);
    };
  }, [box, zoomAt]);

  const go = (to: View) => {
    cancelAnimationFrame(glide.current);
    const end = keep(to, now.current.size);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setView(end);
      return;
    }
    const from = now.current.at;
    const start = performance.now();
    const step = (time: number) => {
      const t = Math.min(1, Math.max(0, (time - start) / 420));
      const k = 1 - (1 - t) ** 3;
      setView({
        x: from.x + (end.x - from.x) * k,
        y: from.y + (end.y - from.y) * k,
        zoom: from.zoom + (end.zoom - from.zoom) * k,
      });
      if (t < 1) glide.current = requestAnimationFrame(step);
    };
    glide.current = requestAnimationFrame(step);
  };

  const pan = (dx: number, dy: number) =>
    setView((v) => {
      const old = keep(v, now.current.size);
      const k = scaleOf(now.current.size, old.zoom);
      return keep({ ...old, x: old.x - dx / k, y: old.y - dy / k }, now.current.size);
    });

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    cancelAnimationFrame(glide.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
  };
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const all = fingers.current;
    const old = all.get(e.pointerId);
    if (!old) return;
    const to = { x: e.clientX, y: e.clientY };
    const other = [...all].find(([id]) => id !== e.pointerId)?.[1];
    all.set(e.pointerId, to);
    if (!other) {
      pan(to.x - old.x, to.y - old.y);
      return;
    }
    const frame = e.currentTarget.getBoundingClientRect();
    const before = Math.hypot(old.x - other.x, old.y - other.y) || 1;
    pan((to.x - old.x) / 2, (to.y - old.y) / 2);
    zoomAt(Math.hypot(to.x - other.x, to.y - other.y) / before, {
      x: (to.x + other.x) / 2 - frame.left,
      y: (to.y + other.y) / 2 - frame.top,
    });
  };
  const onPointerUp = (e: PointerEvent<HTMLElement>) => fingers.current.delete(e.pointerId);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget) return;
    const step = 90 / scale;
    const moves: Record<string, View> = {
      ArrowLeft: { ...at, x: at.x - step },
      ArrowRight: { ...at, x: at.x + step },
      ArrowUp: { ...at, y: at.y - step },
      ArrowDown: { ...at, y: at.y + step },
      "+": { ...at, zoom: at.zoom * 1.5 },
      "=": { ...at, zoom: at.zoom * 1.5 },
      "-": { ...at, zoom: at.zoom / 1.5 },
      "0": WHOLE,
    };
    const to = moves[e.key];
    if (!to) return;
    e.preventDefault();
    go(to);
  };

  const left = size.width / 2 - at.x * scale;
  const top = size.height / 2 - at.y * scale;
  return {
    zoom: at.zoom,
    atMost: at.zoom >= MAX_ZOOM,
    transform: `translate(${left.toFixed(2)}px, ${top.toFixed(2)}px) scale(${scale.toFixed(4)})`,
    /** From the drawing to the screen. */
    place: (x: number, y: number) => ({
      x: left + x * scale,
      y: top + y * scale,
    }),
    sees: (x: number, y: number) => {
      const sx = left + x * scale;
      const sy = top + y * scale;
      return sx >= 0 && sy >= 0 && sx <= size.width && sy <= size.height;
    },
    zoomBy: (by: number) => go({ ...at, zoom: at.zoom * by }),
    showAll: () => go(WHOLE),
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onKeyDown,
    },
  };
}
