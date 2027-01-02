import { useEffect, useRef } from "react";
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CLUBS } from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

const WIDE = 86;

type Props = {
  club: number;
  strokes: number;
  wet: boolean;
  busy: boolean;
  onClub: (index: number) => void;
  onHit: () => void;
  onUndo?: () => void;
};

/** Your bag along the bottom. The club follows the aim, and the aim follows the club. */
export function Clubs({ club, strokes, wet, busy, onClub, onHit, onUndo }: Props) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const list = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    list.current?.scrollTo({ x: Math.max(0, (club - 1) * WIDE), animated: !still });
  }, [club, still]);

  const title = strokes === 0 ? "Tee shot" : `Shot ${strokes + 1}`;
  return (
    <View style={[styles.panel, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <Head title={wet ? `In the water, now shot ${strokes + 1}` : title} onUndo={onUndo} />
      <ScrollView
        ref={list}
        horizontal
        role="radiogroup"
        aria-label="Club"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >
        {CLUBS.map((one, index) => {
          const on = index === club;
          return (
            <Pressable
              key={one.name}
              role="radio"
              aria-checked={on}
              aria-label={`${one.name}, ${one.metres} metres`}
              onPress={() => !busy && onClub(index)}
              style={({ pressed }) => [
                styles.club,
                on && { backgroundColor: colors.ink },
                pressed && !on && { backgroundColor: colors.line },
              ]}
            >
              <Text
                maxFontSizeMultiplier={1.15}
                style={[styles.name, on && { color: colors.white }]}
              >
                {one.name}
              </Text>
              <Text
                maxFontSizeMultiplier={1.15}
                style={[styles.far, on && { color: colors.onDeepMuted }]}
              >
                {one.metres} m
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={styles.action}>
        <Button word="Hit it there" off={busy} onPress={onHit} />
      </View>
    </View>
  );
}

/** What comes next, and a way to take the last shot back. */
export function Head({ title, onUndo }: { title: string; onUndo?: () => void }) {
  return (
    <View style={styles.head}>
      <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.title}>
        {title}
      </Text>
      {onUndo && (
        <Pressable
          role="button"
          aria-label="Undo the last shot"
          onPress={onUndo}
          style={({ pressed }) => [styles.undo, pressed && { opacity: 0.6 }]}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.undoWord}>
            Undo
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { paddingTop: 4, backgroundColor: colors.paper },
  head: { flexDirection: "row", alignItems: "center", minHeight: 44, paddingHorizontal: 20 },
  title: {
    ...tight,
    flex: 1,
    fontFamily: fonts.narrow,
    fontSize: 23,
    lineHeight: 28,
    color: colors.ink,
  },
  undo: { minWidth: 44, minHeight: 44, alignItems: "flex-end", justifyContent: "center" },
  undoWord: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 15,
    color: colors.ink,
    textDecorationLine: "underline",
  },
  list: { paddingHorizontal: 12 },
  club: { width: WIDE, justifyContent: "center", padding: 8, minHeight: 56, borderRadius: 6 },
  name: { ...tight, fontFamily: fonts.narrow, fontSize: 21, lineHeight: 25, color: colors.ink },
  far: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18, color: colors.muted },
  action: { paddingHorizontal: 20, paddingTop: 12 },
});
