import { type ReactNode, useEffect } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ME, NOW, PAPER, type Person } from "./data";
import { Back, Button, Written } from "./parts";
import { Seal } from "./seal";
import { colors, fonts, tight } from "./theme";

export type Done = { reminded: boolean; copied: boolean };

type Props = {
  people: Person[];
  /** You have just signed: your name is written once more and sealed. */
  fresh: boolean;
  done: Done;
  onDone: (done: Done) => void;
  onBack: () => void;
};

/** The foot of the paper: three lines, and who is still missing. */
export function State({ people, fresh, done, onDone, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(40, width * 0.102);
  const { reminded, copied } = done;
  const waiting = people.find((one) => !one.signature);
  const hand = Math.min(width * 0.46, height * 0.19);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 2, paddingBottom: 20 }}>
        <View style={styles.side}>
          <Back onPress={onBack} />
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.14 }]}
          >
            {waiting ? `Waiting for ${waiting.name.split(" ")[0]}` : "Everybody has signed"}
          </Text>
        </View>
        <View style={styles.paper}>
          {people.map((one) => (
            <View key={one.id} style={styles.person}>
              <View style={[styles.space, { height: hand * 0.5 }]}>
                {one.signature && (
                  <Wipe on={fresh && one.id === ME} width={hand}>
                    <Written signature={one.signature} width={hand} height={hand * 0.5} />
                  </Wipe>
                )}
                {one.signature && <Seal fresh={fresh && one.id === ME} size={52} />}
              </View>
              <View style={styles.line} />
              <View style={styles.row}>
                <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                  {one.name}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.when, !one.signature && { color: colors.red }]}
                >
                  {one.when ?? "Not yet"}
                </Text>
              </View>
              <Text maxFontSizeMultiplier={1.2} style={styles.as}>
                {one.part}
              </Text>
            </View>
          ))}
        </View>
        {waiting && (
          <Text aria-live="polite" maxFontSizeMultiplier={1.25} style={styles.message}>
            {reminded
              ? `Reminder sent, ${NOW}. We tell you as soon as ${waiting.name.split(" ")[0]} has signed.`
              : `“Hello ${waiting.name.split(" ")[0]}, the paper for the ${PAPER.about.split(",")[0]?.toLowerCase()} still needs your name. It takes two minutes. Thank you, Jonas”`}
          </Text>
        )}
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button
          word={copied ? "Copy sent" : "Send me a copy"}
          look="line"
          off={copied}
          onPress={() => onDone({ ...done, copied: true })}
        />
        {waiting && (
          <View style={{ flex: 1 }}>
            <Button
              word={reminded ? "Reminded" : "Remind"}
              off={reminded}
              onPress={() => onDone({ ...done, reminded: true })}
            />
          </View>
        )}
      </View>
    </View>
  );
}

/** Uncovers a signature from left to right, as if it was written again. */
function Wipe({ on, width, children }: { on: boolean; width: number; children: ReactNode }) {
  const still = useReducedMotion();
  const open = useSharedValue(on && !still ? 0 : 1);
  useEffect(() => {
    if (on && !still)
      open.set(withDelay(300, withTiming(1, { duration: 850, easing: Easing.inOut(Easing.quad) })));
  }, [on, still, open]);
  const cover = useAnimatedStyle(() => ({ width: width * open.get() }));
  return (
    <View style={{ width }}>
      <Animated.View style={[styles.wipe, cover]}>
        <View style={{ width }}>{children}</View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.desk },
  side: { paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.paper, letterSpacing: -0.8, color: colors.ink },
  paper: {
    gap: 12,
    marginTop: 20,
    paddingTop: 18,
    paddingBottom: 24,
    paddingHorizontal: 24,
    backgroundColor: colors.paper,
  },
  person: {},
  space: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" },
  wipe: { overflow: "hidden" },
  line: { height: 1.5, backgroundColor: colors.ink },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12, paddingTop: 8 },
  name: {
    ...tight,
    fontFamily: fonts.paperStrong,
    fontSize: 18,
    lineHeight: 24,
    color: colors.ink,
  },
  when: { ...tight, fontFamily: fonts.strong, fontSize: 15, lineHeight: 24, color: colors.ink },
  as: { ...tight, fontFamily: fonts.paper, fontSize: 16, lineHeight: 21, color: colors.muted },
  message: {
    ...tight,
    paddingTop: 18,
    paddingHorizontal: 24,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
  },
  foot: { flexDirection: "row", gap: 10, paddingTop: 10, paddingHorizontal: 20 },
});
