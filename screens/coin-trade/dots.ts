/** Many dots as one path, which draws far quicker than one shape per dot. */
export function dotPath(places: { x: number; y: number }[], radius: number) {
  const r = radius.toFixed(2);
  const d = (radius * 2).toFixed(2);
  return places
    .map(
      ({ x, y }) =>
        `M${(x - radius).toFixed(2)} ${y.toFixed(2)}a${r} ${r} 0 1 0 ${d} 0a${r} ${r} 0 1 0 -${d} 0`,
    )
    .join("");
}
