import { type ReactNode, useEffect, useState } from "react";
import { BackHandler, StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

/** Which page is open and the ones behind it. Android's back button walks the same way back. */
export function usePages<Name extends string>(order: [Name, ...Name[]], start: Name) {
  const first = order[0];
  // Opened on another page, the first one still lies behind it.
  const [trail, setTrail] = useState<Name[]>(
    start !== first && order.includes(start) ? [first, start] : [first],
  );
  const [way, setWay] = useState(0);
  const page = trail[trail.length - 1] ?? first;

  const walk = (next: Name[]) => {
    const to = next[next.length - 1] ?? first;
    // Pages sit side by side in the order of the tabs.
    setWay(Math.sign(order.indexOf(to) - order.indexOf(page)));
    setTrail(next);
  };
  const go = (to: Name) =>
    walk(to === first ? [first] : [...trail.filter((one) => one !== to), to]);
  const back = () => walk(trail.length > 1 ? trail.slice(0, -1) : trail);

  useEffect(() => {
    if (trail.length < 2) return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      back();
      return true;
    });
    return () => listener.remove();
  });

  return { page, way, go, back };
}

/** A page slides in a little from the side it lives on. Give it the page name as `key`. */
export function PageTurn({ way, children }: { way: number; children: ReactNode }) {
  const still = useReducedMotion();
  const at = useSharedValue(way === 0 || still ? 1 : 0);

  useEffect(() => {
    at.set(still ? 1 : withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) }));
  }, [still, at]);

  const move = useAnimatedStyle(() => ({
    opacity: at.get(),
    transform: [{ translateX: (1 - at.get()) * way * 40 }],
  }));
  return <Animated.View style={[styles.fill, move]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
