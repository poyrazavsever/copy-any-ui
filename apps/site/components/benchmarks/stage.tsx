"use client";

import { ArrowUpRight, Monitor, MousePointerClick, RotateCw, Smartphone, X } from "lucide-react";
import Image from "next/image";
import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";
import type { Build, Shot } from "@/lib/benchmarks";
import { cn } from "@/lib/utils";

type Device = "desktop" | "phone";

const ring =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sky)]";

/**
 * The finished sites, running in a browser window and a phone. Until one is pressed, the wheel
 * still moves the page, so nobody gets stuck in a frame on the way past.
 */
export function Stage({ builds, site, tip }: { builds: Build[]; site: string; tip: string }) {
  const [key, setKey] = useState(builds[0]?.key);
  const [device, setDevice] = useState<Device | null>(null);
  const [near, setNear] = useState(false);
  const [round, setRound] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const build = builds.find((b) => b.key === key) ?? builds[0];

  // The sites load when the stage is about to be seen, not with the page.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) setNear(true);
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Whatever is in use sits fully on the screen.
  useEffect(() => {
    if (!device) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scene.current?.scrollIntoView({ block: "start", behavior: calm ? "instant" : "smooth" });
    const away = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setDevice(null);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDevice(null);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [device]);

  if (!build) return null;
  const url = `/benchmarks/live/${build.live}`;
  const frame = (which: Device) => ({
    id: `${build.key}-${round}`,
    url,
    near,
    active: device === which,
    onUse: () => setDevice(which),
    onLeave: () => setDevice(null),
    title: `${site}, ${build.name}, on a ${which === "phone" ? "phone" : "desktop"}`,
  });

  return (
    <div ref={root}>
      <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-x-8 gap-y-4 px-5">
        <fieldset className="grid min-w-0 max-sm:w-full sm:flex sm:gap-7">
          <legend className="sr-only">Which build</legend>
          {builds.map((b) => (
            <button
              key={b.key}
              type="button"
              aria-pressed={b.key === build.key}
              onClick={() => {
                setKey(b.key);
                setDevice(null);
              }}
              className={cn(
                "relative flex min-h-11 items-center gap-2.5 py-2 text-left text-[17px] tracking-[-0.01em] transition-colors",
                ring,
                b.key === build.key ? "text-white" : "text-white/55 hover:text-white/85",
              )}
            >
              <span
                className={cn(
                  "size-2.5 shrink-0 rounded-full transition-transform duration-300",
                  b.key === build.key ? "scale-100" : "scale-60",
                )}
                style={{ background: b.stage[1] }}
              />
              {b.name}
            </button>
          ))}
        </fieldset>
        <div className="flex items-center gap-2">
          {(["desktop", "phone"] as const).map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={device === d}
              aria-label={`Use the ${d}`}
              onClick={() => setDevice(device === d ? null : d)}
              className={cn(
                "grid size-11 place-items-center rounded-full transition-colors",
                ring,
                device === d ? "bg-white text-[var(--ink)]" : "bg-white/10 hover:bg-white/20",
              )}
            >
              {d === "desktop" ? (
                <Monitor className="size-4.5" />
              ) : (
                <Smartphone className="size-4.5" />
              )}
            </button>
          ))}
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className={cn(
              "ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white/10 px-4 text-[15px] transition-colors hover:bg-white/20",
              ring,
            )}
          >
            Open <span className="max-sm:sr-only">the site</span>
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>
      </div>

      <div
        ref={scene}
        className="@container-size relative mx-2 mt-5 scroll-mt-24 md:scroll-mt-18 h-[min(84svh,62rem)] min-h-[34rem] overflow-clip rounded-2xl sm:mx-4"
        style={{ background: build.stage[0] }}
      >
        {/* The light behind the window, in the colour of the site on show. */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background: `radial-gradient(70% 90% at 22% 0%, ${build.stage[1]}, transparent 70%), radial-gradient(60% 80% at 100% 100%, ${build.stage[2]}, transparent 70%)`,
          }}
        />

        <div
          className={cn(
            "absolute top-1/2 left-1/2 w-[min(100cqw-1.5rem,(100cqh-7rem)*1.6)] transition-[scale,opacity,filter] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
            device === "phone" && "opacity-35 blur-[6px]",
            device === "phone"
              ? "-translate-x-1/2 -translate-y-1/2 scale-[0.94]"
              : "-translate-x-1/2 -translate-y-1/2",
            device !== "desktop" && "max-md:pointer-events-none max-md:invisible max-md:opacity-0",
          )}
        >
          <div className="overflow-hidden rounded-xl bg-[#16181d] shadow-[0_40px_90px_-20px_rgb(0_0_0/0.65),0_0_0_1px_rgb(255_255_255/0.12)]">
            <div className="grid h-11 grid-cols-[1fr_minmax(0,9rem)_1fr] sm:grid-cols-[1fr_minmax(0,20rem)_1fr] items-center px-4">
              <span className="flex gap-2" aria-hidden>
                <i className="size-3 rounded-full bg-[#ff5f57]" />
                <i className="size-3 rounded-full bg-[#febc2e]" />
                <i className="size-3 rounded-full bg-[#28c840]" />
              </span>
              <span className="truncate rounded-md bg-white/8 px-3 py-1 text-center text-[13px] text-white/75">
                {site}
              </span>
              <button
                type="button"
                onClick={() => setRound(round + 1)}
                aria-label="Start this site again"
                className={cn(
                  "ml-auto grid size-9 place-items-center rounded-md text-white/65 hover:bg-white/10 hover:text-white",
                  ring,
                )}
              >
                <RotateCw className="size-4" />
              </button>
            </div>
            <LiveFrame
              {...frame("desktop")}
              key={`d-${build.key}`}
              width={1440}
              height={900}
              poster={build.desktop}
            />
          </div>
        </div>

        <div
          className={cn(
            "absolute top-1/2 left-1/2 aspect-[410/864] h-[min(100cqh-3rem,(100cqw-3rem)*2.1)] transition-[translate,scale,visibility] duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none",
            "-translate-x-1/2 -translate-y-1/2",
            device === null &&
              "md:translate-x-[calc(50cqw-81%-1.5rem)] md:translate-y-[calc(50cqh-81%-1.25rem)] md:scale-[0.62]",
            device === "desktop" &&
              "invisible translate-y-[60cqh] md:translate-x-[calc(50cqw-81%-1.5rem)] md:scale-[0.62]",
          )}
        >
          <div className="h-full overflow-hidden rounded-[13%/6.2%] bg-black p-[2.4%] shadow-[0_40px_80px_-10px_rgb(0_0_0/0.7),0_0_0_1px_rgb(255_255_255/0.22),inset_0_0_0_2px_rgb(255_255_255/0.08)]">
            <Screen>
              <LiveFrame
                {...frame("phone")}
                key={`p-${build.key}`}
                width={390}
                height={796}
                poster={build.phone}
                compact
              />
            </Screen>
          </div>
        </div>

        {device && (
          <button
            type="button"
            onClick={() => setDevice(null)}
            aria-label="Step back from the site"
            className={cn(
              "absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80",
              ring,
            )}
          >
            <X className="size-5" />
          </button>
        )}
      </div>
      <p className="mx-auto mt-5 max-w-7xl px-5 text-white/65">
        {build.setup} <span className="text-white">{build.key === builds[0]?.key ? tip : ""}</span>
      </p>
    </div>
  );
}

/** The glass of the phone: a status bar above the site, so the camera covers nothing. */
function Screen({ children }: { children: ReactNode }) {
  return (
    <div className="@container flex h-full flex-col overflow-hidden rounded-[11.5%/5.5%] bg-black">
      <div
        aria-hidden
        className="relative flex h-[12.3cqw] shrink-0 items-center justify-between px-[8cqw] text-[4cqw] font-medium text-white"
      >
        18:00
        <span className="absolute left-1/2 h-[7.6cqw] w-[29cqw] -translate-x-1/2 rounded-full bg-[#101114]" />
        <span className="h-[3.2cqw] w-[6.6cqw] rounded-[1cqw] border border-white/60 p-px">
          <i className="block h-full w-4/5 rounded-[0.6cqw] bg-white" />
        </span>
      </div>
      {children}
    </div>
  );
}

interface LiveFrameProps {
  id: string;
  url: string;
  title: string;
  width: number;
  height: number;
  poster: Shot;
  near: boolean;
  active: boolean;
  compact?: boolean;
  onUse: () => void;
  onLeave: () => void;
}

/** One running site, laid out at a real screen size and scaled to fit, with a scrollbar of ours. */
function LiveFrame({ id, url, title, width, height, poster, ...p }: LiveFrameProps) {
  const box = useRef<HTMLDivElement>(null);
  const iframe = useRef<HTMLIFrameElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState<string | null>(null);
  const { active, onLeave } = p;

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() =>
      el.style.setProperty("--fit", String(el.clientWidth / width)),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);

  useEffect(() => {
    if (active) iframe.current?.focus({ preventScroll: true });
  }, [active]);

  const place = () => {
    const page = iframe.current?.contentDocument?.scrollingElement;
    if (!page || !thumb.current) return;
    const part = page.clientHeight / page.scrollHeight;
    const size = Math.max(part, 0.08);
    const at = page.scrollTop / Math.max(1, page.scrollHeight - page.clientHeight);
    thumb.current.style.height = `${size * 100}%`;
    thumb.current.style.top = `${at * (1 - size) * 100}%`;
    thumb.current.hidden = part > 0.995;
  };

  const loaded = () => {
    const win = iframe.current?.contentWindow;
    const doc = iframe.current?.contentDocument;
    if (!win || !doc?.body) return;
    const style = doc.createElement("style");
    style.textContent = "html{scrollbar-width:none}html::-webkit-scrollbar{display:none}";
    doc.head.append(style);
    win.addEventListener("scroll", place, { passive: true });
    win.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !e.defaultPrevented) onLeave();
    });
    new ResizeObserver(place).observe(doc.body);
    place();
    setReady(id);
  };

  const drag = (e: PointerEvent<HTMLDivElement>) => {
    const track = e.currentTarget;
    const page = iframe.current?.contentDocument?.scrollingElement;
    if (!page || !thumb.current) return;
    e.preventDefault();
    track.setPointerCapture(e.pointerId);
    const bar = thumb.current.getBoundingClientRect();
    const inside = e.clientY >= bar.top && e.clientY <= bar.bottom;
    const grip = inside ? e.clientY - bar.top : bar.height / 2;
    const move = (y: number) => {
      const t = track.getBoundingClientRect();
      const at = (y - grip - t.top) / Math.max(1, t.height - bar.height);
      page.scrollTo({ top: at * (page.scrollHeight - page.clientHeight), behavior: "instant" });
    };
    move(e.clientY);
    const onMove = (m: globalThis.PointerEvent) => move(m.clientY);
    const stop = () => {
      track.removeEventListener("pointermove", onMove);
      track.removeEventListener("pointerup", stop);
      track.removeEventListener("pointercancel", stop);
    };
    track.addEventListener("pointermove", onMove);
    track.addEventListener("pointerup", stop);
    track.addEventListener("pointercancel", stop);
  };

  return (
    <div
      ref={box}
      className="group/frame relative w-full shrink-0 overflow-hidden bg-[#16181d]"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <Image
        src={poster.src}
        width={poster.width}
        height={poster.height}
        alt=""
        className="absolute inset-x-0 top-0 h-auto w-full"
        unoptimized
        loading="eager"
      />
      {p.near && (
        <iframe
          key={id}
          ref={iframe}
          src={url}
          title={title}
          onLoad={loaded}
          // Not `inert`: Chromium then keeps sending the wheel to the page after it is lifted.
          tabIndex={active ? 0 : -1}
          aria-hidden={!active}
          className={cn(
            "absolute top-0 left-0 origin-top-left scale-(--fit) border-0 bg-white transition-opacity duration-500",
            ready === id ? "opacity-100" : "opacity-0",
          )}
          style={{ width, height }}
        />
      )}
      <div
        aria-hidden
        onPointerDown={drag}
        className={cn(
          "group/bar absolute inset-y-1 right-0 z-10 w-3.5 touch-none transition-opacity duration-300",
          active ? "opacity-100" : "pointer-events-none opacity-0",
          p.compact && "w-2.5",
        )}
      >
        <div
          ref={thumb}
          className={cn(
            "absolute right-[3px] w-1.5 rounded-full bg-black/55 shadow-[0_0_0_1px_rgb(255_255_255/0.45)] transition-[width] group-hover/bar:w-2",
            p.compact && "w-1 group-hover/bar:w-1.5",
          )}
        />
      </div>
      {!active && (
        <button
          type="button"
          onClick={p.onUse}
          aria-label={`Try it: ${title}`}
          className="group/use absolute inset-0 grid cursor-pointer place-items-end justify-center pb-[7%] focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-[var(--sky)]"
        >
          <span
            className={cn(
              "inline-flex items-center gap-2 rounded-full bg-[#0b0d12]/90 px-5 py-3 text-base text-white shadow-lg transition-transform duration-300 group-hover/use:scale-105 group-active/use:scale-95",
              p.compact &&
                "md:px-7 md:py-4 md:text-2xl md:opacity-0 md:transition-[opacity,scale] md:group-hover/use:opacity-100 md:group-focus-visible/use:opacity-100",
            )}
          >
            <MousePointerClick className={cn("size-4.5", p.compact && "md:size-6")} aria-hidden />
            Try it
          </span>
        </button>
      )}
    </div>
  );
}
