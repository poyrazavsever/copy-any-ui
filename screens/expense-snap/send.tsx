import { Check, ChevronRight } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { euros, KINDS, type Receipt, sum, TRIP } from "./data";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  receipts: Receipt[];
  sent: boolean;
  onSent: (sent: boolean) => void;
  onSnap: (receipt: Receipt) => void;
  onBack: () => void;
};

const cents = (receipts: Receipt[]) => sum(receipts.map((one) => one.cents));

/** The whole trip on one page: what it was for, what is missing, what you get back. */
export function Send({ receipts, sent, onSent, onSnap, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const big = Math.min(width * 0.15, height * 0.085, 62);
  const missing = receipts.filter((one) => one.missing);
  const kinds = KINDS.map((kind) => ({
    ...kind,
    cents: cents(receipts.filter((one) => one.kind === kind.id)),
  })).filter((kind) => kind.cents > 0);
  const most = Math.max(...kinds.map((kind) => kind.cents));

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + 2, paddingBottom: 20 }}>
        <View style={styles.side}>
          <Back onPress={onBack} />
          <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.title}>
            {sent ? `Sent to ${TRIP.office}` : `For ${TRIP.office}`}
          </Text>
          <Text
            maxFontSizeMultiplier={1.05}
            style={[styles.sum, { fontSize: big, lineHeight: big * 1.2 }]}
          >
            {euros(cents(receipts))}
          </Text>
        </View>
        <View style={styles.kinds}>
          {kinds.map((kind) => (
            <View key={kind.id} style={styles.kind}>
              <View style={styles.row}>
                <Text maxFontSizeMultiplier={1.2} style={styles.name}>
                  {kind.name}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.cents}>
                  {euros(kind.cents)}
                </Text>
              </View>
              <View style={[styles.bar, { width: `${(kind.cents / most) * 100}%` }]} />
            </View>
          ))}
        </View>
        {missing.map((one) => (
          <Pressable
            key={one.id}
            role="button"
            onPress={() => onSnap(one)}
            style={({ pressed }) => [styles.missing, pressed && { opacity: 0.7 }]}
          >
            <View style={{ flex: 1 }}>
              <Text maxFontSizeMultiplier={1.2} style={styles.cents}>
                {`${one.label} on ${TRIP.days[one.day]?.name}`}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.note}>
                {`${euros(one.cents)}, the receipt is missing`}
              </Text>
            </View>
            <ChevronRight size={22} color={colors.ink} />
          </Pressable>
        ))}
        <View style={[styles.row, styles.own]}>
          <Text maxFontSizeMultiplier={1.2} style={[styles.name, { flex: 1 }]}>
            You get back
          </Text>
          <Text maxFontSizeMultiplier={1.1} style={styles.back}>
            {euros(cents(receipts.filter((one) => one.own)))}
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {sent ? (
          <>
            <View style={styles.done}>
              <Check size={22} strokeWidth={2.4} color={colors.violet} />
              <Text maxFontSizeMultiplier={1.15} style={styles.cents}>
                {`${receipts.length - missing.length} receipts in one file`}
              </Text>
            </View>
            <Pressable role="button" onPress={() => onSent(false)} style={styles.undo}>
              <Text maxFontSizeMultiplier={1.15} style={[styles.cents, { color: colors.violet }]}>
                Take back
              </Text>
            </Pressable>
          </>
        ) : (
          <Button
            word={missing.length ? `Send with ${missing.length} missing` : "Send one file"}
            onPress={() => onSent(true)}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  side: { paddingHorizontal: 20 },
  title: { ...tight, marginTop: 4, fontFamily: fonts.strong, fontSize: 19, color: colors.ink },
  sum: { ...tight, fontFamily: fonts.medium, letterSpacing: -2, color: colors.ink },
  kinds: { gap: 18, paddingTop: 22, paddingBottom: 26, paddingHorizontal: 20 },
  kind: { gap: 8 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 16 },
  name: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.ink },
  cents: { ...tight, fontFamily: fonts.strong, fontSize: 17, lineHeight: 23, color: colors.ink },
  bar: { height: 14, backgroundColor: colors.violet },
  missing: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 72,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: colors.yellow,
  },
  note: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.ink },
  own: { paddingTop: 20, paddingHorizontal: 20 },
  back: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 28,
    letterSpacing: -0.6,
    color: colors.ink,
  },
  foot: { flexDirection: "row", paddingTop: 10, paddingHorizontal: 20 },
  done: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10, minHeight: 56 },
  undo: { minHeight: 56, justifyContent: "center" },
});
