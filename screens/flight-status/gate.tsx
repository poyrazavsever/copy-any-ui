import { BellRing } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock, GROUPS, MY_GROUP, NEXT, NOW, PACES, type Pace } from "./data";
import { Bar, Button, Pick } from "./parts";
import { colors, fonts, tight } from "./theme";
import { Times } from "./times";

type Props = {
  pace: Pace;
  onPace: (pace: Pace) => void;
  reminded: boolean;
  onRemind: () => void;
  onBack: () => void;
};

export function Gate({ pace, onPace, reminded, onRemind, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const walk = PACES.find((one) => one.id === pace)?.minutes ?? 0;
  const there = NOW.lands + NOW.out + walk;
  const mine = GROUPS.find((one) => one.number === MY_GROUP)?.at ?? NEXT.boards;
  const big = Math.min(width * 0.36, height * 0.19, 150);

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 4, paddingBottom: 12 }}
      >
        <Bar title={`${NEXT.flight} to ${NEXT.city}`} onBack={onBack} />
        <View style={styles.body}>
          <Text
            role="heading"
            aria-label={`Gate ${NEXT.gate}`}
            maxFontSizeMultiplier={1}
            style={[styles.gate, { fontSize: big, lineHeight: big * 1.1 }]}
          >
            {NEXT.gate}
          </Text>
          <Text aria-live="polite" maxFontSizeMultiplier={1.25} style={styles.say}>
            You land {NOW.lands - NOW.planned} minutes late and still make it: at the gate by{" "}
            {clock(there)}, {NEXT.boards - there} minutes before boarding.
          </Text>
          <Times walk={walk} />
          <Pick
            label="How you walk"
            choices={PACES}
            picked={pace}
            ground={colors.skyFar}
            onPick={onPace}
          />
        </View>
        <View style={styles.groups}>
          {GROUPS.map((group) => {
            const own = group.number === MY_GROUP;
            return (
              <View key={group.number} style={[styles.group, own && styles.own]}>
                <Text maxFontSizeMultiplier={1.15} style={styles.number}>
                  {group.number}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.15}
                  style={[styles.who, own && { fontFamily: fonts.strong }]}
                >
                  {group.who}
                </Text>
                <Text maxFontSizeMultiplier={1.15} style={styles.at}>
                  {clock(group.at)}
                </Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        {reminded ? (
          <View aria-live="polite" style={styles.set}>
            <BellRing size={22} strokeWidth={2.2} color={colors.navy} />
            <Text maxFontSizeMultiplier={1.2} style={styles.setWord}>
              We call you at {clock(mine)}
            </Text>
          </View>
        ) : (
          <Button word="Call me for my group" onPress={onRemind} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cloud },
  body: { paddingHorizontal: 24 },
  gate: {
    ...tight,
    marginLeft: -6,
    fontFamily: fonts.strong,
    letterSpacing: -7,
    color: colors.navy,
  },
  say: { ...tight, fontFamily: fonts.medium, fontSize: 18, lineHeight: 27, color: colors.navy },
  groups: { flexGrow: 1, justifyContent: "center", marginTop: 14, paddingHorizontal: 12 },
  group: {
    minHeight: 46,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 23,
  },
  own: { backgroundColor: colors.coral },
  number: { ...tight, width: 16, fontFamily: fonts.strong, fontSize: 17, color: colors.navy },
  who: {
    ...tight,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.navy,
  },
  at: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 15,
    fontVariant: ["tabular-nums"],
    color: colors.navy,
  },
  foot: { paddingTop: 8, paddingHorizontal: 20 },
  set: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: colors.skyFar,
    borderRadius: 31,
  },
  setWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.navy },
});
