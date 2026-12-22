import type { ReactNode } from "react";
import { LayersDemo, MorphDemo, SceneDemo, TurnDemo } from "./demos";

export interface ObjectPattern {
  slug: string;
  title: string;
  /** What to try, shown on the page and in the index. */
  hint: string;
  render: () => ReactNode;
}

const stage = (children: ReactNode) => (
  <section className="mx-auto grid min-h-[70vh] max-w-4xl grid-cols-[minmax(0,1fr)] content-center gap-8 px-6 py-16">
    {children}
  </section>
);

export const OBJECTS: ObjectPattern[] = [
  {
    slug: "turn",
    title: "An object you can turn",
    hint: "Drag the lantern sideways and let go while it moves: it coasts to a stop. Tab to it and the arrow keys do the same.",
    render: () => stage(<TurnDemo />),
  },
  {
    slug: "layers",
    title: "An object that comes apart",
    hint: "Scroll: the sandwich holds still and its layers lift off one by one, each saying what it is. Scroll back and it closes.",
    render: () => <LayersDemo />,
  },
  {
    slug: "morph",
    title: "A shape that becomes another",
    hint: "Pick a stage: the shape flows into it, even when you change your mind halfway.",
    render: () => stage(<MorphDemo />),
  },
  {
    slug: "scene",
    title: "A scene that changes as you scroll",
    hint: "Scroll: the house holds still while the day passes, from morning to night.",
    render: () => <SceneDemo />,
  },
];
