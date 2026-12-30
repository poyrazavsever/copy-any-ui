import { useEffect } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { amount, COINS, money, type Order } from "./data";
import { BigButton } from "./parts";
import { colors, fonts, tight } from "./theme";

/** A tick on a board of dots. Every x is a dot that grows. */
const TICK = [".......x", "......xx", "x....xx.", "xx..xx..", ".xxxx...", "..xx...."];
const COLUMNS = 8;

type Props = { order: Order; cash: number; onClose: () => void };

export function Done({ order, cash, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const grown = useSharedValue(still ? 1 : 0);
  const cell = Math.min((width - 48) / COLUMNS, (height * 0.36) / TICK.length);
  const { name, price } = COINS[order.coin];
  const size = Math.min(width * 0.135, height * 0.07, 58);

  useEffect(() => {
    grown.set(still ? 1 : withDelay(120, withTiming(1, { duration: 700 })));
  }, [still, grown]);

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: insets.top + (height < 640 ? 20 : 40),
        paddingBottom: Math.max(insets.bottom, 16),
        paddingHorizontal: 24,
      }}
    >
      <View aria-hidden style={{ width: cell * COLUMNS, height: cell * TICK.length }}>
        {TICK.flatMap((line, row) =>
          [...line].map((mark, column) => (
            <Dot
              // biome-ignore lint/suspicious/noArrayIndexKey: the board never changes
              key={`${row}-${column}`}
              grown={grown}
              cell={cell}
              row={row}
              column={column}
              on={mark === "x"}
            />
          )),
        )}
      </View>

      <View style={styles.words}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.1}
          style={[styles.title, { fontSize: size, lineHeight: size }]}
        >
          {order.side === "buy" ? "Bought" : "Sold"} {amount(order.units)} {name}
        </Text>
        <Text style={styles.note}>
          {money(order.cents)} at {money(price)} each.{"\n"}You have {money(cash)} in cash.
        </Text>
      </View>
      <BigButton dark word="Back to portfolio" onPress={onClose} />
    </ScrollView>
  );
}

type DotProps = {
  grown: SharedValue<number>;
  cell: number;
  row: number;
  column: number;
  on: boolean;
};

/** Starts small like its neighbours; the tick is written from left to right. */
function Dot({ grown, cell, row, column, on }: DotProps) {
  const style = useAnimatedStyle(() => {
    const turn = Math.min(1, Math.max(0, grown.get() * 2 - column / (COLUMNS - 1)));
    const eased = 1 - (1 - turn) ** 3;
    return { transform: [{ scale: on ? 0.26 + 0.74 * eased : 0.26 }] };
  });
  const size = cell * 0.92;
  return (
    <Animated.View
      style={[
        styles.dot,
        { top: row * cell, left: column * cell, width: size, height: size, borderRadius: size / 2 },
        on && { backgroundColor: colors.onLime },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.lime },
  dot: { position: "absolute", backgroundColor: colors.limeDeep },
  words: { flex: 1, justifyContent: "flex-end", gap: 14, paddingTop: 28, paddingBottom: 28 },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -2, color: colors.onLime },
  note: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 26,
    color: colors.onLimeMuted,
  },
});
