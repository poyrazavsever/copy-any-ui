import { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  Easing,
  interpolateColor,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CAP_SHAPE, Cap } from "./cap";
import { Cloths, Dyes, Word } from "./choices";
import { type CapDesign, look } from "./data";
import { colors, fonts, tight } from "./theme";

const TABS = ["Colour", "Cloth", "Word"] as const;

type Props = {
  design: CapDesign;
  onChange: (part: Partial<CapDesign>) => void;
  onFinish: () => void;
};

/** The cap on its block of colour above, one choice at a time below. */
export function Make({ design, onChange, onFinish }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [tab, setTab] = useState<(typeof TABS)[number]>("Colour");
  const { cloth, dye, total } = look(design);
  const { before, climb } = useDye(dye);
  const [room, setRoom] = useState(height * 0.3);

  const ground = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(climb.get(), [0, 0.7], [before.ground, dye.ground]),
  }));
  const size = Math.min(width * 0.082, 36);

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.page}>
      <Animated.View style={[styles.block, { paddingTop: insets.top + 14 }, ground]}>
        <View style={styles.head}>
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.15}
            style={[styles.title, { fontSize: size, lineHeight: size * 1.12, color: dye.onGround }]}
          >
            {`${dye.name}\n${cloth.name.toLowerCase()}`}
          </Text>
          <Text
            maxFontSizeMultiplier={1.15}
            style={[styles.title, { fontSize: size, lineHeight: size * 1.12, color: dye.onGround }]}
          >
            {`$${total}`}
          </Text>
        </View>
        <View style={styles.room} onLayout={(event) => setRoom(event.nativeEvent.layout.height)}>
          <Cap
            cloth={cloth}
            dye={dye}
            before={before}
            climb={climb}
            word={design.word}
            width={Math.min(width * 0.93, (room - 16) / CAP_SHAPE)}
          />
        </View>
      </Animated.View>

      <View role="tablist" style={styles.tabs}>
        {TABS.map((name) => (
          <Pressable
            key={name}
            role="tab"
            aria-selected={name === tab}
            onPress={() => setTab(name)}
            style={styles.tab}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={[styles.tabText, name === tab && { color: colors.ink }]}
            >
              {name}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.panel}>
        {tab === "Colour" && <Dyes dye={dye} onDye={(id) => onChange({ dye: id })} />}
        {tab === "Cloth" && (
          <Cloths cloth={cloth.id} dye={dye} onCloth={(id) => onChange({ cloth: id })} />
        )}
        {tab === "Word" && <Word word={design.word} onWord={(word) => onChange({ word })} />}
      </View>

      <Pressable
        role="button"
        onPress={onFinish}
        style={({ pressed }) => [
          styles.finish,
          { paddingBottom: Math.max(insets.bottom - 16, 0) },
          pressed && { backgroundColor: "#343A47" },
        ]}
      >
        <Text maxFontSizeMultiplier={1.3} style={styles.finishText}>
          See it finished
        </Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

/** Remembers the last colour, so the new one has something to climb over. */
function useDye(dye: ReturnType<typeof look>["dye"]) {
  const still = useReducedMotion();
  const climb = useSharedValue(1);
  const [pair, setPair] = useState({ before: dye, now: dye });
  const first = useRef(true);
  if (pair.now !== dye) setPair({ before: pair.now, now: dye });

  // biome-ignore lint/correctness/useExhaustiveDependencies: runs for every new colour
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    climb.set(still ? 1 : 0);
    if (!still) climb.set(withTiming(1, { duration: 620, easing: Easing.inOut(Easing.cubic) }));
  }, [dye, still, climb]);

  return { before: pair.before, climb };
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  block: { flex: 1.5 },
  head: { flexDirection: "row", justifyContent: "space-between", paddingHorizontal: 20 },
  title: { ...tight, fontFamily: fonts.heavy, letterSpacing: -0.8 },
  room: { flex: 1, alignItems: "center", justifyContent: "center" },
  tabs: { flexDirection: "row", gap: 6, paddingHorizontal: 10, paddingVertical: 4 },
  tab: { minHeight: 50, minWidth: 64, paddingHorizontal: 10, justifyContent: "center" },
  tabText: { ...tight, fontFamily: fonts.bold, fontSize: 19, color: colors.muted },
  panel: { flex: 1, minHeight: 130 },
  finish: { backgroundColor: colors.ink },
  finishText: {
    ...tight,
    paddingVertical: 21,
    textAlign: "center",
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 24,
    color: colors.white,
  },
});
