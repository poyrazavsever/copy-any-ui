import type { Tool } from "./shapes";

/*
 * The one small thing each object does. Every move is a little piece of physics that can be nudged
 * again at any moment, and says when it has come to rest.
 */

export type Move = {
  now: [number, number, number];
  /** `side` is -1 or 1: the direction the hand came from. */
  nudge: (side: number) => void;
  /** Moves on by `dt` seconds; true while there is something to see. */
  step: (dt: number) => boolean;
};

const settled = (...v: number[]) => v.every((n) => Math.abs(n) < 0.002);

const swing = (pull: number, drag: number, push: number, heavy: number): Move => {
  let speed = 0;
  let lag = 0;
  const now: Move["now"] = [0, 0, 0];
  return {
    now,
    nudge(side) {
      speed += side * push * (Math.abs(speed) > push * 0.6 ? 0.3 : 1);
    },
    step(dt) {
      speed += (-Math.sin(now[0]) * pull - speed * drag) * dt;
      now[0] += speed * dt;
      lag += ((now[0] - now[1]) * heavy - lag * drag * 2.4) * dt;
      now[1] += lag * dt;
      if (!settled(speed, now[0], lag, now[0] - now[1])) return true;
      now[0] = now[1] = speed = lag = 0;
      return false;
    },
  };
};

export const makeMoves = (): Record<Tool, Move> => {
  const plumb = swing(8.2, 0.62, 0.34, 0);
  const spinning = { speed: 0 };
  return {
    bell: swing(30, 1.25, 2.6, 46),
    plumb: {
      now: plumb.now,
      nudge(side) {
        plumb.nudge(side);
        spinning.speed += side * 2.4;
      },
      step(dt) {
        const turned = plumb.now[1];
        const busy = plumb.step(dt);
        spinning.speed *= Math.exp(-1.1 * dt);
        plumb.now[1] = turned + spinning.speed * dt;
        return busy || Math.abs(spinning.speed) > 0.01;
      },
    },
    target: (() => {
      let t = 9;
      const now: Move["now"] = [0, 0, 0];
      return {
        now,
        nudge() {
          if (t > 0.75) t = 0;
        },
        step(dt) {
          if (t > 2.2) return false;
          t += dt;
          // Drawn back slowly, thrown fast, then it trembles in the board.
          const back = Math.min(1, t / 0.42);
          const fly = Math.max(0, Math.min(1, (t - 0.5) / 0.09));
          now[0] = 0.85 * (1 - (1 - back) ** 3) * (1 - fly * fly);
          const after = t - 0.59;
          now[1] = after > 0 ? Math.sin(after * 52) * 0.1 * Math.exp(-after * 4.6) : 0;
          if (t > 2.2) now[0] = now[1] = 0;
          return true;
        },
      };
    })(),
    dial: (() => {
      let goal = 0;
      let speed = 0;
      let n = 0;
      const now: Move["now"] = [0, 0, 0];
      const marks = [9, -6, 12, -15];
      return {
        now,
        nudge() {
          goal += (marks[n++ % marks.length] * Math.PI * 2) / 40;
        },
        step(dt) {
          speed += ((goal - now[0]) * 90 - speed * 11) * dt;
          now[0] += speed * dt;
          if (!settled(speed, goal - now[0])) return true;
          now[0] = goal;
          speed = 0;
          return false;
        },
      };
    })(),
    bricks: (() => {
      let up = 0;
      let turn = 0;
      let tilt = 0;
      let goal = 0;
      const now: Move["now"] = [0, 0, 0];
      return {
        now,
        nudge(side) {
          if (now[0] > 0.02) return;
          up = 2.35;
          tilt = side * 1.5;
          goal = goal ? 0 : 0.42;
        },
        step(dt) {
          up -= 9 * dt;
          now[0] += up * dt;
          if (now[0] <= 0) {
            now[0] = 0;
            up = up < -0.5 ? -up * 0.24 : 0;
            tilt = 0;
            now[2] *= Math.exp(-40 * dt);
          } else {
            tilt -= now[2] * 60 * dt;
            now[2] += tilt * dt;
          }
          turn += ((goal - now[1]) * 70 - turn * 12) * dt;
          now[1] += turn * dt;
          return !(now[0] === 0 && settled(up, turn, now[1] - goal, now[2]));
        },
      };
    })(),
    lock: (() => {
      let open = 0;
      let left = 0;
      let lift = 0;
      let spin = 0;
      const now: Move["now"] = [0, 0, 0];
      return {
        now,
        nudge() {
          left = 0.75;
        },
        step(dt) {
          left -= dt;
          open = left > 0 ? 1 : 0;
          // It has to swing back over its hole before it can drop.
          const high = open || now[1] > 0.12 ? 0.32 : 0;
          const wide = open && now[0] > 0.2 ? 0.75 : 0;
          lift += ((high - now[0]) * (high ? 130 : 420) - lift * (high ? 15 : 24)) * dt;
          now[0] += lift * dt;
          spin += ((wide - now[1]) * 120 - spin * 17) * dt;
          now[1] += spin * dt;
          return left > 0 || !settled(lift, spin, now[0], now[1]);
        },
      };
    })(),
  };
};
