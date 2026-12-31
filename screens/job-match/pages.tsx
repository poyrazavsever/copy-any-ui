import { type ReactNode, useEffect, useState } from "react";
import { BackHandler, StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

/** 0 changes a tab, which fades. null is the page the app opened on: it just stands there. */
type Way = -1 | 0 | 1 | null;

/** Which page is open and how you got there. Android's back button walks the same way back. */
export function usePages<Name extends string>(first: Name, start: Name) {
  const [trail, setTrail] = useState<Name[]>(!start || start === first ? [first] : [first, start]);
  const [way, setWay] = useState<Way>(null);
  const deep = trail.length > 1;

  /** Opens a page; one you came from is gone back to instead. */
  const go = (page: Name) => {
    const seen = trail.indexOf(page);
    setWay(seen < 0 ? 1 : -1);
    setTrail(seen < 0 ? [...trail, page] : trail.slice(0, seen + 1));
  };

  /** Tabs lie side by side, so opening one starts a new trail. */
  const tab = (page: Name) => {
    setWay(0);
    setTrail(page === first ? [first] : [first, page]);
  };

  const back = () => {
    setWay(-1);
    setTrail((now) => (now.length > 1 ? now.slice(0, -1) : now));
  };

  useEffect(() => {
    if (!deep) return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      setWay(-1);
      setTrail((now) => now.slice(0, -1));
      return true;
    });
    return () => listener.remove();
  }, [deep]);

  return { page: trail[trail.length - 1] ?? first, way, go, tab, back };
}

/** A page slides in a little from the side it lives on. Give it the page name as `key`. */
export function PageTurn({ way, children }: { way: Way; children: ReactNode }) {
  const still = useReducedMotion();
  const at = useSharedValue(way === null || still ? 1 : 0);

  useEffect(() => {
    at.set(still ? 1 : withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) }));
  }, [still, at]);

  const move = useAnimatedStyle(() => ({
    opacity: at.get(),
    transform: [{ translateX: (1 - at.get()) * (way ?? 0) * 44 }],
  }));
  return <Animated.View style={[styles.fill, move]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
