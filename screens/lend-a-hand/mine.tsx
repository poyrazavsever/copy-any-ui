import { Check } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CAME_BACK, inLine, KEPT, type Need } from "./data";
import { Back } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Pane } from "./things";

type Props = {
  /** What you promised, in the order it is due. */
  needs: Need[];
  done: number[];
  onDone: (house: number) => void;
  onBack: () => void;
};

/** Two plain lists. Nothing is counted against anything: it is not a score. */
export function Mine({ needs, done, onDone, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.103, height * 0.05, 46);
  const title = [styles.title, { fontSize: size, lineHeight: size * 1.1 }];

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 16 }}
    >
      <View style={[styles.promised, { paddingTop: insets.top + 8 }]}>
        {/* Pulled down past the top, the page stays blue. */}
        <View style={styles.above} />
        <Back color={colors.ink} onPress={onBack} />
        <Text role="heading" maxFontSizeMultiplier={1.15} style={title}>
          You promised
        </Text>
        {needs.map((need) => {
          const checked = done.includes(need.house);
          const when = checked ? "Done today" : `By ${inLine(need.until)}, about ${need.long}`;
          return (
            <Pressable
              key={need.house}
              role="checkbox"
              aria-checked={checked}
              aria-label={`${need.deed}, ${when}`}
              onPress={() => onDone(need.house)}
              style={({ pressed }) => [styles.promise, pressed && { opacity: 0.7 }]}
            >
              <Pane kind={need.kind} width={60} color={checked ? colors.white : colors.sun} />
              <View style={styles.words}>
                <Text style={styles.deed}>{need.deed}</Text>
                <Text style={styles.when}>{when}</Text>
              </View>
              <View style={[styles.box, checked && styles.boxOn]}>
                {checked && <Check size={22} strokeWidth={3} color={colors.white} />}
              </View>
            </Pressable>
          );
        })}
        {KEPT.map((one) => (
          <View key={one.day} style={styles.kept}>
            <Text style={styles.keptText}>{one.text}</Text>
            <Text style={styles.when}>{one.day}</Text>
          </View>
        ))}
      </View>

      <View style={styles.back}>
        <Text role="heading" maxFontSizeMultiplier={1.15} style={title}>
          It came back
        </Text>
        {CAME_BACK.map((one, index) => (
          <View key={one.day} style={[styles.past, index > 0 && styles.divided]}>
            <Text style={styles.deed}>{one.text}</Text>
            <Text style={[styles.when, { color: colors.muted }]}>{one.day}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  promised: { paddingHorizontal: 22, paddingBottom: 22, backgroundColor: colors.sky },
  above: {
    position: "absolute",
    left: 0,
    right: 0,
    top: -600,
    height: 600,
    backgroundColor: colors.sky,
  },
  title: {
    ...tight,
    marginTop: 6,
    marginBottom: 8,
    fontFamily: fonts.head,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  promise: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingVertical: 10,
  },
  words: { flex: 1, gap: 3 },
  deed: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.ink },
  when: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.inkOnSky },
  box: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 20,
    backgroundColor: colors.white,
  },
  boxOn: { borderColor: colors.brick, backgroundColor: colors.brick },
  kept: { gap: 3, paddingVertical: 10 },
  keptText: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.ink },
  back: { paddingHorizontal: 22, paddingTop: 22 },
  past: { gap: 3, paddingVertical: 14 },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
});
