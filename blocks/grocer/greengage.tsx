"use client";

import { ArrowLeft, ArrowRight, Check, Menu, Minus, Plus, ShoppingBasket, X } from "lucide-react";
import { type FormEvent, type MouseEvent, useEffect, useRef, useState } from "react";
import { Around } from "./around";
import {
  type Box,
  boxes,
  growers,
  heap,
  type Kind,
  kinds,
  type Product,
  pounds,
  products,
  size,
} from "./data";
import s from "./grocer.module.css";

const nav = [
  ["Shop", "#shop"],
  ["This week", "#week"],
  ["Farm box", "#box"],
  ["Growers", "#growers"],
];

/** Where things land in the crate: x and lift as parts of the crate width, angle. */
const slots = [
  [0.27, 0.1, -14],
  [0.6, 0.11, 18],
  [0.44, 0.15, 6],
  [0.78, 0.13, -20],
  [0.16, 0.16, 24],
  [0.52, 0.23, -28],
  [0.34, 0.25, 40],
  [0.69, 0.24, 12],
  [0.44, 0.32, -10],
];

const Planks = ({ word }: { word?: string }) => (
  <svg className={s.planks} viewBox="0 0 400 130" preserveAspectRatio="none" aria-hidden="true">
    <path className={s.woodDark} d="M6 0h26v130H6zM368 0h26v130h-26z" />
    <path className={s.wood} d="M0 8h400v52H0zM0 70h400v52H0z" />
    <path
      className={s.grain}
      d="M0 22c90 6 150-6 240 0s110 4 160-2M0 42c60-6 130 6 210 2s130-4 190 3M0 86c80 5 180-5 250 0s110 3 150-3M0 106c110-5 160 5 230 1s120-4 170 3"
    />
    <path
      className={s.nail}
      d="M17 24h4v4h-4zM17 42h4v4h-4zM379 24h4v4h-4zM379 42h4v4h-4zM17 86h4v4h-4zM17 104h4v4h-4zM379 86h4v4h-4zM379 104h4v4h-4z"
    />
    {word && (
      <text x="200" y="107" textAnchor="middle">
        {word}
      </text>
    )}
  </svg>
);

function Cut({ id, lazy, className }: { id: string; lazy?: boolean; className?: string }) {
  return (
    // biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly
    <img
      src={`/blocks/grocer/${id}.webp`}
      alt=""
      width={size[id][0]}
      height={size[id][1]}
      loading={lazy ? "lazy" : undefined}
      draggable={false}
      className={className}
    />
  );
}

export function Greengage() {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<Kind | null>(null);
  const [all, setAll] = useState(false);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [pile, setPile] = useState<{ key: number; id: string }[]>([]);
  const [sent, setSent] = useState("");
  const keys = useRef(0);
  const crate = useRef<HTMLButtonElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const lines = products.filter((p) => cart[p.id]);
  const count = lines.reduce((n, p) => n + cart[p.id], 0);
  const total = lines.reduce((n, p) => n + cart[p.id] * p.price, 0);
  const shown = kind ? products.filter((p) => p.kind === kind) : products.slice(0, all ? 16 : 8);

  useEffect(() => {
    if (!open) return;
    const key = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [open]);

  const change = (p: Product, by: number) => {
    setCart((c) => ({ ...c, [p.id]: Math.max(0, (c[p.id] ?? 0) + by) }));
    setPile((list) => {
      if (by > 0) return [...list, { key: ++keys.current, id: p.id }];
      const i = list.findLastIndex((x) => x.id === p.id);
      return i < 0 ? list : list.filter((_, j) => j !== i);
    });
  };

  const add = (p: Product, e: MouseEvent<HTMLButtonElement>) => {
    const img = e.currentTarget.closest("article")?.querySelector("img");
    change(p, 1);
    if (!img || !crate.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = img.getBoundingClientRect();
    const w = Math.min(340, innerWidth * 0.62);
    const slot = slots[pile.length % slots.length];
    const toX = crate.current.offsetLeft + (slot[0] - 0.5) * w - (a.left + a.width / 2);
    const toY = innerHeight - w * 0.5 - (a.top + a.height / 2);
    // Two boxes, one per axis, so the throw makes an arc.
    const outer = document.createElement("div");
    const inner = img.cloneNode() as HTMLImageElement;
    outer.className = s.fly;
    outer.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    outer.append(inner);
    crate.current.parentElement?.append(outer);
    const time = { duration: 560, fill: "forwards" as const };
    outer.animate([{ transform: "none" }, { transform: `translateX(${toX}px)` }], {
      ...time,
      easing: "linear",
    });
    const up = Math.min(-60, toY - 140);
    inner.animate(
      [
        { transform: "none", easing: "cubic-bezier(.2,.6,.5,1)" },
        {
          transform: `translateY(${toY > 0 ? -70 : up}px) scale(.72) rotate(${slot[2] * 2}deg)`,
          offset: 0.4,
          easing: "cubic-bezier(.5,0,.9,.6)",
        },
        { transform: `translateY(${toY}px) scale(.42) rotate(${slot[2]}deg)` },
      ],
      time,
    ).onfinish = () => outer.remove();
  };

  const pick = (k: Kind) => {
    setKind((now) => (now === k ? null : k));
    document.getElementById("week")?.scrollIntoView();
  };
  const show = () => {
    setSent("");
    dialog.current?.showModal();
  };

  return (
    <>
      <header className={s.header} id="top">
        <a href="#top" className={s.logo}>
          Greengage
        </a>
        <nav className={s.nav} id="greengage-nav" aria-label="Main" data-open={open || undefined}>
          {nav.map(([label, href]) => (
            <a key={href} href={href} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
        <div className={s.headEnd}>
          <button type="button" className={s.white} onClick={show}>
            <ShoppingBasket aria-hidden /> {count ? pounds(total) : "Crate"}
          </button>
          <button
            type="button"
            className={s.menu}
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="greengage-nav"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </header>

      <main>
        <section className={s.hero}>
          <Around />
          <div className={s.heroText}>
            <h1>
              Picked Tuesday. <br />
              Yours Thursday.
            </h1>
            <p>A greengrocer on Walmgate in York, with four good farms inside ten miles.</p>
            <div className={s.row}>
              <a href="#week" className={s.yellow}>
                Fill a crate
              </a>
              <a href="#box" className={s.white}>
                Weekly farm box
              </a>
            </div>
          </div>
        </section>

        <section className={s.shop} id="shop" aria-labelledby="greengage-shop">
          <div className={s.shopHead}>
            <h2 id="greengage-shop">Walk the shelves</h2>
            <div className={s.arrows}>
              {[-1, 1].map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-label={d < 0 ? "Back" : "Further"}
                  onClick={() => strip.current?.scrollBy({ left: d * 320, behavior: "smooth" })}
                >
                  {d < 0 ? <ArrowLeft aria-hidden /> : <ArrowRight aria-hidden />}
                </button>
              ))}
            </div>
          </div>
          <div className={s.strip} ref={strip}>
            {kinds.map((k) => (
              <button
                key={k.kind}
                type="button"
                aria-pressed={kind === k.kind}
                onClick={() => pick(k.kind)}
              >
                {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
                <img
                  src={`/blocks/grocer/${k.photo}.webp`}
                  alt={k.alt}
                  width={560}
                  height={760}
                  loading="lazy"
                />
                <span>
                  <strong>{k.title}</strong>
                  {k.text}
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className={s.week} id="week" aria-labelledby="greengage-week">
          <h2 id="greengage-week" aria-live="polite">
            {kind ? (kinds.find((k) => k.kind === kind)?.title ?? "") : "Good this week"}
          </h2>
          <div className={s.grid}>
            {shown.map((p) => (
              <article key={p.id} className={s.item}>
                <div className={s.tile}>
                  <Cut id={p.id} lazy />
                </div>
                <h3>{p.name}</h3>
                <p>
                  {pounds(p.price)} <span>{p.unit}</span>
                </p>
                <button
                  type="button"
                  onClick={(e) => add(p, e)}
                  aria-label={`Add ${p.name} to the crate`}
                >
                  {cart[p.id] ? `${cart[p.id]} in the crate` : "Add to crate"}
                  <span>
                    <Plus aria-hidden />
                  </span>
                </button>
              </article>
            ))}
          </div>
          <button
            type="button"
            className={s.yellow}
            onClick={() => {
              if (kind) setKind(null);
              else setAll((a) => !a);
            }}
          >
            {kind ? "Back to this week" : all ? "Only this week's eight" : "Show all sixteen"}
          </button>
        </section>

        <FarmBox />

        <section className={s.growers} id="growers" aria-labelledby="greengage-growers">
          {/* biome-ignore lint/performance/noImgElement: plain img keeps the block copy-paste friendly */}
          <img
            src="/blocks/grocer/stall.webp"
            alt="Leeks, beets, cauliflower and broccoli stacked on a stall"
            width={1200}
            height={980}
            loading="lazy"
          />
          <div>
            <h2 id="greengage-growers">Four farms, ten miles</h2>
            <p>
              Most of the shop comes from these four. Anything from further off says so on its
              label.
            </p>
            <ul>
              {growers.map((g) => (
                <li key={g.what}>
                  <h3>{g.what}</h3>
                  <span>{g.who}</span>
                  <b>{g.miles} miles</b>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <footer className={s.footer}>
        <p className={s.logo}>Greengage</p>
        <address>
          22 Walmgate, York
          <br />
          <a href="tel:+441904960137">01904 960 137</a>
        </address>
        <p>
          Tuesday to Saturday, 8 to 6
          <br />
          Closed when we are out picking
        </p>
        <nav aria-label="Footer">
          {nav.map(([label, href]) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
      </footer>

      <div className={s.dock}>
        <button
          ref={crate}
          type="button"
          className={s.crate}
          data-on={count > 0 || undefined}
          onClick={show}
          tabIndex={count ? 0 : -1}
          aria-hidden={!count}
          aria-label={`Open the crate, ${count} things, ${pounds(total)}`}
        >
          <span className={s.pile}>
            {pile.slice(-slots.length).map((x) => {
              const i = pile.indexOf(x) % slots.length;
              const [a, b] = size[x.id];
              const w = 0.3 * Math.min(1.25, Math.sqrt(a / b));
              return (
                <span
                  key={x.key}
                  style={{
                    left: `${slots[i][0] * 100}%`,
                    bottom: `${(slots[i][1] + 0.09) * 100}cqw`,
                    width: `${w * 100}%`,
                    rotate: `${slots[i][2]}deg`,
                  }}
                >
                  <Cut id={x.id} />
                </span>
              );
            })}
          </span>
          <Planks />
          <span className={s.crateText}>
            <span>
              {count} {count === 1 ? "thing" : "things"}
            </span>
            <span>{pounds(total)}</span>
          </span>
        </button>
      </div>
      <p className={s.sr} aria-live="polite">
        {count ? `${count} in the crate, ${pounds(total)}` : ""}
      </p>

      <dialog
        ref={dialog}
        className={s.dialog}
        aria-labelledby="greengage-crate"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onKeyDown={(e) => e.key === "Escape" && dialog.current?.close()}
      >
        <div className={s.sheet}>
          <div className={s.sheetHead}>
            <h2 id="greengage-crate">{sent ? "Packed and labelled" : "Your crate"}</h2>
            <button
              type="button"
              className={s.round}
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              <X aria-hidden />
            </button>
          </div>
          {sent ? (
            <p>
              Thank you, {sent}. Your crate is behind the till from Thursday noon. Pay when you
              collect it.
            </p>
          ) : !count ? (
            <p>Still empty. The tomatoes are very good this week.</p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(String(new FormData(e.currentTarget).get("name")).trim());
                setCart({});
                setPile([]);
              }}
            >
              <ul>
                {lines.map((p) => (
                  <li key={p.id}>
                    <Cut id={p.id} />
                    <span>{p.name}</span>
                    <span className={s.qty}>
                      <button
                        type="button"
                        className={s.round}
                        aria-label={`One less ${p.name}`}
                        onClick={() => change(p, -1)}
                      >
                        <Minus aria-hidden />
                      </button>
                      {cart[p.id]}
                      <button
                        type="button"
                        className={s.round}
                        aria-label={`One more ${p.name}`}
                        onClick={() => change(p, 1)}
                      >
                        <Plus aria-hidden />
                      </button>
                    </span>
                    <b>{pounds(cart[p.id] * p.price)}</b>
                  </li>
                ))}
              </ul>
              <label>
                Name on the crate
                <input name="name" required autoComplete="given-name" pattern=".*\S.*" />
              </label>
              <button type="submit" className={s.yellow}>
                Collect Thursday, {pounds(total)}
              </button>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}

function FarmBox() {
  const [box, setBox] = useState<Box>("Medium");
  const [answer, setAnswer] = useState<"" | "yes" | "no">("");

  const check = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code")).toUpperCase().replace(/\s/g, "");
    setAnswer(/^YO(1|10|19|23|24|26|30|31|32)(\d[A-Z]{2})?$/.test(code) ? "yes" : "no");
  };

  return (
    <section className={s.box} id="box" aria-labelledby="greengage-box">
      <div className={s.boxArt} aria-hidden="true">
        <div className={s.heap}>
          {heap.map(([id, x, y, w, a], i) => (
            <span
              key={id}
              data-in={i < boxes[box].count || undefined}
              style={{
                left: `${x * 100}%`,
                top: `${y * 100}cqw`,
                width: `${w * 100}%`,
                rotate: `${a}deg`,
                zIndex: i > 8 ? 0 : 1,
                transitionDelay: `${(i % 5) * 45}ms`,
              }}
            >
              <Cut id={id} lazy />
            </span>
          ))}
          <Planks word="GREENGAGE" />
        </div>
      </div>
      <div className={s.boxText}>
        <h2 id="greengage-box">A crate at the door every Thursday</h2>
        <p>We choose, so you eat what is ripe. Skip a week by text, stop whenever you like.</p>
        <form onSubmit={check}>
          <fieldset>
            <legend className={s.sr}>Box size</legend>
            {(Object.keys(boxes) as Box[]).map((b) => (
              <label key={b}>
                <input type="radio" name="size" checked={box === b} onChange={() => setBox(b)} />
                <span>
                  <strong>{b}</strong>
                  <b>£{boxes[b].price}</b>
                </span>
              </label>
            ))}
          </fieldset>
          <p className={s.boxNote} aria-live="polite">
            {boxes[box].text}
          </p>
          <div className={s.code}>
            <input
              name="code"
              aria-label="Postcode"
              placeholder="Postcode, like YO1 9TX"
              required
              autoComplete="postal-code"
              onChange={() => setAnswer("")}
            />
            <button type="submit" className={s.green}>
              Do you deliver?
            </button>
          </div>
          <p className={s.answer} role="status" data-is={answer || undefined}>
            {answer === "yes" && (
              <>
                <Check aria-hidden /> We do. Your {box.toLowerCase()} box comes Thursday between 4
                and 7.
              </>
            )}
            {answer === "no" && "Not on our round yet, but the shop will hold a box for you."}
          </p>
        </form>
      </div>
    </section>
  );
}
