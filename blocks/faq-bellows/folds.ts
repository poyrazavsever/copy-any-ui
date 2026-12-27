/*
 * The bellows as springs. Every pleat has a height for its question and one for its answer; both
 * run after their targets, a pleat further from the hand a moment later. Pulling the end board adds
 * the same stretch to each. At rest nothing is left inline: the stylesheet gives the same sizes.
 */

type Spring = { x: number; v: number; to: number; wait: number };
type Row = { li: HTMLElement; head: HTMLElement; body: HTMLElement; h: Spring; a: Spring };

const spring = (x: number): Spring => ({ x, v: 0, to: x, wait: 0 });

/** Height of a closed pleat; `gap` is how many visible pleats lie between it and the open one. */
export const rowHeight = (gap: number | null, wide: boolean) => {
  if (gap === null) return wide ? 64 : 58;
  if (gap === 0) return wide ? 64 : 58;
  return Math.min(wide ? 58 : 54, (wide ? 48 : 46) + (gap - 1) * 2);
};

export function makeFolds(list: HTMLElement, air: (speed: number) => void) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let rows: Row[] = [];
  let frame = 0;
  let last = 0;
  const pull = { x: 0, v: 0, to: 0, held: false };

  const read = () => {
    rows = [...list.children].map((el, i) => {
      const li = el as HTMLElement;
      const [head, body] = li.children as unknown as HTMLElement[];
      const old = rows[i];
      return old?.li === li
        ? old
        : { li, head, body, h: spring(head.offsetHeight), a: spring(body.offsetHeight) };
    });
  };

  const write = () => {
    const count = rows.filter((r) => r.h.to > 0).length || 1;
    for (const r of rows) {
      const full = r.body.firstElementChild?.clientHeight || 1;
      const own = r.h.to > 0 ? pull.x / count : 0;
      const open = r.a.to > 0 || r.a.x > 1;
      const h = Math.max(0, r.h.x + own * (open ? 0.4 : 1));
      const a = Math.max(0, r.a.x + (open && r.a.to ? own * 0.6 : 0));
      r.head.style.height = `${h.toFixed(2)}px`;
      r.body.style.height = `${a.toFixed(2)}px`;
      r.body.style.visibility = a > 1 ? "visible" : "hidden";
      /* How steep the folds stand: 1 is pressed flat together, 0 is drawn out. */
      r.li.style.setProperty("--k", Math.min(1, Math.max(0, (68 - h) / 26)).toFixed(3));
      r.li.style.setProperty("--o", Math.min(1, a / full).toFixed(3));
    }
  };

  const clear = () => {
    for (const r of rows) {
      r.head.style.height = "";
      r.body.style.height = "";
      r.body.style.visibility = "";
      r.li.style.removeProperty("--k");
      r.li.style.removeProperty("--o");
    }
  };

  const step = (s: Spring, dt: number, stiff: number, damp: number) => {
    if (s.wait > 0) {
      s.wait -= dt;
      return true;
    }
    s.v += ((s.to - s.x) * stiff - s.v * damp) * dt;
    s.x += s.v * dt;
    if (Math.abs(s.to - s.x) < 0.15 && Math.abs(s.v) < 3) {
      s.x = s.to;
      s.v = 0;
      return false;
    }
    return true;
  };

  const loop = (now: number) => {
    const time = Math.min(0.04, (now - last) / 1000 || 0.016);
    last = now;
    let busy = false;
    let speed = 0;
    for (let i = 0; i < 4; i++) {
      const dt = time / 4;
      busy = false;
      speed = 0;
      for (const r of rows) {
        const closing = r.a.to === 0;
        busy = step(r.h, dt, 260, 17) || busy;
        busy = step(r.a, dt, closing ? 240 : 190, closing ? 26 : 17) || busy;
        speed += Math.abs(r.h.v) + Math.abs(r.a.v);
      }
      if (pull.held) pull.v = (pull.to - pull.x) * 26;
      else pull.v += ((0 - pull.x) * 170 - pull.v * 11) * dt;
      pull.x += pull.v * dt;
      if (!pull.held && Math.abs(pull.x) < 0.2 && Math.abs(pull.v) < 4)
        Object.assign(pull, { x: 0, v: 0 });
      busy = busy || (pull.held ? Math.abs(pull.to - pull.x) > 0.2 : pull.x !== 0);
      speed += Math.abs(pull.v) * 1.4;
    }
    air(speed / 900);
    if (busy) {
      write();
      frame = requestAnimationFrame(loop);
    } else {
      /* Held still at arm's length: nothing moves, but the bellows stay drawn out. */
      if (pull.held) write();
      else clear();
      air(0);
      frame = 0;
    }
  };
  const wake = () => {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(loop);
  };

  return {
    /** Before React changes the rows: remember where everything stands. */
    hold() {
      read();
      if (frame || pull.x) return;
      for (const r of rows) {
        r.h = spring(r.head.offsetHeight);
        r.a = spring(r.body.offsetHeight);
      }
    },
    /** After the change: run from there to the sizes the stylesheet asks for now. */
    release(from: number) {
      if (!rows.length || calm.matches) {
        clear();
        return;
      }
      clear();
      const to = rows.map((r) => [r.head.offsetHeight, r.body.offsetHeight]);
      rows.forEach((r, i) => {
        const wait = Math.abs(i - from) * 0.024;
        if (r.h.to !== to[i][0]) Object.assign(r.h, { to: to[i][0], wait });
        if (r.a.to !== to[i][1]) Object.assign(r.a, { to: to[i][1], wait: 0 });
      });
      write();
      wake();
    },
    /** Pixels the end board has been pulled down, or pushed up. */
    pull(px: number) {
      if (!rows.length || (!frame && !pull.x)) this.hold();
      const most = px > 0 ? 260 : 90;
      pull.held = true;
      pull.to = calm.matches ? 0 : Math.sign(px) * most * (1 - Math.exp(-Math.abs(px) / most));
      wake();
    },
    let() {
      pull.held = false;
      wake();
    },
    stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      clear();
    },
  };
}

export type Folds = ReturnType<typeof makeFolds>;
