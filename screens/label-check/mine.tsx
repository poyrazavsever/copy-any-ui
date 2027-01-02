import { Check } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ALLERGENS, type AllergenId } from "./allergens";
import { colors, fonts, tight } from "./theme";

type Props = {
  mine: AllergenId[];
  /** How many packets on the shelf are not for you with this choice. */
  out: number;
  packets: number;
  onToggle: (id: AllergenId) => void;
};

/** The fourteen as one printed table. A filled field is one you avoid. */
export function MinePage({ mine, out, packets, onToggle }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.092, 40);

  // Seven rows share what a tall phone has left; a short one scrolls.
  const row = Math.min(96, Math.max(78, (height - insets.top - insets.bottom - 190) / 7));

  return (
    <ScrollView
      contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 14 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text
        role="heading"
        maxFontSizeMultiplier={1.2}
        style={[styles.title, { fontSize: size, lineHeight: size * 1.14 }]}
      >
        What do you avoid?
      </Text>
      <Text aria-live="polite" style={styles.sum}>
        {mine.length === 0
          ? "Nothing chosen, so nothing is checked."
          : `${mine.length} of ${ALLERGENS.length} chosen. ${out} of ${packets} packets ${out === 1 ? "is" : "are"} out.`}
      </Text>

      <View style={styles.table}>
        {ALLERGENS.map((one) => {
          const on = mine.includes(one.id);
          return (
            <Pressable
              key={one.id}
              role="switch"
              aria-checked={on}
              aria-label={`${one.name}. ${one.like}`}
              onPress={() => onToggle(one.id)}
              style={({ pressed }) => [
                styles.field,
                { minHeight: row },
                on && styles.on,
                pressed && { opacity: 0.75 },
              ]}
            >
              <View style={styles.words}>
                <Text maxFontSizeMultiplier={1.4} style={[styles.name, on && styles.light]}>
                  {one.name}
                </Text>
                <Text maxFontSizeMultiplier={1.4} style={[styles.like, on && styles.light]}>
                  {one.like}
                </Text>
              </View>
              {on && (
                <View style={styles.check}>
                  <Check size={20} strokeWidth={3.6} color={colors.paper} />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 20 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -1.5, color: colors.ink },
  sum: {
    ...tight,
    marginTop: 6,
    marginBottom: 18,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.muted,
  },
  // Each field draws its right and lower line, the table the other two.
  table: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: colors.plum,
  },
  field: {
    width: "50%",
    justifyContent: "center",
    paddingVertical: 8,
    paddingLeft: 12,
    paddingRight: 10,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.plum,
  },
  on: { backgroundColor: colors.currant },
  words: { gap: 2 },
  check: { position: "absolute", right: 9, bottom: 11 },
  name: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 16,
    lineHeight: 20,
    letterSpacing: -0.3,
    color: colors.ink,
  },
  // Room for the tick is always kept, so nothing moves when it comes.
  like: {
    ...tight,
    paddingRight: 22,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
    color: colors.muted,
  },
  light: { color: colors.paper },
});
