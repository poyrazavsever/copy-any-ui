import { Minus, Plus } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Code } from "./code-strip";
import {
  type Booking,
  clock,
  costOf,
  DAY,
  euros,
  FARES,
  FERRY,
  find,
  type Kind,
  other,
  same,
} from "./data";
import { BigButton, Footer, TopBar } from "./parts";
import { colors, figures, fonts, tight } from "./theme";

type Props = {
  booking: Booking;
  ticket?: Booking;
  carsMost: number;
  onCount: (kind: Kind, count: number) => void;
  onPay: () => void;
  onDeck: () => void;
  onBack: () => void;
};

export function TicketPage({ booking, ticket, carsMost, onCount, onPay, onDeck, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const crossing = find(booking.crossing);
  const leaves = clock(crossing.leaves);
  const size = Math.min(width * 0.24, height * 0.115, 104);
  const valid = same(booking, ticket);
  const total = costOf(booking);
  const more = total - (ticket ? costOf(ticket) : 0);

  let word = `Pay ${euros(total)}`;
  if (valid) word = "Find your lane";
  else if (ticket && more > 0) word = `Pay ${euros(more)} more`;
  else if (ticket && more < 0) word = `Get ${euros(-more)} back`;
  else if (ticket) word = booking.crossing === ticket.crossing ? "Save" : `Move to the ${leaves}`;

  return (
    <View style={styles.page}>
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingTop: insets.top + 4 }]}
        showsVerticalScrollIndicator={false}
      >
        <TopBar title={DAY} color={colors.white} onBack={onBack} />
        <View style={styles.head}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.05}
            style={[styles.time, { fontSize: size, lineHeight: size }]}
          >
            {leaves}
          </Text>
          <Text style={styles.route}>
            {crossing.from} to {other(crossing.from)}, arrives{" "}
            {clock(crossing.leaves + FERRY.takes)}
          </Text>
        </View>
        <Code booking={booking} valid={valid} />
        <View style={styles.counts}>
          {FARES.map((fare) => {
            const most = fare.id === "cars" ? carsMost : fare.most;
            const full = fare.id === "cars" && carsMost === 0;
            const count = booking[fare.id];
            return (
              <View key={fare.id} style={styles.row}>
                <View style={styles.words}>
                  <Text style={styles.name}>{fare.name}</Text>
                  <Text style={styles.price}>
                    {full ? `Full on the ${leaves}` : `${euros(fare.price)} each`}
                  </Text>
                </View>
                <Step
                  icon={Minus}
                  label={`Fewer ${fare.id}`}
                  off={count <= fare.least}
                  onPress={() => onCount(fare.id, count - 1)}
                />
                <Text
                  aria-live="polite"
                  aria-label={`${count} ${fare.id}`}
                  maxFontSizeMultiplier={1.3}
                  style={styles.count}
                >
                  {count}
                </Text>
                <Step
                  icon={Plus}
                  label={`More ${fare.id}`}
                  off={count >= most}
                  onPress={() => onCount(fare.id, count + 1)}
                />
              </View>
            );
          })}
        </View>
      </ScrollView>
      <Footer ground={colors.sea}>
        <View>
          <Text maxFontSizeMultiplier={1.2} style={styles.total}>
            {euros(total)}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.price}>
            {valid ? "Paid" : "Total"}
          </Text>
        </View>
        <BigButton light word={word} onPress={valid ? onDeck : onPay} />
      </Footer>
    </View>
  );
}

type StepProps = { icon: typeof Plus; label: string; off: boolean; onPress: () => void };

function Step({ icon: Icon, label, off, onPress }: StepProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.step, off && { opacity: 0.4 }, pressed && { opacity: 0.6 }]}
    >
      <Icon size={22} strokeWidth={2.8} color={colors.white} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.sea },
  scroll: { flexGrow: 1, paddingBottom: 8 },
  head: { paddingHorizontal: 24, paddingTop: 4, paddingBottom: 20 },
  time: { ...tight, ...figures, fontFamily: fonts.display, letterSpacing: -3, color: colors.white },
  route: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 24, color: colors.onSea },
  counts: {
    flexGrow: 1,
    justifyContent: "space-evenly",
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
  row: { flexDirection: "row", alignItems: "center", minHeight: 66 },
  words: { flex: 1 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 20, lineHeight: 26, color: colors.white },
  price: {
    ...tight,
    ...figures,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 20,
    color: colors.onSea,
  },
  count: {
    ...tight,
    ...figures,
    minWidth: 48,
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 32,
    textAlign: "center",
    color: colors.white,
  },
  step: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.white,
    borderRadius: 24,
  },
  total: {
    ...tight,
    ...figures,
    minWidth: 96,
    fontFamily: fonts.display,
    fontSize: 27,
    lineHeight: 32,
    letterSpacing: -0.8,
    color: colors.white,
  },
});
