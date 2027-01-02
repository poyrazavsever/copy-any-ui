import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DISHES, ME, money, nameOf, PEOPLE, type Picks, TIMES } from "./data";
import { Button } from "./parts";
import { Plates } from "./plates";
import { colors, fonts, tight } from "./theme";

type Props = {
  picks: Picks;
  /** Whose lunch is being picked. */
  who: string;
  sent: boolean;
  onPick: (dish: string) => void;
  onOrder: () => void;
  onWay: () => void;
};

/** Names as people say them: "Jonas", "Wren and Tobi", "You, Wren and Tobi". */
const said = (names: string[]) =>
  names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

export function MenuPage({ picks, who, sent, onPick, onOrder, onWay }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [at, setAt] = useState(() =>
    Math.max(
      0,
      DISHES.findIndex((one) => one.id === picks[who]),
    ),
  );
  const index = ((at % DISHES.length) + DISHES.length) % DISHES.length;
  const dish = DISHES[index] ?? DISHES[0];
  if (!dish) return null;

  const eating = PEOPLE.filter((one) => picks[one] === dish.id);
  const many = PEOPLE.filter((one) => picks[one]).length;
  const mine = picks[who] === dish.id;
  const size = Math.min(width * 0.128, height * 0.064, 56);
  const word = () => {
    if (sent) return "See where lunch is";
    if (mine) return "Keep this one";
    if (who !== ME) return `Take this for ${who}`;
    return picks[ME] ? "Take this instead" : "Take this one";
  };
  const press = () => {
    if (sent) onWay();
    else if (mine) onOrder();
    else onPick(dish.id);
  };

  return (
    <ScrollView bounces={false} contentContainerStyle={{ flexGrow: 1 }}>
      <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
        <View style={styles.top}>
          <Text maxFontSizeMultiplier={1.2} style={styles.until}>
            {sent ? "Today’s menu" : who === ME ? `Order by ${TIMES.close}` : `Lunch for ${who}`}
          </Text>
          <Pressable
            role="button"
            aria-label={`See the order, ${many} are in`}
            onPress={onOrder}
            style={({ pressed }) => [styles.order, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.2} style={styles.orderWord}>
              {`${many} are in`}
            </Text>
            <ChevronRight size={18} strokeWidth={3} color={colors.olive} />
          </Pressable>
        </View>

        <Animated.View
          key={dish.id}
          entering={still ? undefined : FadeIn.duration(220)}
          style={styles.words}
        >
          <View style={styles.line}>
            <Text
              role="heading"
              aria-live="polite"
              aria-label={nameOf(dish)}
              maxFontSizeMultiplier={1.1}
              style={[styles.name, { fontSize: size, lineHeight: size * 1.02 }]}
            >
              {dish.name.join("\n")}
            </Text>
            <Text maxFontSizeMultiplier={1.1} style={[styles.price, { lineHeight: size * 1.02 }]}>
              {money(dish.cents)}
            </Text>
          </View>
          <Text maxFontSizeMultiplier={1.2} style={styles.inside}>
            {dish.inside}
          </Text>
        </Animated.View>

        <Plates at={at} width={width} onChange={setAt} />

        <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={styles.turn}>
            <Arrow label="Dish before" onPress={() => setAt(at - 1)} />
            <Text maxFontSizeMultiplier={1.2} style={styles.who}>
              {eating.length ? `${said(eating)} picked this` : "Nobody has this yet"}
            </Text>
            <Arrow label="Next dish" next onPress={() => setAt(at + 1)} />
          </View>
          <Button white word={word()} onPress={press} />
        </View>
      </View>
    </ScrollView>
  );
}

type ArrowProps = { label: string; next?: boolean; onPress: () => void };

function Arrow({ label, next, onPress }: ArrowProps) {
  const Icon = next ? ChevronRight : ChevronLeft;
  return (
    <Pressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={({ pressed }) => [styles.arrow, pressed && { opacity: 0.5 }]}
    >
      <Icon size={28} strokeWidth={2.8} color={colors.white} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // The table is wider than the phone; what hangs over is cut here.
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.white },
  top: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 24,
  },
  until: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.muted },
  order: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingLeft: 16,
    paddingRight: 10,
    backgroundColor: colors.pale,
    borderRadius: 16,
  },
  orderWord: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.olive },
  words: { paddingTop: 14, paddingHorizontal: 24 },
  line: { justifyContent: "flex-end" },
  name: {
    ...tight,
    flexShrink: 1,
    fontFamily: fonts.display,
    letterSpacing: -1.4,
    color: colors.ink,
  },
  // Beside the second line, so a long first line has the whole width.
  price: {
    ...tight,
    position: "absolute",
    right: 0,
    bottom: 0,
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.tomato,
  },
  inside: {
    ...tight,
    minHeight: 44,
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 22,
    color: colors.muted,
  },
  foot: { paddingHorizontal: 24 },
  turn: { flexDirection: "row", alignItems: "center", marginHorizontal: -10, marginBottom: 8 },
  arrow: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  who: {
    ...tight,
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 16,
    textAlign: "center",
    color: colors.white,
  },
});
