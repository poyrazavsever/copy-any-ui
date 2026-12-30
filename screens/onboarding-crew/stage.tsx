import { type ReactNode, useCallback, useEffect, useState } from "react";
import { type LayoutChangeEvent, StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Hopper, type Member } from "./hopper";

type Actor = { key: number; member: Member; from: number; leaves: number; shift: number };

type Props = {
  member: Member;
  /** 1 when the story moves on, -1 when it goes back. */
  direction: number;
  /** Compared with the stage: how tall the character is, and how far it stands to the side. */
  tall: number;
  shift: number;
  cheer: boolean;
  onSwipe: (direction: number) => void;
  /** The row above the stage and the words below it. */
  children: [ReactNode, ReactNode];
};

/** The coloured screen and whoever is on it. A new `member` hops in while the last one leaves. */
export function Stage({ member, direction, tall, shift, cheer, onSwipe, children }: Props) {
  const [box, setBox] = useState({ width: 0, height: 0 });
  const [actors, setActors] = useState<Actor[]>([{ key: 0, member, from: 0, leaves: 0, shift }]);
  const still = useReducedMotion();
  const drag = useSharedValue(0);
  const wall = useSharedValue(member.background);
  const now = actors[actors.length - 1];

  // Adjusted while rendering, as React advises, so there is no frame without a character.
  if (now.member.id !== member.id) {
    setActors([
      ...actors.map((actor) => (actor.leaves ? actor : { ...actor, leaves: direction })),
      { key: now.key + 1, member, from: direction, leaves: 0, shift },
    ]);
  } else if (now.shift !== shift) {
    setActors([...actors.slice(0, -1), { ...now, shift }]);
  }

  useEffect(() => {
    wall.set(withTiming(member.background, { duration: still ? 0 : 420 }));
  }, [member, still, wall]);

  const gone = useCallback(
    (key: number) => setActors((all) => all.filter((actor) => actor.key !== key)),
    [],
  );

  const pan = usePanGesture({
    activeOffsetX: [-12, 12],
    failOffsetY: [-24, 24],
    onUpdate: (event) => {
      if (!still) drag.set(event.translationX);
    },
    onDeactivate: (event) => {
      const thrown = event.translationX + event.velocityX * 0.15;
      if (Math.abs(thrown) > 70) scheduleOnRN(onSwipe, thrown < 0 ? 1 : -1);
      drag.set(withSpring(0, { stiffness: 200, damping: 14 }));
    },
  });

  const color = useAnimatedStyle(() => ({ backgroundColor: wall.get() }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.wall, color]}>
        {children[0]}
        <View
          aria-hidden
          style={styles.stage}
          onLayout={(event: LayoutChangeEvent) => setBox(event.nativeEvent.layout)}
        >
          {box.height > 0 &&
            actors.map((actor) => (
              <Hopper
                key={actor.key}
                member={actor.member}
                from={actor.from}
                leaves={actor.leaves}
                cheer={cheer && actor.key === now.key}
                height={Math.min(box.height * tall, box.width * 1.5)}
                shift={actor.shift * box.width}
                width={box.width}
                drag={drag}
                onGone={() => gone(actor.key)}
              />
            ))}
        </View>
        {children[1]}
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  wall: { flex: 1, overflow: "hidden" },
  stage: { flex: 1, pointerEvents: "none" },
});
