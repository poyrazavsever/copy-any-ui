import { COGS, chainRun, PITCH, pitchRadius, RING, type Run, seated, TURN } from "./drive";

/** Places in one turn of the hub where the pawls can bite. */
const PAWLS = 24;
const STEP = TURN / PAWLS;
const CADENCE = (82 / 60) * TURN;
/** The valve is the heavy side of a wheel, so a free wheel ends with it at the bottom. */
const VALVE = Math.PI / 2;

const wrap = (n: number, m: number) => n - Math.round(n / m) * m;

/** The moving parts of the hero bike. All angles in radians, clockwise as seen from the chain side. */
export class Drive {
  crank = -0.55;
  crankSpeed = 0;
  cassette = 0;
  rear = 0.35;
  rearSpeed = 0;
  front = 0.9;
  frontSpeed = 0;
  gear = COGS.length - 4;
  run: Run;
  /** Grows by one with every click of the freewheel. */
  ticks = 0;
  /** Where the hand wants the crank or a wheel to be, while it holds it. */
  hand: { part: "crank" | "rear" | "front"; at: number } | null = null;
  pedalling = false;
  private free = 0;
  private cog = pitchRadius(COGS[this.gear]);

  constructor() {
    this.run = chainRun(this.cog);
    this.seat(1);
  }

  /** How far the chain has moved. */
  get chain() {
    return (this.crank / TURN) * RING * PITCH;
  }
  get ring() {
    return seated(this.run.ring, RING, 0) + this.crank;
  }
  get shifting() {
    return Math.abs(this.cog - pitchRadius(COGS[this.gear])) > 0.02;
  }
  get still() {
    return (
      !this.hand &&
      !this.pedalling &&
      !this.shifting &&
      !this.crankSpeed &&
      !this.rearSpeed &&
      !this.frontSpeed
    );
  }

  shift(gear: number, atOnce = false) {
    this.gear = Math.min(COGS.length - 1, Math.max(0, gear));
    if (!atOnce) return;
    this.cog = pitchRadius(COGS[this.gear]);
    this.run = chainRun(this.cog);
    this.seat(1);
  }

  /** Lets the teeth settle under the rollers. */
  private seat(amount: number) {
    const teeth = COGS[this.gear];
    const off = wrap(seated(this.run.cog, teeth, this.chain) - this.cassette, TURN / teeth);
    this.cassette += off * amount;
  }

  /** Moves everything on. `changed` is true when the chain took a new line. */
  step(seconds: number) {
    const changed = this.shifting;
    if (changed) {
      const goal = pitchRadius(COGS[this.gear]);
      const left = (goal - this.cog) * Math.exp(-seconds * 13);
      this.cog = Math.abs(left) < 0.05 ? goal : goal - left;
      this.run = chainRun(this.cog);
    }
    const parts = Math.max(1, Math.ceil(seconds * 240));
    for (let i = 0; i < parts; i++) this.part(seconds / parts);
    this.seat(1 - Math.exp(-seconds * 14));
    return changed;
  }

  private part(dt: number) {
    const ratio = RING / COGS[this.gear];
    const { hand } = this;

    if (hand?.part === "crank")
      this.crankSpeed = Math.max(-26, Math.min(26, (hand.at - this.crank) * 16));
    else if (this.pedalling) this.crankSpeed += (CADENCE - this.crankSpeed) * dt * 4;
    else {
      this.crankSpeed *= Math.exp(-dt * 5);
      if (Math.abs(this.crankSpeed) < 0.02) this.crankSpeed = 0;
    }

    if (hand?.part === "rear") {
      this.rearSpeed = Math.max(-30, Math.min(30, (hand.at - this.rear) * 18));
      // Turned backwards, the pawls bite and the wheel takes the chain and the pedals with it.
      if (this.crankSpeed * ratio > this.rearSpeed) this.crankSpeed = this.rearSpeed / ratio;
    }

    const driven = this.crankSpeed * ratio;
    if (hand?.part !== "rear") {
      if (this.rearSpeed <= driven && driven > 0) this.rearSpeed = driven;
      else if (this.rearSpeed > 0) this.slow(dt);
      else this.settle(dt, driven);
    }

    this.crank += this.crankSpeed * dt;
    this.cassette += driven * dt;
    this.rear += this.rearSpeed * dt;
    const before = Math.floor(this.free / STEP);
    this.free = Math.max(0, this.free + (this.rearSpeed - driven) * dt);
    const passed = Math.floor(this.free / STEP) - before;
    if (passed > 0) {
      this.ticks += passed;
      if (hand?.part !== "rear" && this.rearSpeed > 0)
        this.rearSpeed = Math.max(0.25, this.rearSpeed * 0.985);
    }

    if (hand?.part === "front")
      this.frontSpeed = Math.max(-30, Math.min(30, (hand.at - this.front) * 18));
    else if (this.frontSpeed) {
      const lean = Math.sin(VALVE - this.front);
      this.frontSpeed += lean * 1.6 * dt;
      this.frontSpeed *= Math.exp(-dt * 0.34);
      if (Math.abs(this.frontSpeed) < 0.03 && Math.abs(lean) < 0.03) this.frontSpeed = 0;
    }
    this.front += this.frontSpeed * dt;
  }

  /** Coasting: bearings, air, and pawls that have to climb every tooth. */
  private slow(dt: number) {
    const climb = (this.free % STEP) / STEP;
    this.rearSpeed -= (0.42 + 0.34 * this.rearSpeed + (climb - 0.25) * 1.5) * dt;
    if (this.rearSpeed < 0.02) this.rearSpeed = -0.001;
  }

  /** Too slow for the next tooth: the wheel rocks back into the last one and stays. */
  private settle(dt: number, driven: number) {
    const back = this.free % STEP;
    if (driven < 0) {
      this.rearSpeed = 0;
      return;
    }
    if (back < 0.002 || !this.rearSpeed) {
      this.rearSpeed = 0;
      return;
    }
    this.rearSpeed += (-back * 60 - this.rearSpeed * 9) * dt;
    if (this.rearSpeed >= 0) this.rearSpeed = -0.001;
    if (-this.rearSpeed * dt > back) this.rearSpeed = 0;
  }
}
