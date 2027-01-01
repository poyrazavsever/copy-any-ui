import { Image, type ImageSource } from "expo-image";
import { Beetroot } from "./beetroot";
import { Plant } from "./plant";
import type { VegId } from "./vegetables";

export type ProduceId = VegId | "redOnion";

/** Cut-out pictures and their shape, width by height. */
const PICTURES: Partial<Record<ProduceId, { source: ImageSource; ratio: number }>> = {
  carrot: { source: require("./pictures/carrot.webp"), ratio: 500 / 315 },
  courgette: { source: require("./pictures/courg.webp"), ratio: 500 / 321 },
  kale: { source: require("./pictures/kale.webp"), ratio: 428 / 500 },
  onion: { source: require("./pictures/onion.webp"), ratio: 375 / 430 },
  redOnion: { source: require("./pictures/red-onion.webp"), ratio: 391 / 452 },
  pea: { source: require("./pictures/pea.webp"), ratio: 238 / 500 },
};
export const ratioOf = (id: ProduceId) => (id === "beet" ? 2 / 3 : (PICTURES[id]?.ratio ?? 1));

/** What you carry into the kitchen: a picture, or a drawing where there is none. */
export function Produce({ id, width }: { id: ProduceId; width: number }) {
  const height = width / ratioOf(id);
  const picture = PICTURES[id];
  if (picture)
    return (
      <Image
        source={picture.source}
        alt=""
        contentFit="contain"
        transition={200}
        style={{ width, height }}
      />
    );
  if (id === "beet") return <Beetroot width={width} height={height} />;
  return id === "redOnion" ? null : <Plant id={id} size={width} />;
}
