import { Geist_500Medium } from "@expo-google-fonts/geist/500Medium";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { Geist_800ExtraBold } from "@expo-google-fonts/geist/800ExtraBold";
import { useFonts } from "expo-font";
import { Delete } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOutDown,
  LinearTransition,
  useReducedMotion,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Amount } from "./amount";
import { euros, press, toCents } from "./money";
import { People, type Person } from "./people";
import { SendBar } from "./send-bar";
import { colors, fonts, tight } from "./theme";

/** Who can get money, what the account holds, and the amount the screen opens with. */
const SAMPLE: { people: Person[]; balanceCents: number; typed: string } = {
  people: [
    { id: "noor", name: "Noor", initials: "NH" },
    { id: "tobias", name: "Tobias", initials: "TB" },
    { id: "wen", name: "Wen", initials: "WL" },
  ],
  balanceCents: 31240,
  typed: "48",
};

const KEYS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  [".", "0", "back"],
];
const EDGE = 24;

export default function SendMoney() {
  const [ready] = useFonts({ Geist_500Medium, Geist_600SemiBold, Geist_800ExtraBold });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const slide = still ? undefined : LinearTransition.springify().stiffness(170).damping(23);
  const [typed, setTyped] = useState(SAMPLE.typed);
  const [chosen, setChosen] = useState("noor");
  const [sent, setSent] = useState(false);
  // Counts the keys that could do nothing, so the amount can shake its head each time.
  const [refused, setRefused] = useState(0);

  const person = SAMPLE.people.find((one) => one.id === chosen) ?? SAMPLE.people[0];
  const cents = toCents(typed);
  const over = cents - SAMPLE.balanceCents;
  const size = Math.min(width * 0.64, height * 0.29, 260);
  const keyHeight = Math.min(76, Math.max(45, height * 0.083));

  if (!ready) return <View style={styles.screen} />;

  const tap = (key: string) => {
    const next = press(typed, key);
    if (next === null) setRefused((count) => count + 1);
    else setTyped(next);
  };

  let account = `${euros(SAMPLE.balanceCents)} in your account`;
  if (sent) account = `${euros(SAMPLE.balanceCents - cents)} left in your account`;
  else if (over > 0) account = `${euros(over)} more than you have`;

  return (
    <View style={styles.screen}>
      <ScrollView
        alwaysBounceVertical={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 10 }]}
      >
        <People people={SAMPLE.people} chosen={chosen} locked={sent} onChoose={setChosen} />

        <View style={styles.stage} />
        <Animated.View layout={slide} style={sent && styles.sent}>
          <View role="img" aria-label={`Amount ${euros(cents, true)}`} style={{ height: size }}>
            <Amount
              typed={typed}
              size={size}
              width={width - EDGE * 2}
              faint={cents === 0}
              refused={refused}
            />
          </View>
          <Text
            aria-live="polite"
            maxFontSizeMultiplier={1.4}
            style={[styles.account, over > 0 && styles.over]}
          >
            {account}
          </Text>
        </Animated.View>

        {/* Once sent there is nothing to type: the pad leaves and the amount comes down to the bar. */}
        {!sent && (
          <Animated.View
            entering={still ? undefined : FadeIn.duration(220)}
            exiting={still ? undefined : FadeOutDown.duration(160)}
            style={styles.pad}
          >
            {KEYS.map((row) => (
              <View key={row.join("")} style={styles.keys}>
                {row.map((key) => (
                  <Pressable
                    key={key}
                    role="button"
                    aria-label={key === "back" ? "Delete" : key === "." ? "Point" : key}
                    onPress={() => tap(key)}
                    onLongPress={key === "back" ? () => setTyped("") : undefined}
                    style={({ pressed }) => [
                      styles.key,
                      { height: keyHeight },
                      pressed && { backgroundColor: colors.pressed },
                    ]}
                  >
                    {key === "back" ? (
                      <Delete size={30} strokeWidth={2.2} color={colors.ink} />
                    ) : (
                      <Text maxFontSizeMultiplier={1.2} style={styles.digit}>
                        {key}
                      </Text>
                    )}
                  </Pressable>
                ))}
              </View>
            ))}
          </Animated.View>
        )}
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 2 }]}>
        <SendBar
          label={cents === 0 ? "Type an amount" : `Send ${euros(cents, true)}`}
          sentLabel={`On its way to ${person?.name}`}
          sent={sent}
          disabled={cents === 0 || over > 0}
          onSend={() => setSent(true)}
          onUndo={() => setSent(false)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, overflow: "hidden", backgroundColor: colors.background },
  content: { flexGrow: 1, paddingHorizontal: EDGE },
  stage: { flexGrow: 1 },
  sent: { marginBottom: 20 },
  account: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.2,
    color: colors.soft,
  },
  over: { fontFamily: fonts.bold, color: colors.warning },
  pad: { marginTop: 10, marginHorizontal: -8, marginBottom: 8 },
  keys: { flexDirection: "row" },
  key: { flex: 1, alignItems: "center", justifyContent: "center", borderRadius: 20 },
  digit: { ...tight, fontFamily: fonts.bold, fontSize: 32, color: colors.ink },
  foot: { paddingHorizontal: EDGE - 8, paddingTop: 4 },
});
