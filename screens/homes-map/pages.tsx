import { type ReactNode, useEffect } from "react";
import { BackHandler, Platform, StyleSheet } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

/** Where a page comes in from: the right, the left, or not at all (the first one). */
export type From = 1 | -1 | 0;

type Props = { shown: boolean; from: From; keep?: boolean; children: ReactNode };

/** One page of the app. A kept page stays alive while hidden, so it remembers where it was scrolled. */
export function PageView({ shown, from, keep = false, children }: Props) {
  const still = useReducedMotion();
  const jump = still || from === 0;
  const here = useSharedValue(jump ? 1 : 0);

  useEffect(() => {
    if (!shown) here.set(0);
    else here.set(jump ? 1 : withTiming(1, { duration: 280, easing: Easing.out(Easing.cubic) }));
  }, [shown, jump, here]);

  const style = useAnimatedStyle(() => ({
    opacity: here.get(),
    transform: [{ translateX: (1 - here.get()) * 36 * from }],
  }));

  if (!shown && !keep) return null;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, style, !shown && styles.hidden]}>
      {children}
    </Animated.View>
  );
}

/** Android's back button goes back through our pages first, then leaves it to the app. */
export function useAndroidBack(back: () => void, active: boolean) {
  useEffect(() => {
    if (Platform.OS !== "android" || !active) return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      back();
      return true;
    });
    return () => listener.remove();
  }, [back, active]);
}

const styles = StyleSheet.create({ hidden: { display: "none" } });
