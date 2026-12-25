/* The turning sheet: a copy of two pages, cut into upright strips that together roll like soft paper. */

const STRIPS = 14;

export type Sheet = {
  host: HTMLElement;
  strips: HTMLElement[];
  /** Lays the sheet at t: 0 flat on the right, 1 flat on the left. */
  pose: (t: number) => void;
};

const smooth = (x: number) => {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
};

/** How far a point of the sheet has turned. The free edge goes first and the spine follows. */
const angle = (at: number, t: number) => Math.PI * smooth(t * 1.62 - 0.62 * (1 - at));

/** Where the free edge is, seen from the spine, for a sheet of width 1. */
export function edge(t: number) {
  let x = 0;
  for (let i = 0; i < STRIPS; i++) x += Math.cos(angle((i + 0.5) / STRIPS, t)) / STRIPS;
  return x;
}

/** How dark the two sides are: the front leaves the light, the back comes up grey and clears as it lies down. */
function light(a: number) {
  const up = Math.sin(a);
  return [0.5 * up * up + 0.04 * up, Math.min(0.62, 0.2 * up + 0.42 * smooth((Math.PI - a) / 1.7))];
}

function copy(page: HTMLElement) {
  const c = page.cloneNode(true) as HTMLElement;
  c.removeAttribute("style");
  c.dataset.copy = "";
  c.inert = true;
  // A picture of the page: what looks like a button there is only ink.
  for (const b of c.querySelectorAll("button")) {
    const ink = document.createElement("span");
    ink.dataset.ink = "";
    ink.append(...b.childNodes);
    b.replaceWith(ink);
  }
  return c;
}

export function cut(
  front: HTMLElement,
  back: HTMLElement | null,
  names: { sheet: string; strip: string; face: string; back: string; ramp: string; cast: string },
): Sheet {
  const w = front.offsetWidth;
  const h = front.offsetHeight;
  const wide = w / STRIPS;
  const host = document.createElement("div");
  host.className = names.sheet;
  host.ariaHidden = "true";
  host.style.height = `${h}px`;

  // The shadow under it lies in the same space, a breath behind the paper.
  const cast = document.createElement("div");
  cast.className = names.cast;
  cast.style.cssText = back
    ? `left:${-0.56 * w}px;width:${1.28 * w}px`
    : `left:${-0.34 * w}px;width:${1.04 * w}px`;
  host.append(cast);

  const strips = Array.from({ length: STRIPS }, (_, i) => {
    const strip = document.createElement("div");
    strip.className = names.strip;
    strip.style.width = `${wide + 0.7}px`;
    const faces = [front, back].map((page, side) => {
      const face = document.createElement("div");
      face.className = side ? `${names.face} ${names.back}` : names.face;
      if (page) {
        const c = copy(page);
        c.style.cssText = `position:absolute;top:0;left:${side ? -(w - (i + 1) * wide) + 0.7 : -i * wide}px;width:${w}px;height:${h}px;margin:0`;
        face.append(c);
      }
      const ramps = [0, 1].map(() => {
        const ramp = document.createElement("div");
        ramp.className = names.ramp;
        face.append(ramp);
        return ramp;
      });
      strip.append(face);
      return ramps;
    });
    host.append(strip);
    return { strip, faces };
  });

  function pose(t: number) {
    cast.style.opacity = (Math.sin(Math.PI * t) * 0.5).toFixed(3);
    let x = 0;
    let z = 0;
    strips.forEach(({ strip, faces }, i) => {
      const a = angle((i + 0.5) / STRIPS, t);
      strip.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${-a}rad)`;
      x += Math.cos(a) * wide;
      z += Math.sin(a) * wide;
      // Shaded from edge to edge, so the bend reads as one curve and not as strips.
      const ends = [i / STRIPS, (i + 1) / STRIPS].map((p) => light(angle(p, t)));
      ends.forEach((dark, end) => {
        faces[0][end].style.opacity = dark[0].toFixed(3);
        faces[1][1 - end].style.opacity = dark[1].toFixed(3);
      });
    });
  }
  return { host, strips: strips.map((x) => x.strip), pose };
}

export { copy };
