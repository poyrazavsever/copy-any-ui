import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Booked } from "./booked";
import { DAYS, HOURS, type Pet, REASONS, TAKEN, VET, type Visit } from "./data";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  pet: Pet;
  /** What is marked when the page opens. */
  first: Visit;
  onBook: (visit: Visit) => void;
  onBack: () => void;
  onDone: () => void;
};

export function VisitPage({ pet, first, onBook, onBack, onDone }: Props) {
  const insets = useSafeAreaInsets();
  const [pick, setPick] = useState(first);
  const [booked, setBooked] = useState(false);
  const taken = TAKEN[pick.day] ?? [];

  const chooseDay = (day: string) => {
    // Keeps your hour when it is free on that day too, else takes the first free one.
    const free = HOURS.filter((hour) => !TAKEN[day]?.includes(hour));
    setPick({ ...pick, day, hour: free.includes(pick.hour) ? pick.hour : (free[0] ?? pick.hour) });
  };
  if (booked) return <Booked pet={pet} visit={pick} onDone={onDone} />;

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 6, paddingBottom: 20 }}>
        <View style={styles.side}>
          <Back onPress={onBack} />
          <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.title}>
            {`A visit for ${pet.name}`}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.vet}>
            {`${VET.name}, ${VET.place}`}
          </Text>
        </View>

        <View role="radiogroup" aria-label="Reason" style={[styles.group, styles.wrap]}>
          {REASONS.map((reason) => (
            <Choice
              key={reason}
              label={reason}
              on={reason === pick.reason}
              onPress={() => setPick({ ...pick, reason })}
            />
          ))}
        </View>

        <Text maxFontSizeMultiplier={1.2} style={styles.month}>
          May
        </Text>
        <View role="radiogroup" aria-label="Day" style={[styles.group, styles.days]}>
          {DAYS.map((one) => {
            const on = one.id === pick.day;
            return (
              <Pressable
                key={one.id}
                role="radio"
                aria-checked={on}
                aria-label={one.id}
                onPress={() => chooseDay(one.id)}
                style={[styles.day, on && { backgroundColor: colors.cocoa }]}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.number, on && { color: colors.cream }]}
                >
                  {one.day}
                </Text>
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.short, on && { color: colors.cream }]}
                >
                  {one.short}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View role="radiogroup" aria-label="Hour" style={[styles.group, styles.wrap]}>
          {HOURS.map((hour) => (
            <Choice
              key={hour}
              label={hour}
              third
              off={taken.includes(hour)}
              on={hour === pick.hour}
              onPress={() => setPick({ ...pick, hour })}
            />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button
          word={`Book ${pick.day.split(" ")[0]} at ${pick.hour}`}
          onPress={() => {
            onBook(pick);
            setBooked(true);
          }}
        />
      </View>
    </View>
  );
}

type ChoiceProps = {
  label: string;
  on: boolean;
  off?: boolean;
  /** Three beside each other. */
  third?: boolean;
  onPress: () => void;
};

function Choice({ label, on, off = false, third = false, onPress }: ChoiceProps) {
  return (
    <Pressable
      role="radio"
      aria-checked={on}
      aria-disabled={off}
      aria-label={off ? `${label}, taken` : label}
      disabled={off}
      onPress={onPress}
      style={[
        styles.choice,
        third && styles.third,
        on && { backgroundColor: colors.cocoa },
        off && { backgroundColor: "transparent" },
      ]}
    >
      <Text
        maxFontSizeMultiplier={1.2}
        style={[styles.choiceWord, on && { color: colors.cream }, off && styles.gone]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.lilac },
  side: { paddingHorizontal: 24 },
  title: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.bold,
    fontSize: 36,
    lineHeight: 42,
    letterSpacing: -0.8,
    color: colors.cocoa,
  },
  vet: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 24,
    color: colors.onLilacMuted,
  },
  group: { flexDirection: "row", gap: 8, marginTop: 22, paddingHorizontal: 16 },
  wrap: { flexWrap: "wrap" },
  choice: {
    minHeight: 52,
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: colors.cream,
    borderRadius: 26,
  },
  third: { flexBasis: "30%", paddingHorizontal: 4 },
  choiceWord: { ...tight, fontFamily: fonts.medium, fontSize: 17, color: colors.cocoa },
  gone: { color: colors.onLilacMuted, textDecorationLine: "line-through" },
  month: {
    ...tight,
    marginTop: 28,
    marginBottom: -10,
    paddingHorizontal: 24,
    fontFamily: fonts.bold,
    fontSize: 24,
    color: colors.cocoa,
  },
  days: { gap: 6 },
  day: {
    flex: 1,
    minHeight: 92,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cream,
    borderRadius: 26,
  },
  number: { ...tight, fontFamily: fonts.bold, fontSize: 27, lineHeight: 32, color: colors.cocoa },
  short: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  foot: { flexDirection: "row", paddingTop: 12, paddingHorizontal: 16 },
});
