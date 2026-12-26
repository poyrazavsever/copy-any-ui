import { DONE, jobs, SPARE } from "./jobs";
import type { Track } from "./track";
import { type Ball, type Hit, World } from "./world";

type Setup = {
  stage: HTMLElement;
  track: Track;
  calm: boolean;
  done: number;
  onHome: (done: number) => void;
  onHit: (what: Hit, strength: number, note: number) => void;
};

/** Keeps the world and the page in step, and sleeps when nothing rolls. */
export class Runner {
  world: World;
  private marbles = new Map<number, HTMLElement>();
  private live: HTMLElement;
  private stencil: HTMLElement;
  private turns: [number, HTMLElement[]][];
  private cups: HTMLElement[];
  private bell: SVGElement | null;
  private trail: SVGPathElement | null;
  private frame = 0;
  private before = 0;
  private seen = true;
  private scale = 1;
  private done: number;
  private jobOf = new Map<number, number>();
  private shape: ResizeObserver;
  private sight: IntersectionObserver;

  constructor(private setup: Setup) {
    const { stage, track, done } = setup;
    this.done = done;
    const find = <T extends Element>(q: string) => [...stage.querySelectorAll<T>(q)];
    this.live = find<HTMLElement>("[data-live]")[0];
    this.stencil = find<HTMLElement>("[data-tint]")[0].cloneNode(true) as HTMLElement;
    this.turns = [...track.switches.map((p) => p.id), "seesaw"].map((id, i) => [
      i,
      find<HTMLElement>(`[data-turn="${id}"]`),
    ]);
    this.cups = find<HTMLElement>("[data-cup]");
    this.bell = find<SVGElement>("[data-bell]")[0];
    this.trail = find<SVGPathElement>("[data-trail]")[0];
    this.world = new World(track);
    this.world.fill(done, SPARE);
    if (done === DONE) this.world.ready();
    this.world.balls.filter((b) => b.big).forEach((b, i) => void this.jobOf.set(b.id, i));
    this.world.listen = this.hit;
    this.world.onHome = () => {
      this.done++;
      setup.onHome(this.done);
    };
    this.world.onGone = (ball) => {
      const el = this.marbles.get(ball.id);
      this.marbles.delete(ball.id);
      el?.animate({ opacity: 0, scale: 0.3 }, { duration: 200 }).finished.then(
        () => el.remove(),
        () => el.remove(),
      );
    };
    this.live.textContent = "";
    this.measure();
    stage.dataset.running = "";
    this.shape = new ResizeObserver(() => {
      this.measure();
      this.paint();
    });
    this.shape.observe(stage);
    this.sight = new IntersectionObserver(([e]) => {
      this.seen = e.isIntersecting;
      this.wake();
    });
    this.sight.observe(stage);
    document.addEventListener("visibilitychange", this.wake);
  }

  private measure() {
    this.scale = this.setup.stage.clientWidth / this.setup.track.width || 1;
  }

  private hit = (what: Hit, strength: number, note: number) => {
    if (this.setup.calm) return;
    this.setup.onHit(what, strength, note);
    if (what === "bell" && strength > 0.2)
      this.setup.stage
        .querySelector("[data-wave]")
        ?.animate(
          { scale: [1, 2.3], opacity: [0.9, 0], strokeWidth: ["5px", "0.5px"] },
          { duration: 700, easing: "cubic-bezier(.1,.7,.3,1)" },
        );
    if (what === "chime" && strength > 0.1)
      this.setup.stage
        .querySelector(`[data-note="${note}"]`)
        ?.animate(
          { translate: ["0 0", "0 3px", "0 -2px", "0 1px", "0 0"] },
          { duration: 260, easing: "ease-out" },
        );
  };

  private element(ball: Ball) {
    let el = this.marbles.get(ball.id);
    if (!el) {
      el = this.stencil.cloneNode(true) as HTMLElement;
      el.removeAttribute("style");
      if (ball.big) {
        el.dataset.big = "true";
        const job = this.jobOf.get(ball.id) ?? this.done;
        el.dataset.tint = jobs[Math.min(jobs.length - 1, job)].tint;
      } else {
        delete el.dataset.big;
        el.dataset.tint = ["red", "green", "yellow"][ball.id % 3];
      }
      this.live.append(el);
      this.marbles.set(ball.id, el);
    }
    return el;
  }

  paint() {
    const { world, scale } = this;
    for (const ball of world.balls) {
      const el = this.element(ball);
      el.style.transform = `translate(${ball.x * scale}px, ${ball.y * scale}px)`;
      (el.firstElementChild as SVGElement).style.rotate = `${ball.angle}deg`;
    }
    const turns = [...world.switches, world.seesaw];
    for (const [i, els] of this.turns)
      for (const el of els) el.style.rotate = `${turns[i].angle}deg`;
    const { lift, track } = world;
    const lean = lift.tip * -24 * Math.sign(track.lift.x - track.width / 2);
    for (const cup of this.cups)
      cup.style.transform = `translate(0, ${(lift.y - track.lift.high) * scale}px) rotate(${lean}deg)`;
    if (this.bell) this.bell.style.translate = `${-world.bell.angle * 0.35}px 0`;
  }

  wake = () => {
    if (this.frame || !this.seen || document.hidden || this.setup.calm) return;
    if (!this.world.busy) return;
    this.before = 0;
    this.frame = requestAnimationFrame(this.tick);
  };

  private tick = (now: number) => {
    this.frame = 0;
    if (!this.seen || document.hidden) return;
    this.world.advance(this.before ? Math.min(0.05, (now - this.before) / 1000) : 1 / 60);
    this.before = now;
    this.paint();
    if (this.world.busy) this.frame = requestAnimationFrame(this.tick);
  };

  /** Without motion the marble is there at once, and a row of dots shows the way it took. */
  private solve(follow?: Ball) {
    const { world } = this;
    let ball = follow ?? null;
    let dots = "";
    for (let i = 0; i < 480 * 40 && (i < 5 || world.busy); i++) {
      world.step(1 / 480);
      ball ??= world.lift.ball;
      if (ball && !ball.carried && !ball.rest && i % 22 === 0)
        dots += `M${ball.x.toFixed(1)} ${ball.y.toFixed(1)}h0`;
    }
    this.trail?.setAttribute("d", dots);
    this.paint();
  }

  private go(follow?: Ball) {
    if (this.setup.calm) this.solve(follow);
    else this.wake();
  }

  /** The job that waited in the lift is finished. */
  start() {
    if (!this.world.lift.ball) return;
    const ball = this.world.lift.ball;
    this.world.release();
    this.go(ball);
  }

  /** Call this when another job of yours is done. */
  finish() {
    this.jobOf.set(this.world.finish().id, this.done);
    this.go();
  }

  send() {
    if (this.world.lift.waiting > 4) return;
    this.world.call();
    this.go();
  }

  drop(x: number, y: number) {
    const small = this.world.balls.filter((b) => !b.big);
    if (small.length >= 14) {
      const resting = small.filter((b) => b.rest);
      if (!resting.length) return;
      this.world.remove(resting[resting.length - 1]);
    }
    const ball = this.world.drop(x / this.scale, y / this.scale);
    this.go(ball);
  }

  /** Turns a switch to an angle while a hand holds it, or lets it snap to one of its ends. */
  turn(which: number, angle: number, held: boolean) {
    const turn = this.world.switches[which];
    turn.goal = angle;
    turn.held = held;
    if (this.setup.calm) {
      turn.angle = angle - 0.1;
      this.world.step(1 / 480);
      turn.angle = angle;
      this.paint();
    } else this.wake();
  }

  close() {
    cancelAnimationFrame(this.frame);
    this.shape.disconnect();
    this.sight.disconnect();
    document.removeEventListener("visibilitychange", this.wake);
    delete this.setup.stage.dataset.running;
  }
}
