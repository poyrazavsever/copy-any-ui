"use client";

import { ArrowUpRight, Menu, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";
import { type Cut, cuts, euro, groups, sizes, src, swatch, wall, weathers } from "./data";
import s from "./fashion.module.css";
import { Snow } from "./snow";

type Line = { cut: Cut; tone: string; size: string; n: number };
const nav = [
  ["The range", "#range"],
  ["Loft", "#loft"],
  ["Mending", "#mending"],
  ["Shops", "#shops"],
];

function Img(props: { cut: Cut; tone: string; alt?: string; className?: string; eager?: boolean }) {
  const { w, h } = cuts[props.cut];
  return (
    // biome-ignore lint/performance/noImgElement: local, sized asset
    <img
      src={src(props.cut, props.tone)}
      width={w}
      height={h}
      alt={props.alt ?? ""}
      className={props.className}
      loading={props.eager ? undefined : "lazy"}
    />
  );
}

function Ten() {
  return (
    <span className={s.ten}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <polygon points="50,2 78.200,11.200 95.600,35.200 95.600,64.800 78.200,88.800 50,98 21.800,88.800 4.400,64.800 4.400,35.200 21.800,11.200" />
      </svg>
      <ArrowUpRight aria-hidden="true" />
    </span>
  );
}

export function Skarv() {
  const [cold, setCold] = useState(1);
  const [tones, setTones] = useState<Record<Cut, string>>({
    vest: "ice",
    jacket: "silver",
    long: "white",
    shell: "mist",
  });
  const [size, setSize] = useState("M");
  const [group, setGroup] = useState("All");
  const [bag, setBag] = useState<Line[]>([]);
  const [paid, setPaid] = useState(false);
  const [menu, setMenu] = useState(false);
  const [letter, setLetter] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  const rack = useRef<HTMLDivElement>(null);

  const now = weathers[cold];
  const item = cuts[now.cut];
  const count = bag.reduce((a, l) => a + l.n, 0);
  const total = bag.reduce((a, l) => a + l.n * cuts[l.cut].price, 0);

  useEffect(() => {
    // the whole page takes the light of the chosen weather
    const root = rack.current?.closest<HTMLElement>("[data-cold]");
    if (root) root.dataset.cold = String(cold);
  }, [cold]);

  useEffect(() => {
    if (!menu) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      burger.current?.focus();
    };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [menu]);

  const sway = useCallback((g: number) => {
    rack.current?.style.setProperty("--gust", g.toFixed(3));
  }, []);

  const add = (cut: Cut, tone: string) => {
    setPaid(false);
    setBag((b) => {
      const at = b.findIndex((l) => l.cut === cut && l.tone === tone && l.size === size);
      return at < 0
        ? [...b, { cut, tone, size, n: 1 }]
        : b.map((l, i) => (i === at ? { ...l, n: l.n + 1 } : l));
    });
    dialog.current?.showModal();
  };
  const change = (i: number, by: number) =>
    setBag((b) => b.map((l, k) => (k === i ? { ...l, n: l.n + by } : l)).filter((l) => l.n > 0));
  const shown = wall.filter(([c]) => group === "All" || cuts[c].group === group);

  return (
    <>
      <header className={s.header}>
        <a href="#top" className={s.logo} aria-label="Skarv, top of page">
          <span />
        </a>
        <nav className={s.nav} id="skarv-nav" aria-label="Main" data-open={menu}>
          {nav.map(([t, h]) => (
            <a key={h} href={h} onClick={() => setMenu(false)}>
              {t}
            </a>
          ))}
        </nav>
        <div className={s.headEnd}>
          <button
            type="button"
            className={s.square}
            onClick={() => dialog.current?.showModal()}
            aria-label={`Open bag, ${count} ${count === 1 ? "piece" : "pieces"}`}
          >
            <ShoppingBag aria-hidden="true" />
            {count > 0 && <b>{count}</b>}
          </button>
          <button
            type="button"
            ref={burger}
            className={`${s.square} ${s.burger}`}
            aria-expanded={menu}
            aria-controls="skarv-nav"
            aria-label={menu ? "Close menu" : "Open menu"}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </header>

      <main>
        <section className={s.hero} id="top">
          <div className={s.sky} aria-hidden="true" />
          <div className={s.tag} aria-hidden="true" />
          <div className={s.rack} ref={rack}>
            {weathers.map((w, i) => (
              <div
                key={w.cut}
                className={s.hung}
                data-cut={w.cut}
                data-at={i === cold ? "on" : i < cold ? "left" : "right"}
                aria-hidden={i !== cold}
              >
                <Img
                  cut={w.cut}
                  tone={tones[w.cut]}
                  alt={`${cuts[w.cut].name}, ${cuts[w.cut].what.toLowerCase()}`}
                  eager
                />
              </div>
            ))}
          </div>
          <Snow cold={cold} onGust={sway} />

          <div className={s.buy}>
            <h1>
              Dress for
              <br />
              the number
            </h1>
            <dl>
              <div>
                <dt>Piece</dt>
                <dd>
                  {item.name}, {item.what.toLowerCase()}
                </dd>
              </div>
              <div>
                <dt id="size-l">Size</dt>
                <dd className={s.pick}>
                  {sizes.map((z) => (
                    <button
                      type="button"
                      key={z}
                      aria-pressed={z === size}
                      onClick={() => setSize(z)}
                    >
                      {z}
                    </button>
                  ))}
                </dd>
              </div>
              <div>
                <dt>Colour</dt>
                <dd className={s.pick}>
                  {item.tones.map(([t, label]) => (
                    <button
                      type="button"
                      key={t}
                      aria-pressed={t === tones[now.cut]}
                      onClick={() => setTones({ ...tones, [now.cut]: t })}
                    >
                      {label}
                    </button>
                  ))}
                </dd>
              </div>
              <div>
                <dt>Loft</dt>
                <dd className={s.loftRow}>
                  <i style={{ "--loft": now.loft / 80 } as CSSProperties} />
                  {now.loft} mm
                </dd>
              </div>
            </dl>
            <button type="button" className={s.add} onClick={() => add(now.cut, tones[now.cut])}>
              <Ten />
              <span>
                Add to bag
                <strong>{euro(item.price)}</strong>
              </span>
            </button>
          </div>

          <fieldset className={s.weather}>
            <legend>How cold is it out?</legend>
            {weathers.map((w, i) => (
              <label key={w.temp}>
                <input
                  type="radio"
                  name="skarv-cold"
                  checked={i === cold}
                  onChange={() => setCold(i)}
                  aria-label={`${w.say}, ${w.word}`}
                />
                <span className={s.temp}>
                  <Img cut={w.cut} tone={tones[w.cut]} eager />
                  <b>{w.temp}</b>
                  <em>
                    {w.word}
                    <br />
                    {w.wind}
                  </em>
                </span>
              </label>
            ))}
          </fieldset>
        </section>

        <section className={s.range} id="range">
          <div className={s.rangeHead}>
            <h2>The range</h2>
            <p>
              Four cuts, named after birds that stay all winter. We add a colour now and then, and
              never drop a pattern.
            </p>
            <fieldset className={s.filters}>
              <legend className={s.sr}>Show</legend>
              {groups.map((g) => (
                <button
                  type="button"
                  key={g}
                  aria-pressed={g === group}
                  onClick={() => setGroup(g)}
                >
                  {g}
                </button>
              ))}
            </fieldset>
          </div>
          <div className={s.wall} aria-live="polite">
            {(group === "All" || group === "Shells") && (
              <article className={s.wide}>
                <div className={s.wideTag} aria-hidden="true" />
                <Img cut="shell" tone={tones.shell} alt="Kittiwake storm shell in mist, hood up" />
                <div className={s.wideText}>
                  <h3>Kittiwake</h3>
                  <p>Storm shell. Cut to go over any of the down.</p>
                  <button type="button" className={s.add} onClick={() => add("shell", tones.shell)}>
                    <Ten />
                    <span>
                      Add to bag
                      <strong>{euro(cuts.shell.price)}</strong>
                    </span>
                  </button>
                </div>
              </article>
            )}
            {shown.map(([cut, tone]) => {
              const p = cuts[cut];
              const label = p.tones.find(([t]) => t === tone)?.[1];
              return (
                <article key={cut + tone} className={s.tile}>
                  <button
                    type="button"
                    data-cut={cut}
                    onClick={() => add(cut, tone)}
                    aria-label={`Add ${p.name} in ${label}, size ${size}, to bag`}
                  >
                    <Img cut={cut} tone={tone} />
                    <span className={s.plus}>
                      <Plus aria-hidden="true" />
                    </span>
                  </button>
                  <h3>{p.name}</h3>
                  <p>{p.what}</p>
                  <p className={s.meta}>
                    <i style={{ background: swatch[tone] }} />
                    {label}
                    <b>{euro(p.price)}</b>
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        <section className={s.loft} id="loft">
          {/* biome-ignore lint/performance/noImgElement: local, sized asset */}
          <img
            src="/blocks/fashion/quilt.webp"
            width={760}
            height={1054}
            alt="Quilted silver nylon, close up"
            loading="lazy"
          />
          <div className={s.loftText}>
            <h2>Air does the work</h2>
            <p>
              Down is only a way to hold still air. We pack goose down from two farms in Trøndelag
              into deep, wide baffles, so it can stand up to its full eight centimetres and stay
              there.
            </p>
            <dl>
              <div>
                <dt>Down</dt>
                <dd>850 fill, washed four times</dd>
              </div>
              <div>
                <dt>Face</dt>
                <dd>20 denier nylon, woven in Como</dd>
              </div>
              <div>
                <dt>Zip</dt>
                <dd>Two-way, works with mittens on</dd>
              </div>
            </dl>
          </div>
          {/* biome-ignore lint/performance/noImgElement: local, sized asset */}
          <img
            src="/blocks/fashion/zip.webp"
            width={760}
            height={1054}
            alt="Zip and snap fasteners on a steel blue jacket"
            loading="lazy"
          />
        </section>

        <section className={s.mountain} id="mending">
          <div className={s.bigTag} aria-hidden="true" />
          {/* biome-ignore lint/performance/noImgElement: local, sized asset */}
          <img
            src="/blocks/fashion/ridge.webp"
            width={2200}
            height={820}
            alt="A snow covered ridge"
            loading="lazy"
          />
          <Snow cold={cold} />
          <h2>
            Sewn in Bodø
            <br />
            Worn on the ridge
            <br />
            Mended for life
          </h2>
          <div className={s.mend}>
            <p>
              Tore it on a rock? Post it to us. We patch, refill and send it back within ten days,
              for as long as you own it. You pay the stamp.
            </p>
            <a href="mailto:mending@skarv.example">mending@skarv.example</a>
          </div>
        </section>
      </main>

      <footer className={s.footer} id="shops">
        <div className={s.letter}>
          <h2>First snow, first to know</h2>
          {letter ? (
            <p role="status">Done. We write when the first snow lands in Bodø.</p>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setLetter(true);
              }}
            >
              <label htmlFor="skarv-mail">Email</label>
              <input
                id="skarv-mail"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
              />
              <button type="submit">Write to me</button>
            </form>
          )}
        </div>
        <div className={s.shops}>
          <p>
            <b>Bodø</b>
            Sjøgata 21, by the ferry
            <br />
            Mon to Sat, 10 to 18
          </p>
          <p>
            <b>Tromsø</b>
            Storgata 73
            <br />
            Mon to Sat, 10 to 19
          </p>
          <p>
            <b>Oslo</b>
            Markveien 35
            <br />
            Every day, 11 to 18
          </p>
        </div>
        <nav aria-label="Footer">
          <a href="#top" className={s.logo} aria-label="Skarv, top of page">
            <span />
          </a>
          {nav.slice(0, 3).map(([t, h]) => (
            <a key={h} href={h}>
              {t}
            </a>
          ))}
        </nav>
      </footer>

      <dialog ref={dialog} className={s.bag} aria-label="Your bag">
        <div className={s.bagHead}>
          <h2>Your bag</h2>
          <button
            type="button"
            className={s.square}
            aria-label="Close bag"
            onClick={() => dialog.current?.close()}
          >
            <X aria-hidden="true" />
          </button>
        </div>
        {paid ? (
          <p role="status">
            Thank you. It leaves Bodø tomorrow with the morning boat, and the tracking comes by
            email.
          </p>
        ) : bag.length === 0 ? (
          <p>Nothing in here yet. Pick a temperature and start there.</p>
        ) : (
          <>
            <ul>
              {bag.map((l, i) => (
                <li key={l.cut + l.tone + l.size}>
                  <span className={s.thumb}>
                    <Img cut={l.cut} tone={l.tone} />
                  </span>
                  <span>
                    <b>{cuts[l.cut].name}</b>
                    {cuts[l.cut].tones.find(([t]) => t === l.tone)?.[1]}, {l.size}
                    <span className={s.steps}>
                      <button
                        type="button"
                        aria-label={`One ${cuts[l.cut].name} less`}
                        onClick={() => change(i, -1)}
                      >
                        <Minus aria-hidden="true" />
                      </button>
                      {l.n}
                      <button
                        type="button"
                        aria-label={`One ${cuts[l.cut].name} more`}
                        onClick={() => change(i, 1)}
                      >
                        <Plus aria-hidden="true" />
                      </button>
                    </span>
                  </span>
                  <span>{euro(l.n * cuts[l.cut].price)}</span>
                </li>
              ))}
            </ul>
            <p className={s.sum}>
              Total, shipping included <b>{euro(total)}</b>
            </p>
            <button
              type="button"
              className={s.pay}
              onClick={() => {
                setPaid(true);
                setBag([]);
              }}
            >
              Place order
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
