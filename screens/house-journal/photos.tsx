import { Image } from "expo-image";
import { useEffect, useRef } from "react";
import { useWindowDimensions } from "react-native";
import Animated, {
  interpolate,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import type { House } from "./data";

type Props = { houses: House[]; index: number; onIndex: (index: number) => void };

/**
 * Swipe from house to house. The photos have different heights, so the frame grows and shrinks
 * under your finger and every photo is shown whole.
 */
export function Photos({ houses, index, onIndex }: Props) {
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  const list = useAnimatedRef<Animated.ScrollView>();
  const at = useSharedValue(index);
  /** The photo in view, so a swipe doesn't scroll the pager a second time. */
  const seen = useRef(-1);
  /** Where the arrows are taking the pager. Photos passed on the way there don't count. */
  const target = useRef(-1);
  const placed = useRef(0);
  const stops = houses.map((_, stop) => stop);
  const heights = houses.map((house) => width / house.ratio);

  const onScroll = useAnimatedScrollHandler((event) => {
    at.set(event.contentOffset.x / width);
  });
  const frame = useAnimatedStyle(() => ({ height: interpolate(at.get(), stops, heights) }));

  const arrive = (now: number) => {
    if (target.current !== -1) {
      if (now === target.current) target.current = -1;
      return;
    }
    seen.current = now;
    onIndex(now);
  };
  useAnimatedReaction(
    () => Math.round(at.get()),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(arrive, now);
    },
  );

  const show = (animated: boolean) => {
    list.current?.scrollTo({ x: index * width, y: 0, animated });
    seen.current = index;
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new house moves the pager
  useEffect(() => {
    if (seen.current !== -1 && seen.current !== index) {
      target.current = index;
      show(!still);
    }
  }, [index]);

  return (
    <Animated.View style={[{ overflow: "hidden" }, frame]}>
      <Animated.ScrollView
        ref={list}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onLayout={() => {
          // The frame changes height all the time; only a new width has to put the photo back in place.
          if (placed.current !== width) show(false);
          placed.current = width;
        }}
        onScroll={onScroll}
        onScrollBeginDrag={() => {
          target.current = -1;
        }}
      >
        {houses.map((house, stop) => (
          <Image
            key={house.id}
            alt={stop === index ? `Photo of ${house.name}` : ""}
            source={house.photo}
            style={{ width, height: heights[stop] }}
          />
        ))}
      </Animated.ScrollView>
    </Animated.View>
  );
}
