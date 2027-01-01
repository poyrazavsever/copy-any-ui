import { StyleSheet, Text, View } from "react-native";
import { colors, fonts, tight } from "./theme";

/** How wide each piece is drawn. Like real money, more is mostly bigger. */
const SIZES: Record<number, number> = {
  2000: 172,
  1000: 160,
  500: 148,
  200: 70,
  100: 62,
  50: 58,
  20: 51,
  10: 45,
};

export const isNote = (cents: number) => cents >= 500;
export const sizeOf = (cents: number) => {
  const width = SIZES[cents] ?? 50;
  return { width, height: isNote(cents) ? Math.round(width * 0.56) : width };
};

/** One note or coin of our own design, with its number on it. */
export function Money({ cents, size }: { cents: number; size?: number }) {
  const normal = sizeOf(cents);
  const width = size ?? normal.width;
  if (isNote(cents))
    return (
      <View style={[styles.note, normal]}>
        <View style={styles.noteIn}>
          <Text allowFontScaling={false} style={styles.noteText}>
            {cents / 100}
          </Text>
        </View>
      </View>
    );
  const big = cents >= 100;
  return (
    <View
      style={[
        styles.coin,
        { width, height: width, borderRadius: width / 2, borderWidth: width * 0.11 },
        big && styles.euro,
      ]}
    >
      <Text
        allowFontScaling={false}
        style={[styles.coinText, { fontSize: Math.max(width * 0.42, 13) }]}
      >
        {big ? cents / 100 : cents}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  note: { padding: 6, borderRadius: 6, backgroundColor: colors.paper },
  noteIn: {
    flex: 1,
    alignItems: "flex-start",
    borderRadius: 3,
    borderWidth: 2,
    borderColor: colors.green,
    paddingLeft: 9,
    paddingTop: 2,
  },
  noteText: { ...tight, fontFamily: fonts.head, fontSize: 34, lineHeight: 42, color: colors.green },
  coin: {
    alignItems: "center",
    justifyContent: "center",
    borderColor: colors.goldDeep,
    backgroundColor: colors.gold,
  },
  euro: { borderColor: colors.gold, backgroundColor: colors.silver },
  coinText: { ...tight, fontFamily: fonts.head, color: colors.ink },
});
