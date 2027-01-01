import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { Coats } from "./coats";
import { LIGHTS, type Paint } from "./data";
import { Button } from "./parts";
import { Picture } from "./picture";
import { Strip } from "./strip";
import { colors, fonts, tight, wordsOn } from "./theme";

const SPRING = { stiffness: 140, damping: 22 };

type Props = {
  wall: Paint;
  cushion: string;
  light: number;
  onWall: (id: string) => void;
  onLight: (light: number) => void;
  onPair: () => void;
  onTins: () => void;
};

/** The wall fills the page. Drag across the room and the day goes by. */
export function Room({ wall, cushion, light, onWall, onLight, onPair, onTins }: Props) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const [room, setRoom] = useState(0);
  const [head, setHead] = useState(0);
  const now = useSharedValue(light);
  const from = useSharedValue(light);

  useEffect(() => {
    now.set(still ? light : withSpring(light, SPRING));
  }, [light, still, now]);

  const pan = usePanGesture({
    activeOffsetX: [-6, 6],
    onActivate: () => {
      "worklet";
      from.set(now.get());
    },
    onUpdate: (event) => {
      "worklet";
      const next = from.get() + event.translationX / (width * 0.42);
      now.set(Math.min(2, Math.max(0, next)));
    },
    onDeactivate: () => {
      "worklet";
      const near = Math.round(now.get());
      now.set(still ? near : withSpring(near, SPRING));
      scheduleOnRN(onLight, near);
    },
  });
  const marker = useAnimatedStyle(() => ({
    transform: [{ translateX: (now.get() * (width - 40)) / 3 }],
  }));

  const words = wordsOn(wall.hex, LIGHTS[light]?.veil);
  const size = Math.min(width * 0.158, height * 0.082, 66);

  return (
    <View style={styles.page}>
      <GestureDetector gesture={pan} touchAction="pan-y">
        <View style={styles.room} onLayout={(event) => setRoom(event.nativeEvent.layout.height)}>
          <Coats hex={wall.hex} />
          {room > 0 && head > 0 && (
            <Picture width={width} height={room} words={head} light={now} cushion={cushion} />
          )}
          <View
            onLayout={(event) => setHead(event.nativeEvent.layout.height)}
            style={{ paddingTop: insets.top + 12, paddingHorizontal: 20 }}
          >
            <Text
              role="heading"
              maxFontSizeMultiplier={1.1}
              style={[styles.name, { fontSize: size, lineHeight: size * 1.1, color: words }]}
            >
              {wall.name}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={[styles.line, { color: words }]}>
              {wall.line}
            </Text>
          </View>
        </View>
      </GestureDetector>

      <View role="radiogroup" aria-label="Light in the room" style={styles.lights}>
        {LIGHTS.map((one, index) => (
          <Pressable
            key={one.name}
            role="radio"
            aria-checked={index === light}
            aria-label={one.name}
            onPress={() => onLight(index)}
            style={styles.light}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.lightWord, index === light && { color: colors.ink }]}
            >
              {one.name}
            </Text>
          </Pressable>
        ))}
        <Animated.View style={[styles.marker, { width: (width - 40) / 3 }, marker]} />
      </View>
      <Strip id={wall.id} onPick={onWall} />
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Button quiet word="Pair it" onPress={onPair} />
        <Button word="Count the tins" onPress={onTins} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.floor },
  room: { flex: 1, overflow: "hidden" },
  name: { ...tight, fontFamily: fonts.medium, letterSpacing: -1.6 },
  line: { ...tight, marginTop: 2, fontFamily: fonts.body, fontSize: 19, lineHeight: 26 },
  lights: { flexDirection: "row", marginHorizontal: 20, marginTop: 8 },
  light: { flex: 1, height: 50, alignItems: "center", justifyContent: "center" },
  lightWord: { ...tight, fontFamily: fonts.medium, fontSize: 18, color: colors.muted },
  marker: { position: "absolute", left: 0, bottom: 2, height: 3, backgroundColor: colors.ink },
  foot: { flexDirection: "row", gap: 10, paddingTop: 14, paddingHorizontal: 20 },
});
