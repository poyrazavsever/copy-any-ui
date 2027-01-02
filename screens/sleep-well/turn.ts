/** The clock's face: once around is twelve hours. */
const ROUND = 720;
const FULL = Math.PI * 2;

export function clamp(value: number, least: number, most: number) {
  "worklet";
  return Math.min(most, Math.max(least, value));
}

/** Radians, clockwise from twelve. */
export function angleOf(minutes: number) {
  "worklet";
  return (minutes / ROUND) * FULL;
}

/** The short way from one angle to another, in minutes on the face. */
export function turned(from: number, to: number) {
  "worklet";
  const way = ((((to - from + Math.PI) % FULL) + FULL) % FULL) - Math.PI;
  return (way / FULL) * ROUND;
}

/** The slice of the face from one time to a later one. */
export function wedge(centre: number, radius: number, from: number, to: number) {
  "worklet";
  const point = (minutes: number) => {
    const angle = angleOf(minutes);
    return `${centre + Math.sin(angle) * radius} ${centre - Math.cos(angle) * radius}`;
  };
  const large = to - from > ROUND / 2 ? 1 : 0;
  return `M${centre} ${centre}L${point(from)}A${radius} ${radius} 0 ${large} 1 ${point(to)}Z`;
}
