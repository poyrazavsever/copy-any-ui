import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  between,
  DELIVERY,
  DISHES,
  ME,
  money,
  nameOf,
  PEOPLE,
  type Picks,
  type Share,
  split,
  sum,
  TIMES,
} from "./data";
import { Back, Button, FALL, Plate, Table } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  picks: Picks;
  sent: boolean;
  onPickFor: (who: string) => void;
  onSend: () => void;
  onWay: () => void;
  onBack: () => void;
};

/** Who takes what, plate by plate, and what each one pays. */
export function OrderPage({ picks, sent, onPickFor, onSend, onWay, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.128, height * 0.064, 56);
  // The list runs on behind the round edge of the table.
  const fall = width * FALL;
  const shares = split(picks);
  const open = sent ? [] : PEOPLE.filter((who) => !picks[who]);
  const even = DELIVERY % shares.length === 0;
  const part = even ? money(DELIVERY / shares.length) : "a fair share";

  return (
    <View style={styles.page}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + 8, paddingBottom: fall + 16 },
        ]}
      >
        <Back label="Back to the menu" onPress={onBack} />
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.04 }]}
        >
          {sent ? "Order sent" : `${between(TIMES.now, TIMES.close)} min left`}
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.note}>
          {`${sent ? "The kitchen has it." : `We order at ${TIMES.close}.`}\nEach sum includes ${part} ${even ? "for" : "of the"} delivery.`}
        </Text>

        {DISHES.map((dish) => {
          const eating = shares.filter((one) => one.dish === dish);
          if (!eating.length) return null;
          return (
            <View key={dish.id} style={styles.dish}>
              <Plate dish={dish} size={Math.min(width * 0.25, 104)} />
              <View style={styles.eating}>
                <Text maxFontSizeMultiplier={1.3} style={styles.name}>
                  {nameOf(dish)}
                </Text>
                {eating.map((one) => (
                  <Line key={one.who} share={one} />
                ))}
              </View>
            </View>
          );
        })}

        {open.map((who) => (
          <View key={who} style={styles.open}>
            <Text maxFontSizeMultiplier={1.3} style={styles.waiting}>
              {who === ME ? "You have no lunch yet" : `${who} has no lunch yet`}
            </Text>
            <Pressable
              role="button"
              aria-label={who === ME ? "Pick your lunch" : `Pick for ${who}`}
              onPress={() => onPickFor(who)}
              style={({ pressed }) => [styles.pick, pressed && { opacity: 0.6 }]}
            >
              <Text maxFontSizeMultiplier={1.2} style={styles.pickWord}>
                Pick one
              </Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>

      <View style={[styles.foot, { marginTop: -fall, paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Table width={width} color={colors.olive} top={0} />
        <View style={styles.sums}>
          <Text maxFontSizeMultiplier={1.15} style={styles.total}>
            {money(sum(shares))}
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={styles.with}>
            {`${money(DELIVERY)} is delivery`}
          </Text>
        </View>
        <Button
          white
          word={sent ? "Where is it?" : `Order for ${shares.length}`}
          onPress={sent ? onWay : onSend}
        />
      </View>
    </View>
  );
}

function Line({ share }: { share: Share }) {
  return (
    <View style={styles.line}>
      <Text maxFontSizeMultiplier={1.3} style={styles.person}>
        {share.who}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.cents}>
        {money(share.cents)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
  scroll: { paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -1.4, color: colors.ink },
  note: {
    ...tight,
    marginTop: 6,
    marginBottom: 14,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  dish: { flexDirection: "row", alignItems: "center", gap: 18, paddingVertical: 11 },
  eating: { flex: 1, gap: 4 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.ink },
  line: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  person: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.muted },
  cents: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 24,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
  },
  open: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 10 },
  waiting: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 17, color: colors.ink },
  pick: {
    minHeight: 46,
    justifyContent: "center",
    paddingHorizontal: 18,
    backgroundColor: colors.pale,
    borderRadius: 16,
  },
  pickWord: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.olive },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingTop: 52,
    paddingHorizontal: 24,
  },
  sums: { flexShrink: 1 },
  total: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.8,
    color: colors.white,
  },
  with: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.onOlive },
});
