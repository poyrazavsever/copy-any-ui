import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import {
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BILL, even, type Friend, money, rebalance, toCents } from "./data";
import { Back, BigButton } from "./parts";
import { ShareRow } from "./share-row";
import { colors, fonts, tight } from "./theme";

type Props = {
  friends: Friend[];
  /** One amount per person, yours first. */
  cents: number[];
  onCents: (cents: number[]) => void;
  onNext: () => void;
  onBack: () => void;
};

export function Shares({ friends, cents, onCents, onNext, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const count = friends.length + 1;
  // The end of every bar. With five people that is half the bill, so a drag stays precise.
  const most = Math.min(1, 2.5 / count);
  const parts = useSharedValue(cents.map((one) => one / BILL.cents));
  // A jump runs from one division of the bill to another; `run` goes from 0 to 1 on the way.
  const run = useSharedValue(1);
  const from = useSharedValue<number[]>([]);
  const goal = useSharedValue<number[]>([]);
  const [touched, setTouched] = useState(false);

  const show = (now: number[]) => {
    onCents(toCents(now));
    setTouched(true);
  };

  useAnimatedReaction(
    () => run.get(),
    (now, before) => {
      if (before === null || now === before || goal.get().length === 0) return;
      parts.set(goal.get().map((to, i) => (from.get()[i] ?? 0) * (1 - now) + to * now));
    },
  );
  // The amounts are right at once, the bars follow.
  const move = (to: number[]) => {
    show(to);
    if (still) return parts.set(to);
    from.set(parts.get());
    goal.set(to);
    run.set(0);
    run.set(withSpring(1, { stiffness: 160, damping: 28 }));
  };
  const people: (Friend | undefined)[] = [undefined, ...friends];
  const theirs = cents.slice(1).reduce((sum, one) => sum + one, 0);

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: insets.top + 6,
          paddingHorizontal: 24,
          paddingBottom: 12,
        }}
      >
        <View style={styles.bar}>
          <Back onBack={onBack} />
          {touched && (
            <Pressable
              role="button"
              onPress={() => {
                move(even(count));
                setTouched(false);
              }}
              style={({ pressed }) => [styles.again, pressed && { opacity: 0.5 }]}
            >
              <Text maxFontSizeMultiplier={1.3} style={styles.againWord}>
                Make it even
              </Text>
            </Pressable>
          )}
        </View>
        <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.title}>
          Who pays what
        </Text>
        <Text style={styles.note}>Drag a face, the others adjust.</Text>

        <View style={styles.rows}>
          {people.map((friend, index) => (
            <ShareRow
              key={friend?.id ?? "you"}
              friend={friend}
              index={index}
              parts={parts}
              run={run}
              most={most}
              width={width - 48}
              thumb={height < 640 ? 48 : 56}
              cents={cents[index] ?? 0}
              onDrag={show}
              onStep={(to) => move(rebalance(parts.get(), index, to, most))}
            />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <BigButton word={`Ask for ${money(theirs)}`} off={theirs === 0} onPress={onNext} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  bar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  again: { minHeight: 44, justifyContent: "center", paddingHorizontal: 4 },
  againWord: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 17,
    textDecorationLine: "underline",
    color: colors.brown,
  },
  title: {
    ...tight,
    marginTop: 6,
    fontFamily: fonts.display,
    fontSize: 38,
    lineHeight: 44,
    letterSpacing: -1.2,
    color: colors.brown,
  },
  note: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  rows: { flex: 1, justifyContent: "space-evenly", gap: 10, paddingTop: 14 },
  foot: { paddingTop: 10, paddingHorizontal: 24, backgroundColor: colors.cream },
});
