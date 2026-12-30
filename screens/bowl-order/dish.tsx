import { ArrowLeft, Check } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Dish, type Extra, money, priceOf } from "./data";
import { Plate, Stepper } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  dish: Dish;
  extras: string[];
  onToggle: (id: string) => void;
  onAdd: (count: number) => void;
  onBack: () => void;
};

export function DishPage({ dish, extras, onToggle, onAdd, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const [count, setCount] = useState(1);
  const plate = Math.min(width * 1.08, height * 0.5);
  const seen = plate * 0.8;

  // Every extra gives the plate a small push round.
  const turn = useSharedValue(extras.length * 14);
  useEffect(() => {
    const to = extras.length * 14;
    turn.set(still ? to : withSpring(to, { stiffness: 90, damping: 14 }));
  }, [extras.length, still, turn]);
  const spin = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 12 }}>
        <View style={{ height: seen, marginBottom: 34 }}>
          <View style={styles.ground} />
          <Animated.View
            style={[
              { position: "absolute", top: seen - plate + 20, left: (width - plate) / 2 },
              spin,
            ]}
          >
            <Plate dish={dish} size={plate} />
          </Animated.View>
        </View>

        <View style={styles.body}>
          <View style={styles.head}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.2}
              style={[styles.name, { fontSize: width < 350 ? 27 : 32 }]}
            >
              {dish.name}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.price}>
              {money(dish.cents)}
            </Text>
          </View>
          <Text style={styles.about}>{dish.about}</Text>
          <View style={styles.extras}>
            {dish.extras.map((extra) => (
              <ExtraRow
                key={extra.id}
                extra={extra}
                on={extras.includes(extra.id)}
                onPress={() => onToggle(extra.id)}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <Pressable
        role="button"
        aria-label="Back to the menu"
        onPress={onBack}
        style={({ pressed }) => [styles.back, { top: insets.top + 6 }, pressed && { opacity: 0.8 }]}
      >
        <ArrowLeft size={23} color={colors.leaf} />
      </Pressable>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Stepper
          count={count}
          least={1}
          name={dish.name}
          onLess={() => setCount(count - 1)}
          onMore={() => setCount(count + 1)}
        />
        <Pressable
          role="button"
          onPress={() => onAdd(count)}
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.88 }]}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.word}>
            {`Add ${money(priceOf(dish, extras) * count)}`}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function ExtraRow({ extra, on, onPress }: { extra: Extra; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      role="checkbox"
      aria-checked={on}
      aria-label={`${extra.name}, plus ${money(extra.cents)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.extra, pressed && { opacity: 0.6 }]}
    >
      <View style={[styles.box, on && styles.boxOn]}>
        {on && <Check size={17} strokeWidth={3} color={colors.onLeaf} />}
      </View>
      <Text style={[styles.extraName, on && { color: colors.ink }]}>{extra.name}</Text>
      <Text style={styles.extraPrice}>{`+${money(extra.cents)}`}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.cream },
  // Reaches far above the page, so pulling down never shows cream over the green.
  ground: {
    position: "absolute",
    top: -600,
    right: 0,
    bottom: 40,
    left: 0,
    backgroundColor: colors.leaf,
  },
  body: { paddingHorizontal: 24 },
  head: { flexDirection: "row", alignItems: "baseline", gap: 16 },
  name: {
    ...tight,
    flex: 1,
    fontFamily: fonts.display,
    lineHeight: 38,
    letterSpacing: -0.4,
    color: colors.leaf,
  },
  price: { ...tight, fontFamily: fonts.bold, fontSize: 20, color: colors.ink },
  about: {
    ...tight,
    marginTop: 8,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.muted,
  },
  extras: { marginTop: 12 },
  extra: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 50 },
  box: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#8E9780",
    borderRadius: 14,
  },
  boxOn: { borderColor: colors.leaf, backgroundColor: colors.leaf },
  extraName: { ...tight, flex: 1, fontFamily: fonts.bold, fontSize: 17, color: colors.ink },
  extraPrice: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.muted },
  back: {
    position: "absolute",
    left: 16,
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cream,
    borderRadius: 23,
  },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingTop: 12,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  button: {
    flex: 1,
    minHeight: 60,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    backgroundColor: colors.leaf,
    borderRadius: 30,
  },
  word: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.onLeaf },
});
