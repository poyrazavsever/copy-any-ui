import { BOTTLE_WIDTH, CORKED, Glass, TILT } from "./glass";
import { drawRoll, radiusAt, type Sheet } from "./paper";
import { FRONT, Water } from "./water";

/** Seconds on the clock that starts when the note is sent. */
const ROLL = [0.05, 1.15];
const FLY = [1.1, 2];
const SLIDE = [2, 2.65];
const CORK = [2.5, 3.05];
const DRIFT = [3.5, 10.5];
/** When the words of thanks may come up. */
export const THANKS = 3.3;
/** Length of the roll and its place inside, in bottle units. */
const ROLL_LONG = 212;
const ROLL_REST = 40;
/** Left alone, the sea calms down and the loop stops. */
const PATIENCE = 14;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const part = (t: number, [a, b]: number[]) => clamp((t - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const rad = Math.PI / 180;

type Drop = { x: number; y: number; vx: number; vy: number; r: number };
type Spots = { stage: HTMLElement; sea: HTMLElement; bottle: HTMLElement; buoy: HTMLElement };

export class Voyage {
  still = false;
  private ctx: CanvasRenderingContext2D;
  private water = new Water();
  private glass: Glass;
  private sea: string[] = [];
  private light = "";
  private width = 0;
  private height = 0;
  private dpr = 1;
  /** Home of the bottle, its size, the buoy and the end of the way. */
  private home = { x: 0, scale: 1 };
  private mark = { x: 0, scale: 1 };
  private end = 0;
  private b = { x: 0, y: 0, a: TILT, vx: 0, vy: 0, va: 0 };
  private hand: { x: number; y: number } | null = null;
  private drops: Drop[] = [];
  private note: { sheet: Sheet; x: number; y: number; r: number } | null = null;
  private clock = -1;
  private events = 0;
  private arrive = 0;
  private frame = 0;
  private last = 0;
  private rested = 0;
  private pace = 1;
  private visible = true;
  private stop: () => void;

  constructor(
    private canvas: HTMLCanvasElement,
    private spots: Spots,
    private ready: () => void,
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no canvas");
    this.ctx = ctx;
    this.glass = new Glass(ctx, {
      glass: "",
      rim: "",
      cork: "",
      corkShade: "",
      lamp: "",
      pale: "",
    });
    const resize = new ResizeObserver(() => this.measure());
    resize.observe(spots.stage);
    const seen = new IntersectionObserver(([e]) => {
      this.visible = e.isIntersecting;
      if (this.visible) this.stir();
    });
    seen.observe(spots.sea);
    this.stop = () => {
      resize.disconnect();
      seen.disconnect();
      cancelAnimationFrame(this.frame);
    };
  }

  destroy() {
    this.stop();
  }

  private measure() {
    const stage = this.spots.stage.getBoundingClientRect();
    if (!stage.width) return;
    const sea = this.spots.sea.getBoundingClientRect();
    const bottle = this.spots.bottle.getBoundingClientRect();
    const buoy = this.spots.buoy.getBoundingClientRect();
    const css = getComputedStyle(this.spots.stage);
    const v = (name: string) => css.getPropertyValue(name).trim();
    this.sea = [1, 2, 3, 4, 5, 6].map((n) => v(`--sea-${n}`));
    this.light = v("--sea-light");
    this.glass.c = {
      glass: v("--glass"),
      rim: v("--glass-rim"),
      cork: v("--cork"),
      corkShade: v("--cork-shade"),
      lamp: v("--sec-accent"),
      pale: v("--glass-shine"),
    };
    this.width = stage.width;
    this.height = stage.height;
    this.dpr = Math.min(
      window.devicePixelRatio || 1,
      2,
      Math.sqrt(9e6 / (stage.width * stage.height)),
    );
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    Object.assign(this.water, {
      width: this.width,
      top: sea.top - stage.top,
      height: sea.height,
      size: clamp(sea.width / 1100, 0.6, 1.25),
    });
    const from = this.home.x;
    this.home = {
      x: bottle.left - stage.left + bottle.width / 2,
      scale: bottle.width / BOTTLE_WIDTH,
    };
    this.mark = { x: buoy.left - stage.left + buoy.width / 2, scale: buoy.width / 60 };
    this.end = Math.min(this.width - 36, this.mark.x + Math.max(70, this.width * 0.09));
    if (from) this.b.x += this.home.x - from;
    else {
      this.b.x = this.home.x;
      this.b.y = this.water.at(FRONT, this.home.x);
    }
    this.paint();
    this.ready();
    this.stir();
  }

  /* ---------- what people do ---------- */

  /** Any sign of life keeps the sea moving for a while. */
  stir() {
    this.rested = 0;
    if (this.still || this.frame || !this.visible || !this.width) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame(this.tick);
  }

  /** The pointer brushes over the water. */
  brush(x: number, y: number, vy: number) {
    const box = this.canvas.getBoundingClientRect();
    const px = x - box.left;
    if (Math.abs(y - box.top - this.water.at(FRONT, px)) < 60)
      this.water.push(px, clamp(vy, -6, 6) * 5, 46);
    this.stir();
  }

  grab(x: number, y: number) {
    if (this.clock >= 0 || this.arrive) return;
    const box = this.canvas.getBoundingClientRect();
    this.hand = {
      x: clamp(x - box.left, 60, this.width - 60),
      y: clamp(y - box.top, this.water.top - 40, this.height - 50),
    };
    this.stir();
  }

  drop() {
    this.hand = null;
  }

  send(sheet: Sheet, x: number, y: number, r: number) {
    this.hand = null;
    this.note = { sheet, x, y, r };
    this.clock = 0;
    this.events = 0;
    if (this.still) this.clock = DRIFT[1];
    this.stir();
    if (this.still) this.paint();
  }

  /** A new empty bottle comes in from the side. */
  again() {
    this.note = null;
    this.clock = -1;
    const away = this.width + 260 * this.home.scale;
    this.b = {
      x: this.still ? this.home.x : away,
      y: this.water.at(FRONT, away),
      a: TILT,
      vx: 0,
      vy: 0,
      va: 0,
    };
    this.arrive = this.still ? 0 : 1;
    this.stir();
    if (this.still) this.paint();
  }

  /* ---------- time ---------- */

  private tick = (now: number) => {
    this.frame = 0;
    const dt = Math.min(0.034, (now - this.last) / 1000);
    this.last = now;
    this.rested += dt;
    const busy = this.clock >= 0 && this.clock < DRIFT[1];
    // The sea slows down gently before the loop stops.
    const wish = busy || this.hand || this.rested < PATIENCE ? 1 : 0;
    this.pace += (wish - this.pace) * Math.min(1, dt * (wish ? 3 : 0.8));
    if (this.clock >= 0) this.clock += dt;
    this.water.time += dt * this.pace;
    for (let i = 0; i < 3; i++) this.step(dt / 3);
    this.paint();
    if (this.visible && (this.pace > 0.02 || wish)) this.frame = requestAnimationFrame(this.tick);
  };

  private step(dt: number) {
    const { b, water, home } = this;
    water.step(dt);
    const reach = 60 * home.scale;
    const left = water.at(FRONT, b.x - reach);
    const right = water.at(FRONT, b.x + reach);
    const surface = (left + right) / 2 - 20 * home.scale;
    const slope = Math.atan2(right - left, reach * 2) / rad;
    const before = b.vy;
    if (this.hand) {
      b.vx += ((this.hand.x - b.x) * 90 - b.vx * 14) * dt;
      b.vy += ((this.hand.y - b.y) * 90 - b.vy * 14) * dt;
      b.va += ((TILT + clamp(b.vx * 0.03, -28, 28) - b.a) * 60 - b.va * 7) * dt;
    } else {
      const deep = b.y - surface;
      const wet = deep > -50 * home.scale;
      if (this.arrive) {
        b.vx += ((home.x - b.x) * 3.2 - b.vx * 3.4) * dt;
        if (Math.abs(home.x - b.x) < 6) this.arrive = 0;
      } else b.vx += ((home.x - b.x) * 5 - b.vx * (wet ? 2.4 : 0.4)) * dt;
      // Water pushes up, air lets it fall.
      b.vy += (clamp(-deep * 34, -2600, 1700) - b.vy * (wet ? 5 : 0.1)) * dt;
      b.va += ((TILT + slope * 0.5 - b.a) * 26 - b.va * 4) * dt;
      if (wet && before > 260 && deep < 30) {
        this.splash(b.x, surface, before);
        b.vy *= 0.72;
        b.va -= 40;
      }
    }
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.a += b.va * dt;
    // What goes down pushes the water aside.
    if (Math.abs(b.y - surface) < 70 * home.scale && this.clock < DRIFT[0]) {
      water.push(b.x, b.vy * dt * 2.4, 130 * home.scale);
      if (this.hand)
        water.push(b.x + Math.sign(b.vx) * 120 * home.scale, -Math.abs(b.vx) * dt * 1.3, 60);
    }
    for (const d of this.drops) {
      d.vy += 1500 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
    }
    this.drops = this.drops.filter((d) => d.y < water.at(FRONT, d.x) + 8);
    // The little pushes of the packing, each once.
    const at = [SLIDE[0] + 0.32, CORK[1] - 0.05];
    if (this.events < at.length && this.clock > at[this.events]) {
      b.vy += this.events ? 120 : 90;
      b.va += this.events ? 60 : -46;
      this.events += 1;
    }
  }

  private splash(x: number, y: number, speed: number) {
    const hard = clamp(speed / 900, 0.2, 1);
    this.water.push(x, 260 * hard, 100 * this.home.scale);
    for (let i = 0; i < 16; i++) {
      const side = i % 2 ? 1 : -1;
      const n = (i * 0.618) % 1;
      this.drops.push({
        x: x + side * (50 + 60 * n) * this.home.scale,
        y,
        vx: side * (60 + 190 * n) * hard,
        vy: -(240 + 330 * ((i * 0.37) % 1)) * hard,
        r: 2 + 3 * n,
      });
    }
  }

  /* ---------- picture ---------- */

  /** Place of the bottle now, on its way out or at home. */
  private place() {
    const { b, home, water } = this;
    const t = this.clock < 0 ? 0 : part(this.clock, DRIFT);
    if (!t) return { x: b.x, y: b.y, a: b.a, scale: home.scale, layer: FRONT, t };
    const go = 1 - (1 - smooth(t)) ** 1.5;
    const layer = mix(FRONT, 1, go);
    const scale = home.scale * Math.exp(Math.log((0.17 * this.mark.scale) / home.scale) * go);
    // A bow to the front of the buoy, then behind it.
    const x = mix(home.x, this.end, go) - Math.sin(go * Math.PI) * this.width * 0.07;
    const y = water.at(layer, x) + (b.y - water.at(FRONT, b.x)) * (scale / home.scale);
    const rock = Math.sin(water.time * 2.1) * 5 * Math.min(1, t * 6);
    return { x, y, a: mix(b.a, TILT * 0.7, Math.min(1, t * 3)) + rock, scale, layer, t };
  }

  private paint() {
    const { ctx, water, dpr } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);
    // The lamp of the buoy: two short flashes, then dark.
    const beat = water.time % 5;
    const flash = (at: number) => Math.exp(-(((beat - at) / 0.22) ** 2));
    const lamp = this.still ? 0.8 : 0.25 + 0.75 * Math.max(flash(1), flash(1.9));
    const boat = this.place();
    const before = Math.ceil(boat.layer);
    for (let layer = 0; layer <= FRONT; layer++) {
      if (layer === 3) this.paintBuoy(lamp);
      if (layer === FRONT) this.paintDrops();
      if (layer === before) this.paintBottle(boat, lamp);
      // The front water is clear enough to see the glass through it.
      ctx.globalAlpha = layer === FRONT ? 0.66 : 1;
      water.paint(ctx, layer, this.sea[layer], this.light, this.height);
      ctx.globalAlpha = 1;
      if (layer === 3) this.paintGlimmer(lamp);
    }
    this.paintNote();
  }

  private paintDrops() {
    const { ctx } = this;
    ctx.fillStyle = this.glass.c.glass;
    for (const d of this.drops) {
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, 7);
      ctx.fill();
    }
  }

  private paintBuoy(lamp: number) {
    const { ctx, water, mark } = this;
    ctx.save();
    ctx.translate(mark.x, water.at(2.6, mark.x) + 4 * mark.scale);
    ctx.rotate(Math.sin(water.time * 1.3) * 0.09);
    ctx.scale(mark.scale, mark.scale);
    this.glass.buoy(lamp);
    ctx.restore();
  }

  /** The lamp on the water. */
  private paintGlimmer(lamp: number) {
    const { ctx, water, mark } = this;
    ctx.fillStyle = this.glass.c.lamp;
    for (let i = 0; i < 6; i++) {
      const y = water.at(3 + i * 0.16, mark.x) + 4;
      const wide = (30 - i * 3) * mark.scale * (0.7 + 0.3 * Math.sin(water.time * 2 + i * 2));
      ctx.globalAlpha = (0.7 - i * 0.1) * (0.35 + 0.65 * lamp);
      ctx.beginPath();
      ctx.roundRect(
        mark.x - wide / 2 + Math.sin(water.time + i * 1.9) * 5,
        y,
        wide,
        2.6 * mark.scale,
        2,
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private paintBottle(boat: ReturnType<Voyage["place"]>, lamp: number) {
    const { ctx, water, glass, clock } = this;
    const corked = clock < 0 ? 0 : part(clock, CORK);
    if (!corked) this.paintFloatingCork();
    ctx.save();
    ctx.translate(boat.x, boat.y);
    ctx.rotate(boat.a * rad);
    ctx.scale(boat.scale, boat.scale);
    glass.back();
    if (clock >= SLIDE[1]) this.paintRollInside();
    if (corked >= 1) {
      ctx.save();
      ctx.translate(CORKED, 0);
      glass.cork();
      ctx.restore();
    }
    const nod = (boat.a - TILT) * 0.022;
    glass.front(
      clamp(0.58 + nod + Math.sin(water.time * 0.7) * 0.12),
      lamp * (boat.t < 0.7 ? 0.7 : 0),
    );
    ctx.restore();
  }

  private corkHome() {
    const x = this.home.x - 236 * this.home.scale;
    return { x, y: this.water.at(FRONT, x) - 1 };
  }

  private paintFloatingCork() {
    // It waits outside with a bottle that is only just coming in.
    const { ctx, water, home } = this;
    const { x, y } = this.corkHome();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.35 + Math.sin(water.time * 1.7) * 0.14);
    ctx.scale(home.scale, home.scale);
    this.glass.cork();
    ctx.restore();
  }

  /** Rolling, flying and slipping in happen in front of everything. */
  private paintNote() {
    const { ctx, note, clock, b, home } = this;
    if (!note || clock < 0) return;
    const { sheet } = note;
    const done = part(clock, ROLL);
    if (clock < FLY[0]) {
      const contact = sheet.height * (done * done * (2.2 - 1.2 * done));
      const r = radiusAt(contact, sheet.height, note.r);
      ctx.save();
      ctx.translate(note.x + sheet.width / 2, note.y);
      if (contact > 1) {
        ctx.save();
        ctx.translate(0, contact);
        drawRoll(ctx, sheet, contact, r);
        ctx.restore();
      }
      const flat = sheet.height - contact;
      if (flat > 0.5) {
        ctx.drawImage(
          sheet.picture,
          0,
          contact * sheet.scale,
          sheet.picture.width,
          flat * sheet.scale,
          -sheet.width / 2,
          contact,
          sheet.width,
          flat,
        );
        const fall = ctx.createLinearGradient(0, contact, 0, contact + r * 1.6);
        fall.addColorStop(0, "rgb(8 60 62 / .3)");
        fall.addColorStop(1, "rgb(8 60 62 / 0)");
        ctx.fillStyle = fall;
        if (contact > 1)
          ctx.fillRect(-sheet.width / 2, contact, sheet.width, Math.min(flat, r * 1.6));
      }
      ctx.restore();
    } else if (clock < SLIDE[1]) {
      const to = (ROLL_LONG * home.scale) / sheet.width;
      const fly = smooth(part(clock, FLY));
      const slip = part(clock, SLIDE);
      // First in front of the neck, then along the axis of the bottle.
      const outside = -196 - ROLL_LONG / 2 - 12;
      const along = mix(outside, ROLL_REST, slip * slip * (1.9 - 0.9 * slip));
      const down = smooth(clamp((along + 60) / (ROLL_REST + 60))) * this.rollFloor();
      const cos = Math.cos(b.a * rad);
      const sin = Math.sin(b.a * rad);
      const ex = b.x + (along * cos - down * sin) * home.scale;
      const ey = b.y + (along * sin + down * cos) * home.scale;
      const sx = note.x + sheet.width / 2;
      const sy = note.y + sheet.height;
      ctx.save();
      ctx.translate(mix(sx, ex, fly), mix(sy, ey, fly) - Math.sin(fly * Math.PI) * 70 * home.scale);
      ctx.rotate(b.a * rad * smooth(clamp(fly * 1.3)));
      const scale = mix(1, to, fly);
      ctx.scale(scale, scale);
      // It turns on the way until the first lines are in front.
      drawRoll(ctx, sheet, mix(sheet.height, sheet.face, fly), note.r);
      ctx.restore();
      if (slip > 0) {
        // The glass lies over the part that is already inside.
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.a * rad);
        ctx.scale(home.scale, home.scale);
        ctx.beginPath();
        ctx.rect(-193, -90, 400, 180);
        ctx.clip();
        this.glass.front(0.58, 0.4);
        ctx.restore();
        this.coverWithWater();
      }
    }
    const cork = part(clock, CORK);
    if (cork > 0 && cork < 1) {
      const from = this.corkHome();
      const cos = Math.cos(b.a * rad);
      const sin = Math.sin(b.a * rad);
      // Up in a bow, then straight into the neck.
      const over = clamp(cork / 0.72);
      const press = clamp((cork - 0.72) / 0.28) ** 2;
      const axis = mix(CORKED - 60, CORKED, press);
      const tx = b.x + axis * cos * home.scale;
      const ty = b.y + axis * sin * home.scale;
      const go = smooth(over);
      ctx.save();
      ctx.translate(
        mix(from.x, tx, go),
        mix(from.y, ty, go) - Math.sin(over * Math.PI) * 120 * home.scale,
      );
      ctx.rotate(mix(-0.35 - Math.PI * 2, b.a * rad, go));
      ctx.scale(home.scale, home.scale);
      this.glass.cork();
      ctx.restore();
    }
  }

  /** While the note is in front, the sea has to be laid over the bottle again. */
  private coverWithWater() {
    const { ctx, b, home, water } = this;
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x - 210 * home.scale, 0, 420 * home.scale, this.height);
    ctx.clip();
    ctx.globalAlpha = 0.4;
    water.paint(ctx, FRONT, this.sea[FRONT], this.light, this.height);
    ctx.restore();
  }

  private rollFloor() {
    if (!this.note) return 0;
    return 44 - (this.note.r * ROLL_LONG) / this.note.sheet.width;
  }

  private paintRollInside() {
    const { ctx, note } = this;
    if (!note) return;
    ctx.save();
    ctx.translate(ROLL_REST, this.rollFloor());
    const scale = ROLL_LONG / note.sheet.width;
    ctx.scale(scale, scale);
    drawRoll(ctx, note.sheet, note.sheet.face, note.r);
    ctx.restore();
  }
}
