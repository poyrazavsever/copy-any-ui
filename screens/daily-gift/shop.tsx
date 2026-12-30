import { Image } from "expo-image";
import { ArrowLeft, Check } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FRIEND_BOX, type Good, TOYS } from "./data";
import { Coin, Purse } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  coins: number;
  bought: string[];
  onBuy: (good: Good) => void;
  onBack: () => void;
};

export function Shop({ coins, bought, onBuy, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const box = Math.min(width * 0.7, height * 0.33);

  const toySize = width < 375 ? 66 : 84;

  return (
    <View style={styles.page}>
      <View style={[styles.bar, { paddingTop: insets.top + 4 }]}>
        <Pressable
          role="button"
          aria-label="Back to today’s box"
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
        >
          <ArrowLeft size={26} strokeWidth={2.4} color={colors.ink} />
        </Pressable>
        <View aria-live="polite">
          <Purse coins={coins} color={colors.ink} />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) + 8 }}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.2}
          style={[styles.title, width < 350 && { fontSize: 34 }]}
        >
          What coins buy
        </Text>

        <View style={styles.friend}>
          <Image
            source={FRIEND_BOX.picture}
            alt=""
            contentFit="contain"
            style={{ width: box, height: box * 0.68, alignSelf: "center" }}
          />
          <View style={styles.friendRow}>
            <View style={styles.words}>
              <Text style={[styles.name, { color: colors.cream }]}>{FRIEND_BOX.name}</Text>
              <Text style={[styles.about, { color: colors.cream }]}>{FRIEND_BOX.about}</Text>
            </View>
            <Price good={FRIEND_BOX} coins={coins} done={bought.includes("friend")} onBuy={onBuy} />
          </View>
        </View>

        {TOYS.map((toy, index) => (
          <View key={toy.id} style={[styles.toy, index > 0 && styles.divided]}>
            <Image
              source={toy.picture}
              alt=""
              contentFit="contain"
              style={{ width: toySize, height: toySize }}
            />
            <View style={styles.words}>
              <Text style={styles.name}>{toy.name}</Text>
              <Text style={styles.about}>
                {coins < toy.price && !bought.includes(toy.id)
                  ? `${toy.price - coins} more to go`
                  : toy.about}
              </Text>
            </View>
            <Price good={toy} coins={coins} done={bought.includes(toy.id)} onBuy={onBuy} />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

/** The price is the button. Too expensive: quiet. Bought: a tick. */
function Price({
  good,
  coins,
  done,
  onBuy,
}: {
  good: Good;
  coins: number;
  done: boolean;
  onBuy: (good: Good) => void;
}) {
  const off = !done && coins < good.price;
  return (
    <Pressable
      role="button"
      aria-label={done ? `${good.name}, bought` : `Buy ${good.name} for ${good.price} coins`}
      aria-disabled={off || done}
      disabled={off || done}
      onPress={() => onBuy(good)}
      style={({ pressed }) => [
        styles.price,
        off && styles.off,
        done && styles.done,
        pressed && { transform: [{ scale: 0.96 }] },
      ]}
    >
      {done ? (
        <Check size={22} strokeWidth={3} color={colors.cream} />
      ) : (
        <Coin size={20} faded={off} />
      )}
      {!done && (
        <Text maxFontSizeMultiplier={1.2} style={[styles.sum, off && { color: colors.muted }]}>
          {good.price}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.cream },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingLeft: 14,
    paddingRight: 24,
    paddingBottom: 4,
  },
  back: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  title: {
    ...tight,
    paddingHorizontal: 24,
    fontFamily: fonts.bold,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -1.6,
    color: colors.ink,
  },
  friend: { marginTop: 16, marginBottom: 8, padding: 24, backgroundColor: colors.teal },
  friendRow: { flexDirection: "row", alignItems: "center", gap: 14, marginTop: 6 },
  words: { flex: 1, gap: 2 },
  name: { ...tight, fontFamily: fonts.medium, fontSize: 20, lineHeight: 25, color: colors.ink },
  about: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 21, color: colors.muted },
  toy: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 112,
    marginHorizontal: 24,
    paddingVertical: 12,
  },
  divided: { borderTopWidth: 1, borderTopColor: colors.line },
  price: {
    minWidth: 80,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingHorizontal: 10,
    backgroundColor: colors.cherry,
    borderRadius: 4,
  },
  off: { backgroundColor: colors.sand },
  done: { backgroundColor: colors.ink },
  sum: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 18,
    fontVariant: ["tabular-nums"],
    color: colors.cream,
  },
});
