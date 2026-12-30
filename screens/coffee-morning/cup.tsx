import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { SIZES } from "./data";
import { colors, fonts, tight } from "./theme";

const RATIO = 764 / 993;
/** Room beside the cup for the names of the sizes. */
const NAMES = 96;
/** The page's margin; the large cup may use it. */
const EDGE = 20;

/** The cup stands on the counter and grows with the size. Each size is written where its rim ends. */
export function CupSizes({ size, onSize }: { size: string; onSize: (id: string) => void }) {
  const still = useReducedMotion();
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const free = room.width - NAMES + EDGE;
  const tall = Math.min(room.height, free / RATIO);
  const step = Math.max(56, tall * 0.14);
  const at = SIZES.findIndex((one) => one.id === size);
  const target = tall > 0 ? 1 - (at * step) / tall : 1;
  const scale = useSharedValue(0);

  useEffect(() => {
    if (tall <= 0) return;
    const jump = still || scale.get() === 0;
    scale.set(jump ? target : withSpring(target, { stiffness: 170, damping: 13, mass: 0.9 }));
  }, [target, tall, still, scale]);
  const grow = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <View
      role="radiogroup"
      aria-label="Size"
      onLayout={({ nativeEvent }) => setRoom(nativeEvent.layout)}
      style={styles.room}
    >
      {tall > 0 && (
        <>
          <Animated.View
            style={[
              styles.cup,
              { left: (free - tall * RATIO) / 2 - EDGE, width: tall * RATIO, height: tall },
              grow,
            ]}
          >
            <Image
              source={require("./pictures/cup.webp")}
              alt=""
              contentFit="contain"
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
          {SIZES.map((one, index) => {
            const on = one.id === size;
            return (
              <Pressable
                key={one.id}
                role="radio"
                aria-checked={on}
                aria-label={`${one.name}, ${one.note}`}
                onPress={() => onSize(one.id)}
                style={[styles.size, { bottom: tall - index * step - 46 }]}
              >
                <View style={[styles.mark, on && styles.markOn]} />
                <Text maxFontSizeMultiplier={1.1} style={[styles.name, on && styles.nameOn]}>
                  {one.name}
                </Text>
                <Text maxFontSizeMultiplier={1.1} style={styles.note}>
                  {one.note}
                </Text>
              </Pressable>
            );
          })}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  room: { flex: 1, minHeight: 210 },
  cup: { position: "absolute", bottom: 0, transformOrigin: "50% 100%" },
  size: { position: "absolute", right: 0, width: NAMES - 8, height: 54, paddingTop: 6 },
  mark: { height: 2, marginBottom: 5, backgroundColor: "#8FAFC6" },
  markOn: { height: 4, marginTop: -2, backgroundColor: colors.coffee },
  name: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 21, color: colors.muted },
  nameOn: { fontFamily: fonts.display, color: colors.coffee },
  note: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18, color: colors.muted },
});
