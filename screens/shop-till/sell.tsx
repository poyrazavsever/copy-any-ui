import { Minus, Plus } from "lucide-react-native";
import { useCallback, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Basket, count, euros, GOODS, type Good, type GoodId, SHOP, total } from "./data";
import { Field } from "./field";
import { Flight, type Fly } from "./flight";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  basket: Basket;
  onMany: (id: GoodId, many: number) => void;
  onClear: () => void;
  onPay: () => void;
  onEvening: () => void;
};

const GAP = 6;
const SIDE = 10;
const HEAD = 56;

/** Twelve fields to tap, the sum always under the thumb. */
export function Sell({ basket, onMany, onClear, onPay, onEvening }: Props) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const [held, setHeld] = useState<Good | null>(null);
  const [flies, setFlies] = useState<Fly[]>([]);
  const flown = useRef(0);
  const scrolled = useRef(0);

  const bottom = Math.max(insets.bottom, 14);
  const foot = 152 + bottom;
  const wide = (width - SIDE * 2 - GAP * 2) / 3;
  const high = Math.max(108, (height - insets.top - HEAD - foot - GAP * 4) / 4);
  const many = count(basket);

  const add = (good: Good, index: number) => {
    onMany(good.id, (basket[good.id] ?? 0) + 1);
    if (still) return;
    const size = Math.min(wide, high) * 0.66;
    flown.current += 1;
    const fly = {
      id: flown.current,
      picture: good.picture,
      size,
      x: SIDE + (index % 3) * (wide + GAP) + (wide - size) / 2,
      y: insets.top + HEAD + Math.floor(index / 3) * (high + GAP) + 8 - scrolled.current,
    };
    // Fast fingers: never more than six in the air.
    setFlies((now) => [...now.slice(-5), fly]);
  };
  const landed = useCallback(
    (id: number) => setFlies((now) => now.filter((one) => one.id !== id)),
    [],
  );

  return (
    <View style={styles.page}>
      <ScrollView
        onScroll={(event) => {
          scrolled.current = event.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={32}
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: GAP }}
      >
        <View style={styles.head}>
          <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.day}>
            {SHOP.day}
          </Text>
          <Pressable
            role="button"
            onPress={onEvening}
            style={({ pressed }) => [styles.evening, pressed && { opacity: 0.5 }]}
          >
            <Text maxFontSizeMultiplier={1.1} style={styles.eveningWord}>
              Evening
            </Text>
          </Pressable>
        </View>
        <View style={styles.fields}>
          {GOODS.map((good, index) => (
            <Field
              key={good.id}
              good={good}
              many={basket[good.id] ?? 0}
              width={wide}
              height={high}
              onAdd={() => add(good, index)}
              onHold={() => {
                if (!basket[good.id]) onMany(good.id, 1);
                setHeld(good);
              }}
            />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { height: foot, paddingBottom: bottom }]}>
        {held ? (
          <>
            <View style={styles.sumRow}>
              <Text maxFontSizeMultiplier={1.05} style={[styles.held, { flex: 1 }]}>
                {held.name}
              </Text>
              <Round
                icon="minus"
                label="One less"
                off={!basket[held.id]}
                onPress={() => onMany(held.id, (basket[held.id] ?? 0) - 1)}
              />
              <Text aria-live="polite" maxFontSizeMultiplier={1} style={styles.number}>
                {basket[held.id] ?? 0}
              </Text>
              <Round
                icon="plus"
                label="One more"
                onPress={() => onMany(held.id, (basket[held.id] ?? 0) + 1)}
              />
            </View>
            <Button word="That is right" onPress={() => setHeld(null)} />
          </>
        ) : (
          <>
            <View style={styles.sumRow}>
              <Text
                aria-live="polite"
                maxFontSizeMultiplier={1}
                style={[styles.sum, { fontSize: Math.min(52, width * 0.13) }]}
              >
                {euros(total(basket))}
              </Text>
              {many > 0 && (
                <Pressable
                  role="button"
                  onPress={onClear}
                  style={({ pressed }) => [styles.clear, pressed && { opacity: 0.5 }]}
                >
                  <Text maxFontSizeMultiplier={1.1} style={styles.clearWord}>
                    Clear
                  </Text>
                </Pressable>
              )}
            </View>
            <Button
              word={
                many === 1
                  ? "Pay for 1 thing"
                  : many
                    ? `Pay for ${many} things`
                    : "Tap what is sold"
              }
              off={many === 0}
              onPress={onPay}
            />
          </>
        )}
      </View>
      {flies.map((fly) => (
        <Flight key={fly.id} fly={fly} to={{ x: 60, y: height - foot - 6 }} onLanded={landed} />
      ))}
    </View>
  );
}

type RoundProps = { icon: "minus" | "plus"; label: string; off?: boolean; onPress: () => void };

function Round({ icon, label, off, onPress }: RoundProps) {
  const Icon = icon === "plus" ? Plus : Minus;
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.round, (pressed || off) && { opacity: 0.5 }]}
    >
      <Icon size={26} strokeWidth={3} color={colors.green} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  head: { height: HEAD, flexDirection: "row", alignItems: "center", paddingHorizontal: 16 },
  day: {
    ...tight,
    flex: 1,
    fontFamily: fonts.heavy,
    fontSize: 22,
    letterSpacing: -0.5,
    color: colors.ink,
  },
  evening: { height: 48, justifyContent: "center", paddingLeft: 16 },
  eveningWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.pink },
  fields: { flexDirection: "row", flexWrap: "wrap", gap: GAP, paddingHorizontal: SIDE },
  foot: { paddingHorizontal: 16, backgroundColor: colors.green },
  sumRow: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sum: { ...tight, fontFamily: fonts.heavy, letterSpacing: -2, color: colors.white },
  clear: { minHeight: 48, minWidth: 64, alignItems: "flex-end", justifyContent: "center" },
  clearWord: { ...tight, fontFamily: fonts.strong, fontSize: 17, color: colors.onGreen },
  held: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 24,
    letterSpacing: -0.6,
    color: colors.white,
  },
  number: {
    ...tight,
    width: 64,
    textAlign: "center",
    fontFamily: fonts.heavy,
    fontSize: 38,
    color: colors.white,
  },
  round: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.white,
    borderRadius: 28,
  },
});
