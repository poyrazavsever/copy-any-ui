export type Shot = { x: number; y: number; zoom: number; pitch: number; turn: number };
export type Seen = { x: number; y: number; scale: number };

/** The part of the town the flat map shows. The drawing in the page and the live map share it. */
export const FRAME = { x: -860, y: -520, w: 1440, h: 1040, show: 500 };

export function flatShot(w: number, h: number): Shot {
  if (w < 700) return { x: -325, y: 0, zoom: w / 850, pitch: 0, turn: 0 };
  return { x: -140, y: 0, zoom: Math.max(w / FRAME.w, h / FRAME.show), pitch: 0, turn: 0 };
}

/** A pinhole camera over the town. `far` is the distance to the paper, in pixels. */
export function lens(shot: Shot, w: number, h: number) {
  const far = 1150;
  const [cp, sp] = [Math.cos(shot.pitch), Math.sin(shot.pitch)];
  const [ct, st] = [Math.cos(shot.turn) * shot.zoom, Math.sin(shot.turn) * shot.zoom];
  // The spot we look at sinks a little when the map lies down, so there is room for tall things.
  const [cx, cy] = [w / 2, h * (0.5 + 0.2 * sp)];
  const out: Seen = { x: 0, y: 0, scale: 1 };
  return {
    /** Reuses one object: read it before the next call. */
    at(x: number, y: number, up = 0): Seen {
      const [dx, dy] = [x - shot.x, y - shot.y];
      const v = dx * st + dy * ct;
      const z = up * shot.zoom;
      const depth = far - v * sp - z * cp;
      out.scale = depth > far * 0.2 ? far / depth : 0;
      out.x = cx + (dx * ct - dy * st) * out.scale;
      out.y = cy + (v * cp - z * sp) * out.scale;
      return out;
    },
    /** Larger is closer. */
    near: (x: number, y: number) => x * st + y * ct,
    /** The spot on the ground below the camera. */
    from: [
      shot.x + (Math.sin(shot.turn) * far * sp) / shot.zoom,
      shot.y + (Math.cos(shot.turn) * far * sp) / shot.zoom,
    ],
  };
}
