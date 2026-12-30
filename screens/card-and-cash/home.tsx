import {
  ArrowUpRight,
  BookOpen,
  Coffee,
  type LucideIcon,
  ShoppingBasket,
  TrainFront,
  Wallet,
} from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CARD, type Entry, type Kind, money } from "./data";
import { LyingLeaf } from "./parts";
import { colors, fonts, tight } from "./theme";

const ICONS: Record<Kind, LucideIcon> = {
  food: ShoppingBasket,
  coffee: Coffee,
  train: TrainFront,
  pay: Wallet,
  book: BookOpen,
  sent: ArrowUpRight,
};

type Props = {
  balance: number;
  entries: Entry[];
  frozen: boolean;
  onOpen: (page: "card" | "send") => void;
};

export function Home({ balance, entries, frozen, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.158, height * 0.09, 68);

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}
    >
      {/* Keeps the ground green when the list is pulled down. */}
      <View style={styles.above} />
      <View style={[styles.top, { paddingTop: insets.top + (height < 640 ? 14 : 28) }]}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.balance, { fontSize: size, lineHeight: size * 1.1 }]}
        >
          {money(balance)}
        </Text>
        <Text style={styles.account}>in your everyday account</Text>
        <Pressable
          role="button"
          onPress={() => onOpen("send")}
          style={({ pressed }) => [styles.send, pressed && { opacity: 0.8 }]}
        >
          <Text maxFontSizeMultiplier={1.4} style={styles.sendWord}>
            Send money
          </Text>
        </Pressable>

        {/* The card looks out of the green ground like out of a pocket. */}
        <Pressable
          role="button"
          aria-label={`Card ending ${CARD.ends}${frozen ? ", frozen" : ""}. Open card`}
          onPress={() => onOpen("card")}
          style={({ pressed }) => [
            styles.card,
            { height: Math.min(148, height * 0.17) },
            frozen && { backgroundColor: colors.frost },
            pressed && { transform: [{ translateY: -4 }] },
          ]}
        >
          <LyingLeaf color={colors.forest} vein={frozen ? colors.frost : colors.butter} />
          <Text maxFontSizeMultiplier={1.2} style={styles.cardWord}>
            {frozen ? "Frozen" : `Card ${CARD.ends}`}
          </Text>
        </Pressable>
      </View>

      <View style={styles.list}>
        <Text role="heading" style={styles.heading}>
          This week
        </Text>
        {entries.map((entry, index) => (
          <Row key={entry.id} entry={entry} divided={index > 0} />
        ))}
      </View>
    </ScrollView>
  );
}

function Row({ entry, divided }: { entry: Entry; divided: boolean }) {
  const Icon = ICONS[entry.kind];
  const sent = entry.kind === "sent";
  return (
    <View style={[styles.row, divided && styles.divided]}>
      <View style={[styles.icon, sent && { backgroundColor: colors.butter }]}>
        <Icon size={21} strokeWidth={1.8} color={colors.forest} />
      </View>
      <View style={styles.words}>
        <Text style={styles.name}>{entry.name}</Text>
        <Text style={styles.when}>{entry.when}</Text>
      </View>
      <Text
        maxFontSizeMultiplier={1.4}
        style={[styles.sum, entry.cents > 0 && { color: colors.plus }]}
      >
        {entry.cents > 0 ? "+" : "−"}
        {money(entry.cents)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  above: {
    position: "absolute",
    top: -600,
    left: 0,
    right: 0,
    height: 600,
    backgroundColor: colors.forest,
  },
  top: { paddingHorizontal: 24, backgroundColor: colors.forest, overflow: "hidden" },
  balance: {
    ...tight,
    fontFamily: fonts.medium,
    fontVariant: ["tabular-nums"],
    letterSpacing: -2.4,
    color: colors.onForest,
  },
  account: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.onForestMuted,
  },
  send: {
    minHeight: 56,
    marginTop: 24,
    marginBottom: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.onForest,
    borderRadius: 14,
  },
  sendWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.forest },
  card: {
    overflow: "hidden",
    backgroundColor: colors.butter,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
  },
  cardWord: {
    ...tight,
    margin: 18,
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.forest,
  },
  list: { paddingHorizontal: 24, paddingTop: 26 },
  heading: { ...tight, marginBottom: 6, fontFamily: fonts.bold, fontSize: 22, color: colors.ink },
  row: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 72, paddingVertical: 12 },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
  icon: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.tint,
    borderRadius: 12,
  },
  words: { flex: 1, gap: 2 },
  name: { ...tight, fontFamily: fonts.medium, fontSize: 17, lineHeight: 22, color: colors.ink },
  when: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.muted },
  sum: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 17,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
});
