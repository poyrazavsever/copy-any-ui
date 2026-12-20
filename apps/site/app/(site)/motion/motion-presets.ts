// The motion characters' token values, as @drapeui/core's MOTION_PRESETS defines them.
// The lab sets them on :root so a person can feel each pattern in all three.
export const LAB_PRESETS = {
  calm: {
    fast: 120,
    base: 200,
    slow: 320,
    ease: "cubic-bezier(0.25, 1, 0.5, 1)",
    spring:
      "linear(0, 0.012, 0.044, 0.089, 0.143, 0.201, 0.262, 0.323, 0.382, 0.439, 0.493, 0.543, 0.59, 0.634, 0.673, 0.709, 0.742, 0.771, 0.798, 0.822, 0.843, 0.862, 0.878, 0.893, 0.906, 0.918, 0.928, 0.937, 0.945, 0.952, 0.958, 0.964, 1)",
    stagger: 30,
    distance: 4,
  },
  lively: {
    fast: 100,
    base: 180,
    slow: 300,
    ease: "cubic-bezier(0.16, 1, 0.3, 1)",
    spring:
      "linear(0, 0.022, 0.078, 0.156, 0.247, 0.344, 0.44, 0.533, 0.618, 0.696, 0.764, 0.822, 0.872, 0.913, 0.946, 0.971, 0.991, 1.006, 1.016, 1.023, 1.027, 1.028, 1.028, 1.027, 1.025, 1.023, 1.02, 1.017, 1.015, 1.012, 1.01, 1.008, 1)",
    stagger: 40,
    distance: 8,
  },
  springy: {
    fast: 110,
    base: 220,
    slow: 450,
    ease: "cubic-bezier(0.16, 1, 0.3, 1)",
    spring:
      "linear(0, 0.04, 0.143, 0.282, 0.437, 0.591, 0.734, 0.856, 0.955, 1.03, 1.081, 1.111, 1.125, 1.125, 1.115, 1.1, 1.081, 1.061, 1.042, 1.026, 1.011, 1.001, 0.993, 0.988, 0.985, 0.984, 0.985, 0.986, 0.989, 0.991, 0.994, 0.996, 1)",
    stagger: 50,
    distance: 14,
  },
} as const;

export type LabPresetName = keyof typeof LAB_PRESETS;

export const isPreset = (v: unknown): v is LabPresetName =>
  typeof v === "string" && v in LAB_PRESETS;

export function presetCss(name: LabPresetName) {
  const v = LAB_PRESETS[name];
  return `:root{--dui-duration-fast:${v.fast}ms;--dui-duration-base:${v.base}ms;--dui-duration-slow:${v.slow}ms;--dui-ease-out:${v.ease};--dui-ease-in-out:cubic-bezier(0.65, 0, 0.35, 1);--dui-ease-spring:${v.spring};--dui-stagger:${v.stagger}ms;--dui-enter-distance:${v.distance}px}`;
}
