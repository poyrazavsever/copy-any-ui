import { useEffect } from "react";
import { usePanGesture } from "react-native-gesture-handler";
import { useReducedMotion, useSharedValue, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const SLIDE = { stiffness: 140, damping: 22, mass: 1 };

/** `page` follows the finger: 0 is the first chair, 0.5 is half-way to the second. */
export function useSwipe(at: number, count: number, width: number, onChange: (i: number) => void) {
  const still = useReducedMotion();
  const page = useSharedValue(at);
  const from = useSharedValue(at);
  const last = count - 1;

  useEffect(() => {
    page.set(still ? at : withSpring(at, SLIDE));
  }, [at, still, page]);

  const pan = usePanGesture({
    activeOffsetX: [-10, 10],
    failOffsetY: [-20, 20],
    onActivate: () => {
      from.set(page.get());
    },
    onUpdate: (event) => {
      if (still) return;
      const next = from.get() - event.translationX / width;
      // Past the first and last chair the finger pulls against a rubber band.
      const edge = Math.min(Math.max(next, 0), last);
      page.set(edge + (next - edge) * 0.3);
    },
    onDeactivate: (event) => {
      const thrown = from.get() - (event.translationX + event.velocityX * 0.18) / width;
      const near = Math.min(Math.max(Math.round(thrown), at - 1, 0), at + 1, last);
      if (!still) page.set(withSpring(near, { ...SLIDE, velocity: -event.velocityX / width }));
      if (near !== at) scheduleOnRN(onChange, near);
    },
  });

  return { page, pan };
}
