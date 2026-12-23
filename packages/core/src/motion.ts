import type { ResolvedDesign } from "./resolve.js";
import type { Source } from "./theme/shadcn.js";

export type MotionPresetName = "calm" | "lively" | "springy";

/** The motion values drapeui writes. Durations in ms, distances in px. */
export interface MotionValues {
  durationFast: number;
  durationBase: number;
  durationSlow: number;
  delayBase: number;
  /** For things arriving or reacting: colour, hover, focus. */
  easeOut: string;
  /** For things moving from one place to another. */
  easeInOut: string;
  /** For entrances and presses; a real spring as CSS `linear()`. */
  easeSpring: string;
  enterDistance: number;
  pressScale: number;
  hoverLift: number;
  stagger: number;
}

/**
 * Sample a damped spring into a CSS `linear()` easing. `damping` is the damping ratio:
 * 1 settles without overshoot, 0.75 overshoots ~3%, 0.55 ~13%.
 */
export function springEasing(damping: number, samples = 32): string {
  // Scale the spring so its envelope has decayed to 0.5% at the end of the animation.
  const omega = Math.log(200) / damping;
  const points: number[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    let x: number;
    if (damping >= 1) {
      x = 1 - Math.exp(-omega * t) * (1 + omega * t);
    } else {
      const wd = omega * Math.sqrt(1 - damping * damping);
      const decay = Math.exp(-damping * omega * t);
      x = 1 - decay * (Math.cos(wd * t) + ((damping * omega) / wd) * Math.sin(wd * t));
    }
    points.push(i === samples ? 1 : Number(x.toFixed(3)));
  }
  return `linear(${points.join(", ")})`;
}

export const MOTION_PRESETS: Record<MotionPresetName, MotionValues> = {
  calm: {
    durationFast: 120,
    durationBase: 200,
    durationSlow: 320,
    delayBase: 0,
    easeOut: "cubic-bezier(0.25, 1, 0.5, 1)",
    easeInOut: "cubic-bezier(0.65, 0, 0.35, 1)",
    easeSpring: springEasing(1),
    enterDistance: 4,
    pressScale: 0.99,
    hoverLift: 0,
    stagger: 30,
  },
  lively: {
    durationFast: 100,
    durationBase: 180,
    durationSlow: 300,
    delayBase: 0,
    easeOut: "cubic-bezier(0.16, 1, 0.3, 1)",
    easeInOut: "cubic-bezier(0.65, 0, 0.35, 1)",
    easeSpring: springEasing(0.75),
    enterDistance: 8,
    pressScale: 0.97,
    hoverLift: -1,
    stagger: 40,
  },
  springy: {
    durationFast: 110,
    durationBase: 220,
    durationSlow: 450,
    delayBase: 0,
    easeOut: "cubic-bezier(0.16, 1, 0.3, 1)",
    easeInOut: "cubic-bezier(0.65, 0, 0.35, 1)",
    easeSpring: springEasing(0.55),
    enterDistance: 14,
    pressScale: 0.94,
    hoverLift: -2,
    stagger: 50,
  },
};

/** Words in a design's own prose that suggest how it should move. */
const CHARACTER: Record<Exclude<MotionPresetName, "lively">, RegExp> = {
  calm: /\b(calm|quiet|restrained|minimal(ist)?|understated|serene|editorial|luxur\w*|elegant|refined|serious|sober|subtle|austere|precise|professional|enterprise)\b/gi,
  springy:
    /\b(playful|fun|bouncy|bounce|springy|joyful|whimsical|friendly|cheerful|energetic|vibrant|delightful|delight|cute|toy-?like)\b/gi,
};

/** "Never bounce", "not playful or cute", "no springy overshoot": words a design turns down. */
const TURNED_DOWN =
  /\b(?:never|not|no|don['’]t|avoid|without|nothing|isn['’]t)\b(?:\s+(?:be|use|a|an|any|too|overly|very))*\s+[\w-]+(?:(?:,\s*|\s+(?:or|and|nor)\s+|,\s*(?:or|and|nor)\s+)[\w-]+)*/gi;

export type MotionKey = keyof MotionValues;

export interface MotionTheme {
  preset: { name: MotionPresetName; reason: string };
  values: MotionValues;
  sources: Record<MotionKey, Source>;
}

/**
 * Turn a design's `motion` tokens into drapeui's motion values. Tokens win where they exist;
 * everything else comes from the preset that best matches the design's described character.
 */
export function mapMotion(design: ResolvedDesign): MotionTheme {
  const preset = choosePreset(design);
  const values: MotionValues = { ...MOTION_PRESETS[preset.name] };
  const sources = Object.fromEntries(
    Object.keys(values).map((key) => [key, { kind: "default" } satisfies Source]),
  ) as Record<MotionKey, Source>;

  const tokens = [...(design.system.motion ?? new Map())].map(([name, value]) => ({
    name,
    key: name.toLowerCase(),
    duration: parseDuration(value.duration),
    delay: parseDuration(value.delay),
    ease:
      value.timingFunction && SAFE_EASING.test(value.timingFunction)
        ? value.timingFunction
        : undefined,
  }));
  const take = (key: MotionKey, token: (typeof tokens)[number], field: "duration" | "ease") => {
    sources[key] = {
      kind: "token",
      token: `motion.${token.name}${field === "duration" ? ".duration" : ".timingFunction"}`,
    };
    if (key === "durationBase" && token.delay !== undefined) {
      values.delayBase = token.delay;
      sources.delayBase = { kind: "token", token: `motion.${token.name}.delay` };
    }
  };

  // Durations: by name first, then the remaining ones in order of length.
  const slots: Array<["durationFast" | "durationBase" | "durationSlow", RegExp]> = [
    ["durationFast", /fast|quick|micro|instant|short|hover|press|tap/],
    ["durationSlow", /slow|long|emphasi|page|modal|dialog|overlay|large/],
    ["durationBase", /base|default|standard|normal|medium|enter|exit|regular/],
  ];
  const used = new Set<string>();
  for (const [key, pattern] of slots) {
    const token = tokens.find(
      (t) => t.duration !== undefined && !used.has(t.name) && pattern.test(t.key),
    );
    if (token?.duration === undefined) continue;
    values[key] = token.duration;
    used.add(token.name);
    take(key, token, "duration");
  }
  const rest = tokens
    .filter((t) => t.duration !== undefined && !used.has(t.name))
    .sort((a, b) => (a.duration ?? 0) - (b.duration ?? 0));
  const openSlots = (["durationFast", "durationBase", "durationSlow"] as const).filter(
    (key) => sources[key].kind === "default",
  );
  if (rest.length === 1 && openSlots.includes("durationBase")) {
    const token = rest[0];
    if (token?.duration !== undefined) {
      values.durationBase = token.duration;
      take("durationBase", token, "duration");
    }
  } else {
    rest.slice(0, openSlots.length).forEach((token, i) => {
      const key = openSlots[i];
      if (!key || token.duration === undefined) return;
      values[key] = token.duration;
      take(key, token, "duration");
    });
  }

  // Easings: a named in-out curve, then the base token's curve, then any curve the design uses.
  const curved = tokens.filter((t) => t.ease && !/^(linear|step)/.test(t.ease));
  const inOut = curved.find((t) => /in-?out|standard|move/.test(t.key));
  if (inOut?.ease) {
    values.easeInOut = inOut.ease;
    take("easeInOut", inOut, "ease");
  }
  const out =
    curved.find((t) => t !== inOut && /out|enter|base|default|emphasi/.test(t.key)) ??
    curved.find((t) => t !== inOut);
  if (out?.ease) {
    values.easeOut = out.ease;
    take("easeOut", out, "ease");
  }

  return { preset, values, sources };
}

function choosePreset(design: ResolvedDesign): MotionTheme["preset"] {
  const text = [
    design.description ?? "",
    ...design.sections
      .filter((s) => /overview|brand|style|motion|voice/i.test(s.heading))
      .map((s) => s.content),
  ]
    .join("\n")
    .replace(TURNED_DOWN, "");
  const hits = (pattern: RegExp) => [
    ...new Set((text.match(pattern) ?? []).map((w) => w.toLowerCase())),
  ];
  const calm = hits(CHARACTER.calm);
  const springy = hits(CHARACTER.springy);
  const quote = (words: string[]) =>
    words
      .slice(0, 3)
      .map((w) => `"${w}"`)
      .join(", ");
  if (springy.length > calm.length) {
    return { name: "springy", reason: `the design describes itself as ${quote(springy)}` };
  }
  if (calm.length > springy.length) {
    return { name: "calm", reason: `the design describes itself as ${quote(calm)}` };
  }
  return {
    name: "lively",
    reason: "the design doesn't describe its pace, so drapeui uses its default",
  };
}

/** CSS easings the reference parser accepts; checked again before anything reaches a stylesheet. */
const SAFE_EASING =
  /^(linear|ease|ease-in|ease-out|ease-in-out|step-start|step-end|cubic-bezier\(\s*-?[\d.]+\s*(,\s*-?[\d.]+\s*){3}\)|steps\(\s*\d+\s*(,\s*[a-z-]+\s*)?\))$/;

function parseDuration(value: string | undefined): number | undefined {
  const match = value?.trim().match(/^(\d+(?:\.\d+)?)(ms|s)$/);
  if (!match) return undefined;
  const ms = Number(match[1]) * (match[2] === "s" ? 1000 : 1);
  return ms > 0 && ms <= 2000 ? Math.round(ms) : undefined;
}

/**
 * Render the motion layer for a Tailwind v4 `globals.css` (or, with `tailwind: false`, plain CSS):
 * - new defaults for every `transition` utility, so the app's existing hovers and focus states
 *   pick up the design's pace without touching a component;
 * - `--dui-*` variables and three utilities: `drape-hover`, `drape-press`, `drape-enter`;
 * - a reduced-motion block that turns movement off and keeps fades short.
 */
export function renderMotionCss(motion: MotionTheme, options: { tailwind?: boolean } = {}): string {
  const v = motion.values;
  // Without Tailwind there are no utilities to retune; the three effects become plain classes.
  const tailwind = options.tailwind !== false;
  const effect = (name: string) => (tailwind ? `@utility ${name}` : `.${name}`);
  const defaults = `@theme {
  --default-transition-duration: ${v.durationBase}ms;
  --default-transition-timing-function: ${v.easeOut};
  --ease-drape: ${v.easeOut};
  --ease-drape-in-out: ${v.easeInOut};
  --ease-drape-spring: ${v.easeSpring};
}

`;
  return `/* Motion by drapeui: ${motion.preset.name} preset, because ${motion.preset.reason.replace(/\*\//g, "")}. */
${tailwind ? defaults : ""}:root {
  --dui-duration-fast: ${v.durationFast}ms;
  --dui-duration-base: ${v.durationBase}ms;
  --dui-delay: ${v.delayBase}ms;
  --dui-duration-slow: ${v.durationSlow}ms;
  --dui-ease-out: ${v.easeOut};
  --dui-ease-in-out: ${v.easeInOut};
  --dui-ease-spring: ${v.easeSpring};
  --dui-enter-distance: ${v.enterDistance}px;
  --dui-press-scale: ${v.pressScale};
  --dui-hover-lift: ${v.hoverLift}px;
  --dui-stagger: ${v.stagger}ms;
}

@keyframes drape-enter {
  from {
    opacity: 0;
    transform: translateY(var(--dui-enter-distance));
  }
}

${effect("drape-hover")} {
  transition-property: transform, box-shadow, background-color, border-color, color;
  transition-duration: var(--dui-duration-fast);
  transition-timing-function: var(--dui-ease-out);
  &:hover {
    transform: translateY(var(--dui-hover-lift));
  }
}

${effect("drape-press")} {
  transition-property: transform, background-color, color;
  transition-duration: var(--dui-duration-fast);
  transition-timing-function: var(--dui-ease-spring);
  &:active {
    transform: scale(var(--dui-press-scale));
  }
}

${effect("drape-enter")} {
  animation: drape-enter var(--dui-duration-slow) var(--dui-ease-spring) both;
  animation-delay: calc(var(--dui-delay) + var(--drape-index, 0) * var(--dui-stagger));
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --dui-enter-distance: 0px;
    --dui-press-scale: 1;
    --dui-hover-lift: 0px;
    --dui-stagger: 0ms;
    --dui-delay: 0ms;
    --dui-duration-slow: var(--dui-duration-fast);
  }
}
`;
}
