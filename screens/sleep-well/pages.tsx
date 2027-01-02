import { type ReactNode, useEffect, useState } from "react";
import { BackHandler, StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

/** Tabs side by side. Android's back button returns to the first one before it leaves. */
export function useTabs<Name extends string>(names: [Name, ...Name[]], start: Name) {
  const [page, setPage] = useState<Name>(names.includes(start) ? start : names[0]);
  const [way, setWay] = useState(0);
  const first = names[0];

  const go = (next: Name) => {
    if (next === page) return;
    setWay(names.indexOf(next) > names.indexOf(page) ? 1 : -1);
    setPage(next);
  };

  useEffect(() => {
    if (page === first) return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      setWay(-1);
      setPage(first);
      return true;
    });
    return () => listener.remove();
  }, [page, first]);

  return { page, way, go };
}

/** A page slides in a little from the side it lives on. Give it the page name as `key`. */
export function PageTurn({ way, children }: { way: number; children: ReactNode }) {
  const still = useReducedMotion();
  const at = useSharedValue(way === 0 || still ? 1 : 0);

  useEffect(() => {
    at.set(still ? 1 : withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) }));
  }, [still, at]);

  const move = useAnimatedStyle(() => ({
    opacity: at.get(),
    transform: [{ translateX: (1 - at.get()) * way * 40 }],
  }));
  return <Animated.View style={[styles.fill, move]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
