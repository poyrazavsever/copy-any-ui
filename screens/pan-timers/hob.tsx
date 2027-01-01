import { Minus, Pause, Play, Plus, X } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { isDone, nextUp, SPOTS, type Spot } from "./data";
import { Ring } from "./ring";
import { colors, fonts, tight } from "./theme";
import type { HobState } from "./use-hob";

type Props = { hob: HobState; picked: Spot; onPick: (id: Spot) => void };

/** The hob from above. Four rings, four clocks, and one line for what comes next. */
export function Hob({ hob, picked, onPick }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const glass = Math.min(width - 24, (height - insets.top - insets.bottom) * 0.56);
  const size = Math.min(44, width * 0.115, height * 0.06);
  const words = { fontSize: size, lineHeight: size * 1.15 };
  const [what, when] = nextUp(hob.rings);
  const ring = hob.rings.find((one) => one.id === picked);
  const empty = !ring || ring.minutes === 0;
  const over = !ring || isDone(ring);
  const minutes = Math.ceil((ring?.left ?? 0) / 60);

  return (
    <ScrollView contentContainerStyle={[styles.page, { paddingTop: insets.top + 12 }]}>
      <View style={styles.next}>
        <Text role="heading" maxFontSizeMultiplier={1.1} style={[styles.what, words]}>
          {what}
        </Text>
        <Text maxFontSizeMultiplier={1.1} style={[styles.what, words, styles.when]}>
          {when}
        </Text>
      </View>
      <View style={[styles.glass, { width: glass, height: glass * 1.02 }]}>
        {SPOTS.map(({ id, x, y, size }) => {
          const one = hob.rings.find((it) => it.id === id);
          if (!one) return null;
          return (
            <View
              key={id}
              style={{
                position: "absolute",
                left: (x - size / 2) * glass,
                top: (y - size / 2) * glass,
              }}
            >
              <Ring
                ring={one}
                size={size * glass}
                picked={id === picked}
                onPick={() => onPick(id)}
                onTurn={(next) => hob.turn(id, next)}
              />
            </View>
          );
        })}
      </View>
      <View style={[styles.keys, { width: glass }]}>
        <Key
          label="One minute less"
          off={empty || over}
          onPress={() => hob.turn(picked, minutes - 1)}
        >
          <Minus size={24} strokeWidth={2.6} color={colors.white} />
        </Key>
        <Key label="One minute more" onPress={() => hob.turn(picked, minutes + 1)}>
          <Plus size={24} strokeWidth={2.6} color={colors.white} />
        </Key>
        <Key
          label={ring?.running ? "Pause this ring" : "Go on"}
          off={empty || over}
          onPress={() => hob.pause(picked)}
        >
          {ring?.running || empty || over ? (
            <Pause size={22} fill={colors.white} color={colors.white} />
          ) : (
            <Play size={22} fill={colors.white} color={colors.white} />
          )}
        </Key>
        <Key label="Clear this ring" off={empty} onPress={() => hob.clear(picked)}>
          <X size={24} strokeWidth={2.6} color={colors.white} />
        </Key>
      </View>
    </ScrollView>
  );
}

type KeyProps = { label: string; off?: boolean; onPress: () => void; children: ReactNode };

function Key({ label, off = false, onPress, children }: KeyProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.key, pressed && { opacity: 0.7 }, off && { opacity: 0.35 }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, alignItems: "center", paddingBottom: 12 },
  next: { alignSelf: "stretch", flexGrow: 1, paddingHorizontal: 20, paddingBottom: 14 },
  what: {
    ...tight,
    letterSpacing: -1,
    fontFamily: fonts.big,

    color: colors.white,
  },
  when: { fontFamily: fonts.body, fontVariant: ["tabular-nums"], color: colors.onTomato },
  glass: { borderRadius: 26, backgroundColor: colors.night },
  keys: { flexDirection: "row", gap: 8, marginTop: 12 },
  key: {
    flex: 1,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: colors.night,
  },
});
