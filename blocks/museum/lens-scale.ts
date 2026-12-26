/** How far the eye is from what it looks at, in units of 0.07 mm. */
export const distanceAt = (zoom: number) =>
  zoom < 1 ? 57 * (9 / 57) ** zoom : 9 * (1.42 / 9) ** (zoom - 1);
/** How many pixels one unit takes when a skeleton fits a frame of `width`. */
export const unitAt = (zoom: number, width: number) => (width * (9 / 5.2)) / distanceAt(zoom);
