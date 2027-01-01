import { Minus, Plus } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { arrival, capital, euros, type Plan as PlanData, type PotId, pace, ROUND_UP } from "./data";
import { Back, Button } from "./parts";
import { Switch } from "./switch";
import { colors, fonts, tight } from "./theme";

const STEP = 5;
const MOST = 95;

type Props = { plan: PlanData; onPlan: (plan: PlanData) => void; onBack: () => void };

export function Plan({ plan, onPlan, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { pots, friends, roundUp } = plan;
  const big = Math.min(width * 0.2, height * 0.115, 88);
  const nameOf = (id: PotId) => pots.find((pot) => pot.id === id)?.name ?? "";

  const change = (id: PotId, by: number) =>
    onPlan({
      ...plan,
      pots: pots.map((pot) => (pot.id === id ? { ...pot, weekly: pot.weekly + by } : pot)),
    });

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 10 }}>
        <View style={styles.top}>
          <Back onPress={onBack} />
          <Text
            role="heading"
            aria-live="polite"
            maxFontSizeMultiplier={1.05}
            style={[styles.total, { fontSize: big, lineHeight: big * 1.12 }]}
          >
            {euros(pots.reduce((sum, pot) => sum + pot.weekly, 0))}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.under}>
            from you, every Friday
          </Text>
        </View>

        <View style={styles.rows}>
          {pots.map((pot) => (
            <Row
              key={pot.id}
              name={pot.name}
              note={capital(arrival(pot.goal - pot.saved, pace(plan, pot.id)))}
              mark={<View style={[styles.mark, { backgroundColor: pot.color }]} />}
            >
              <Step
                label={`Less for ${pot.name}`}
                off={pot.weekly === 0}
                onPress={() => change(pot.id, -STEP)}
              />
              <Text maxFontSizeMultiplier={1.1} style={styles.sum}>
                {euros(pot.weekly)}
              </Text>
              <Step
                plus
                label={`More for ${pot.name}`}
                off={pot.weekly >= MOST}
                onPress={() => change(pot.id, STEP)}
              />
            </Row>
          ))}
        </View>

        <View style={styles.rows}>
          <Row name="Round up" note={`About ${euros(ROUND_UP.weekly)} to ${nameOf(ROUND_UP.pot)}`}>
            <Switch
              label="Round up what you pay"
              on={roundUp}
              onPress={() => onPlan({ ...plan, roundUp: !roundUp })}
            />
          </Row>
          {friends.map((friend) => (
            <Row
              key={friend.name}
              name={`${friend.name} saves too`}
              note={`${euros(friend.weekly)} to ${nameOf(friend.pot)}`}
            >
              <Switch
                label={`${friend.name} saves with you`}
                on={friend.joined}
                onPress={() =>
                  onPlan({
                    ...plan,
                    friends: friends.map((one) =>
                      one === friend ? { ...one, joined: !one.joined } : one,
                    ),
                  })
                }
              />
            </Row>
          ))}
        </View>
      </ScrollView>
      <Button word="Keep this plan" onPress={onBack} />
    </View>
  );
}

type RowProps = { name: string; note: string; mark?: ReactNode; children: ReactNode };

function Row({ name, note, mark, children }: RowProps) {
  return (
    <View style={styles.row}>
      {mark}
      <View style={styles.words}>
        <Text maxFontSizeMultiplier={1.2} style={styles.name}>
          {name}
        </Text>
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.note}>
          {note}
        </Text>
      </View>
      {children}
    </View>
  );
}

type StepProps = { label: string; plus?: boolean; off: boolean; onPress: () => void };

function Step({ label, plus, off, onPress }: StepProps) {
  const Icon = plus ? Plus : Minus;
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.step, (pressed || off) && { opacity: 0.45 }]}
    >
      <Icon size={20} strokeWidth={2.8} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.page },
  top: { paddingHorizontal: 24 },
  total: { ...tight, fontFamily: fonts.round, color: colors.brick },
  under: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.ink },
  rows: { paddingHorizontal: 24, paddingTop: 20 },
  row: { minHeight: 64, flexDirection: "row", alignItems: "center" },
  mark: { width: 14, height: 14, marginRight: 10, borderRadius: 7 },
  words: { flex: 1, paddingRight: 4 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24, color: colors.ink },
  note: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  step: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.sand,
    borderRadius: 22,
  },
  sum: {
    ...tight,
    width: 46,
    fontFamily: fonts.round,
    fontSize: 20,
    textAlign: "center",
    color: colors.ink,
  },
});
