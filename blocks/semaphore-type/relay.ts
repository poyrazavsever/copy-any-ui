import { type Arms, armsOf } from "./alphabet";

/** One arm: a damped spring that swings past its mark a little before it stands. */
interface Arm {
  angle: number;
  speed: number;
  goal: number;
}

export interface Tower {
  arms: [Arm, Arm];
  /** Number of letters of the message this tower has shown, the one it shows now included. */
  shown: number;
  letter: string;
  /** Seconds since it took this letter. */
  held: number;
}

const STIFF = 150;
const DAMP = 13.5;
/** A letter can be read once the arms have had time to swing over. */
const READABLE = 0.3;
/** Everybody holds a letter at least this long. */
const HOLD = 0.46;

const arm = (angle: number): Arm => ({ angle, speed: 0, goal: angle });

/** The nearest way round to the same direction. */
const towards = (from: number, to: number) => from + (((((to - from) % 360) + 540) % 360) - 180);

export class Relay {
  towers: Tower[];
  message = "";
  running = false;
  arrived = 0;

  private home: string;

  constructor(home: string) {
    this.home = home;
    this.towers = [...home].map((letter) => {
      const [upper, lower] = armsOf(letter);
      return { arms: [arm(upper), arm(lower)], shown: 0, letter, held: 9 };
    });
  }

  send(message: string) {
    this.message = message;
    this.running = message.length > 0;
    this.arrived = 0;
    for (const tower of this.towers) tower.shown = 0;
  }

  pose(tower: Tower, letter: string) {
    const next: Arms = armsOf(letter);
    const same = tower.letter === letter;
    tower.letter = letter;
    tower.held = 0;
    for (const [i, a] of tower.arms.entries()) {
      a.goal = towards(a.angle, next[i]);
      // Twice the same letter: a nod, so the next tower knows it is a new one.
      if (same) a.speed += i ? 420 : -420;
    }
  }

  /** Moves everything on by `dt` seconds. Returns false once nothing moves any more. */
  step(dt: number): boolean {
    const { towers, message } = this;
    let busy = false;
    for (const [k, tower] of towers.entries()) {
      tower.held += dt;
      if (this.running && tower.shown < message.length) {
        const before = towers[k - 1];
        const after = towers[k + 1];
        // Wait until the one before shows the next letter, and the one after has taken this one.
        const offered = !before || (before.shown > tower.shown && before.held > READABLE);
        const taken = !after || after.shown >= tower.shown;
        if (offered && taken && (tower.shown === 0 || tower.held > HOLD)) {
          this.pose(tower, message[tower.shown]);
          tower.shown++;
        }
      }
      for (const a of tower.arms) {
        a.speed += ((a.goal - a.angle) * STIFF - a.speed * DAMP) * dt;
        a.angle += a.speed * dt;
        if (Math.abs(a.speed) > 0.6 || Math.abs(a.goal - a.angle) > 0.2) busy = true;
        else a.angle = a.goal;
      }
    }
    const last = towers[towers.length - 1];
    if (this.running && last.held > READABLE) this.arrived = last.shown;
    if (this.running && this.arrived === message.length) {
      this.running = false;
      for (const [k, tower] of towers.entries()) this.pose(tower, this.home[k]);
    }
    return this.running || busy;
  }

  /** The end of it all at once, for people who do not want movement. */
  finish() {
    this.running = false;
    this.arrived = this.message.length;
    for (const [k, tower] of this.towers.entries()) {
      this.pose(tower, this.home[k]);
      for (const a of tower.arms) {
        a.angle = a.goal;
        a.speed = 0;
      }
    }
  }
}
