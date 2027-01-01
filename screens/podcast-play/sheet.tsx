import { Check, X } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeIn, SlideInDown, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

export type Choice = { name: string; note?: string; on: boolean; onPress: () => void };

/** A list of choices from the foot of the player: chapters, speed or sleep. */
export function Sheet(props: { title: string; choices: Choice[]; onClose: () => void }) {
  const { title, choices, onClose } = props;
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  return (
    <View aria-modal style={StyleSheet.absoluteFill}>
      <Animated.View entering={still ? undefined : FadeIn.duration(160)} style={styles.shade}>
        <Pressable role="button" aria-label="Close" onPress={onClose} style={styles.fill} />
      </Animated.View>
      <Animated.View
        entering={still ? undefined : SlideInDown.duration(260)}
        style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]}
      >
        <View style={styles.head}>
          <Text role="heading" style={styles.title}>
            {title}
          </Text>
          <IconButton icon={X} label={`Close ${title.toLowerCase()}`} onPress={onClose} />
        </View>
        <ScrollView style={styles.list}>
          {choices.map((choice) => (
            <Pressable
              key={choice.name}
              role="radio"
              aria-checked={choice.on}
              onPress={choice.onPress}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
            >
              <Text style={[styles.name, choice.on && { color: colors.yellow }]}>
                {choice.name}
              </Text>
              {choice.note && <Text style={styles.note}>{choice.note}</Text>}
              {choice.on && <Check size={22} strokeWidth={2.6} color={colors.yellow} />}
            </Pressable>
          ))}
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  shade: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(4, 9, 7, 0.72)" },
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: "80%",
    paddingTop: 12,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: colors.raised,
  },
  head: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 24,
    paddingRight: 12,
  },
  title: { ...tight, fontFamily: fonts.heavy, fontSize: 24, lineHeight: 30, color: colors.paper },
  list: { flexGrow: 0 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 58,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  name: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    color: colors.paper,
  },
  note: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 16,
    fontVariant: ["tabular-nums"],
    color: colors.mist,
  },
});
