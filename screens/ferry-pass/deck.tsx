import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Booking, clock, costOf, euros, FERRY, find, nextAfter, SEA, waitFor } from "./data";
import { BigButton, Footer, TopBar } from "./parts";
import { Quay } from "./quay";
import { colors, figures, fonts, tight } from "./theme";

export type Plan = "move" | "money";
type Props = {
  ticket: Booking;
  plan: Plan;
  onPlan: (plan: Plan) => void;
  onTicket: () => void;
  onBack: () => void;
};

export function Deck({ ticket, plan, onPlan, onTicket, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { way, lane, by } = waitFor(ticket);
  const size = Math.min(width * 0.118, height * 0.062, 52);
  const next = nextAfter(ticket);
  const plans: { id: Plan; word: string }[] = [
    { id: "move", word: next ? `Move me to the ${clock(next.leaves)}` : "Move me to tomorrow" },
    { id: "money", word: `Give me ${euros(costOf(ticket))} back` },
  ];

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: 12 }}
        showsVerticalScrollIndicator={false}
      >
        <TopBar
          title={`${FERRY.name}, ${clock(find(ticket.crossing).leaves)}`}
          color={colors.ink}
          onBack={onBack}
        />
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.04 }]}
        >
          {lane === 0 ? "Walk on" : `Be in lane ${lane}`}
          {"\n"}by {clock(by)}
        </Text>
        <Quay
          width={width}
          height={Math.max(220, Math.min(height * 0.31, 280))}
          lane={lane}
          way={way}
        />

        <View style={styles.facts}>
          <Fact figure={SEA.wind} word={SEA.from} />
          <Fact figure={SEA.waves} word={SEA.feel} />
        </View>

        <View style={styles.plan}>
          <Text role="heading" aria-level={2} style={styles.question}>
            If it is cancelled
          </Text>
          <View role="radiogroup" aria-label="If it is cancelled">
            {plans.map(({ id, word }) => (
              <Pressable
                key={id}
                role="radio"
                aria-checked={id === plan}
                onPress={() => onPlan(id)}
                style={({ pressed }) => [styles.choice, pressed && { opacity: 0.6 }]}
              >
                <View style={[styles.ring, id === plan && styles.ringOn]} />
                <Text style={styles.word}>{word}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
      <Footer ground={colors.white}>
        <BigButton word="Show my ticket" onPress={onTicket} />
      </Footer>
    </View>
  );
}

function Fact({ figure, word }: { figure: string; word: string }) {
  return (
    <View style={styles.fact}>
      <Text maxFontSizeMultiplier={1.3} style={styles.figure}>
        {figure}
      </Text>
      <Text style={styles.small}>{word}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  title: {
    ...tight,
    ...figures,
    paddingHorizontal: 24,
    paddingTop: 4,
    paddingBottom: 20,
    fontFamily: fonts.display,
    letterSpacing: -1.2,
    color: colors.ink,
  },
  facts: { flexDirection: "row", gap: 16, paddingHorizontal: 24, paddingTop: 20 },
  fact: { flex: 1 },
  figure: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  small: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  plan: { paddingHorizontal: 24, paddingTop: 22 },
  question: { ...tight, fontFamily: fonts.strong, fontSize: 20, lineHeight: 26, color: colors.ink },
  choice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 48,
    paddingVertical: 6,
  },
  ring: { width: 24, height: 24, borderWidth: 2, borderColor: colors.paint, borderRadius: 12 },
  ringOn: { borderWidth: 8, borderColor: colors.sea },
  word: {
    ...tight,
    ...figures,
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink,
  },
});
