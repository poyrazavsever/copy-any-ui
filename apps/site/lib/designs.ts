import data from "./designs.generated.json";

export interface Design {
  name: string;
  title: string;
  description: string;
  base: "light" | "dark";
  motion: { preset: "calm" | "lively" | "springy"; reason: string };
  fonts: { sans: string | null; heading: string | null; mono: string | null };
  colors: Array<{ token: string; hex: string }>;
  swatches: Array<{ key: string; light: string | null; dark: string | null }>;
}

/** Every design in `designs/`, read from the file scripts/build-designs.mjs writes. */
export const designs = data as Design[];

export function getDesign(name: string): Design | undefined {
  return designs.find((d) => d.name === name);
}

export const REPO = "https://github.com/poyrazavsever/drapeui";
export const NPM = "https://www.npmjs.com/package/drapeui";

export const designSource = (name: string) => `${REPO}/blob/main/designs/${name}/DESIGN.md`;
