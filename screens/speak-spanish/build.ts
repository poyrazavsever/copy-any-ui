import * as Haptics from "expo-haptics";
import { useState } from "react";
import { Platform } from "react-native";
import type { Scene } from "./data";

/** The sentence being built. Tiles are known by number: the words in order first, then the extra ones. */
export function useSentence(scene: Scene, laid: number[], onDone: () => void) {
  const [placed, setPlaced] = useState(laid);
  const tiles = [...scene.words, ...scene.extra];
  const length = scene.words.length;
  // A tile fits when the word that belongs there reads the same, so equal tiles can swap.
  const fits = (tile: number, at: number) => tiles[tile]?.es === scene.words[at]?.es;
  const wrongAt = placed.findIndex((tile, at) => !fits(tile, at));
  const full = placed.length === length;
  const right = full && wrongAt < 0;

  const lay = (next: number[]) => {
    setPlaced(next);
    const done = next.length === length && next.every(fits);
    if (Platform.OS !== "web") {
      if (done) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      else Haptics.selectionAsync();
    }
    if (done) onDone();
  };

  const tap = (tile: number) => {
    if (placed.includes(tile)) lay(placed.filter((other) => other !== tile));
    else if (!full) lay([...placed, tile]);
  };

  /** Keeps what is right, drops what is not, and lays the next word. */
  const help = () => {
    const good = wrongAt < 0 ? placed : placed.slice(0, wrongAt);
    lay([...good, good.length]);
  };

  return { tiles, placed, full, right, wrong: tiles[placed[wrongAt] ?? -1], tap, help, lay };
}
