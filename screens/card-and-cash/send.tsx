import { Delete } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { money, PEOPLE } from "./data";
import { TopBar } from "./parts";
import { colors, fonts, tight } from "./theme";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "back"];

type Props = {
  balance: number;
  onSend: (to: string, cents: number) => void;
  onBack: () => void;
};

/** What the typed text becomes after one more key. Two decimals at most, no leading zeros. */
function press(typed: string, key: string) {
  if (key === "back") return typed.slice(0, -1);
  if (key === ".") return typed.includes(".") ? typed : `${typed || "0"}.`;
  if (/\.\d\d$/.test(typed) || typed.replace(/\..*/, "").length >= 5) return typed;
  return typed === "0" ? key : typed + key;
}

export function Send({ balance, onSend, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [to, setTo] = useState("greta");
  const [typed, setTyped] = useState("36.50");
  const cents = Math.round(Number(typed || 0) * 100);
  const enough = cents <= balance;
  const ok = cents > 0 && enough;
  const size = Math.min(width * 0.2, height * 0.11, 88);
  const key = Math.max(44, Math.min(68, height * 0.075));

  return (
    <ScrollView
      style={styles.page}
      bounces={false}
      contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 6 }}
    >
      <View style={styles.top}>
        <TopBar title="Send money" onBack={onBack} />
        <View role="radiogroup" aria-label="Who gets it" style={styles.people}>
          {PEOPLE.map((person) => {
            const on = person.id === to;
            return (
              <Pressable
                key={person.id}
                role="radio"
                aria-checked={on}
                aria-label={person.name}
                onPress={() => setTo(person.id)}
                style={styles.person}
              >
                <View style={[styles.letters, on && styles.chosen]}>
                  <Text maxFontSizeMultiplier={1.1} style={styles.initials}>
                    {person.letters}
                  </Text>
                </View>
                <Text maxFontSizeMultiplier={1.2} style={[styles.name, on && styles.nameOn]}>
                  {person.name}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.amount}>
          <Text
            aria-live="polite"
            numberOfLines={1}
            adjustsFontSizeToFit
            maxFontSizeMultiplier={1.1}
            style={[
              styles.sum,
              // Long sums get smaller letters, so they always stay on one line.
              {
                fontSize: size * Math.min(1, 6.4 / Math.max(typed.length, 1)),
                lineHeight: size * 1.3,
              },
            ]}
          >
            €{typed || "0"}
          </Text>
          <Text aria-live="polite" style={styles.left}>
            {enough ? `${money(balance - cents)} left after this` : `You have ${money(balance)}`}
          </Text>
        </View>
      </View>

      <View style={[styles.pad, { paddingBottom: Math.max(insets.bottom, 12) + 6 }]}>
        <View style={styles.keys}>
          {KEYS.map((name) => (
            <Pressable
              key={name}
              role="button"
              aria-label={name === "back" ? "Delete" : name === "." ? "Point" : name}
              onPress={() => setTyped(press(typed, name))}
              style={({ pressed }) => [
                styles.key,
                { height: key },
                pressed && { backgroundColor: colors.forestLight },
              ]}
            >
              {name === "back" ? (
                <Delete size={26} strokeWidth={1.7} color={colors.onForest} />
              ) : (
                <Text maxFontSizeMultiplier={1.2} style={styles.digit}>
                  {name}
                </Text>
              )}
            </Pressable>
          ))}
        </View>
        <Pressable
          role="button"
          aria-disabled={!ok}
          disabled={!ok}
          onPress={() => onSend(to, cents)}
          style={({ pressed }) => [styles.send, !ok && styles.off, pressed && { opacity: 0.8 }]}
        >
          <Text
            maxFontSizeMultiplier={1.3}
            style={[styles.sendWord, !ok && { color: colors.onForest }]}
          >
            {ok
              ? `Send to ${PEOPLE.find((person) => person.id === to)?.name}`
              : enough
                ? "Type an amount"
                : "Not enough money"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  top: { flex: 1, paddingHorizontal: 24 },
  people: { flexDirection: "row", justifyContent: "space-between", marginTop: 12 },
  person: { minWidth: 60, alignItems: "center", gap: 8 },
  letters: {
    width: 60,
    height: 60,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.tint,
    borderRadius: 18,
  },
  chosen: { backgroundColor: colors.butter },
  initials: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.forest },
  name: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  nameOn: { fontFamily: fonts.bold, color: colors.ink },
  amount: { flex: 1, justifyContent: "center", paddingVertical: 10 },
  sum: {
    ...tight,
    fontFamily: fonts.medium,
    letterSpacing: -3,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  left: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  pad: { paddingHorizontal: 24, paddingTop: 10, backgroundColor: colors.forest },
  keys: { flexDirection: "row", flexWrap: "wrap" },
  key: { width: "33.33%", alignItems: "center", justifyContent: "center", borderRadius: 14 },
  digit: { ...tight, fontFamily: fonts.medium, fontSize: 28, color: colors.onForest },
  send: {
    minHeight: 58,
    marginTop: 8,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.butter,
    borderRadius: 14,
  },
  off: { backgroundColor: colors.forestLight },
  sendWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.forest },
});
