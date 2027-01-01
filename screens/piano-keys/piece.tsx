import { ArrowLeft, Check, Repeat } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { keyOf, PIECES, type Place, pieceOf } from "./data";
import { Button, Roll } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  place: Place;
  sits: string[];
  repeat: boolean;
  onPlace: (place: Place) => void;
  onRepeat: () => void;
  onPlay: () => void;
  onWeeks: () => void;
  onBack: () => void;
};

/** One tune in short parts. You see the shape of each before you play it. */
export function PiecePage(props: Props) {
  const { place, sits, repeat, onPlace, onRepeat, onPlay, onWeeks, onBack } = props;
  const insets = useSafeAreaInsets();
  const piece = pieceOf(place);

  return (
    <View style={[styles.page, { paddingTop: insets.top }]}>
      <View style={styles.bar}>
        <Pressable role="button" aria-label="Back" onPress={onBack} style={styles.back}>
          <ArrowLeft size={26} strokeWidth={2.2} color={colors.ivory} />
        </Pressable>
        <Pressable role="button" onPress={onWeeks} style={styles.link}>
          <Text maxFontSizeMultiplier={1.15} style={styles.linkWord}>
            My weeks
          </Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <View role="radiogroup" aria-label="Piece" style={styles.pieces}>
          {PIECES.map((one) => {
            const on = one.id === piece.id;
            return (
              <Pressable
                key={one.id}
                role="radio"
                aria-checked={on}
                onPress={() => onPlace({ piece: one.id, part: on ? place.part : 0 })}
                style={styles.piece}
              >
                <Text
                  maxFontSizeMultiplier={1}
                  style={[styles.name, on && { color: colors.ivory }]}
                >
                  {one.name}
                </Text>
                {on && (
                  <Text maxFontSizeMultiplier={1.15} style={styles.about}>
                    {one.about}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
        <View role="radiogroup" aria-label="Part">
          {piece.parts.map((part, index) => {
            const on = index === place.part;
            const done = sits.includes(keyOf({ piece: piece.id, part: index }));
            return (
              <Pressable
                key={part.name}
                role="radio"
                aria-checked={on}
                aria-label={`Part ${index + 1}, ${part.name}${done ? ", sits" : ""}`}
                onPress={() => onPlace({ piece: piece.id, part: index })}
                style={[styles.part, on && { backgroundColor: colors.dusk }]}
              >
                <View style={styles.row}>
                  <Text maxFontSizeMultiplier={1.15} style={styles.partName}>
                    {`${index + 1}  ${part.name}`}
                  </Text>
                  {done && <Check size={21} strokeWidth={2.6} color={colors.ivory} />}
                </View>
                <Roll part={part} high={on ? 58 : 30} dim={!on} />
              </Pressable>
            );
          })}
          <Text maxFontSizeMultiplier={1.2} style={styles.silent}>
            No sound yet: the keys light up, but stay silent.
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Pressable
          role="switch"
          aria-checked={repeat}
          aria-label="Repeat this part"
          onPress={onRepeat}
          style={[styles.repeat, repeat && { backgroundColor: colors.ivory }]}
        >
          <Repeat size={24} strokeWidth={2.2} color={repeat ? colors.ink : colors.ivory} />
        </Pressable>
        <Button word={`${repeat ? "Repeat" : "Play"} part ${place.part + 1}`} onPress={onPlay} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  bar: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
  },
  back: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  link: { minHeight: 48, justifyContent: "center", paddingHorizontal: 12 },
  linkWord: { ...tight, fontFamily: fonts.strong, fontSize: 21, color: colors.ivory },
  body: { flexGrow: 1, justifyContent: "space-between", gap: 18, paddingBottom: 8 },
  pieces: { paddingHorizontal: 20 },
  piece: { minHeight: 48, justifyContent: "center" },
  name: {
    ...tight,
    fontFamily: fonts.big,
    fontSize: 42,
    lineHeight: 47,
    letterSpacing: -0.4,
    // The other two stay readable, a step back.
    color: "#7C88AB",
  },
  about: {
    ...tight,
    paddingBottom: 8,
    fontFamily: fonts.body,
    fontSize: 19,
    lineHeight: 24,
    color: colors.muted,
  },
  part: { gap: 8, paddingHorizontal: 20, paddingVertical: 11 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  partName: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.strong,
    fontSize: 21,
    lineHeight: 26,
    color: colors.ivory,
  },
  silent: {
    ...tight,
    paddingHorizontal: 20,
    paddingTop: 10,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 23,
    color: colors.muted,
  },
  foot: { flexDirection: "row", gap: 10, paddingHorizontal: 16, paddingTop: 10 },
  repeat: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: colors.dusk,
  },
});
