import { Image } from "expo-image";
import { ArrowLeft } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  CROISSANT,
  type Drink,
  drinkPrice,
  drinkWords,
  money,
  SHOP,
  SLOTS,
  type Slot,
} from "./data";
import { Line, Offer } from "./lines";
import { MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  drink: Drink;
  slot: string;
  croissant: boolean;
  ordered: boolean;
  onSlot: (at: string) => void;
  onCroissant: () => void;
  onOrder: (ordered: boolean) => void;
  onBack: () => void;
};

export function Pickup(props: Props) {
  const { drink, slot, croissant, ordered, onSlot, onCroissant, onOrder, onBack } = props;
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const time = Math.min(width * 0.36, height * 0.19);
  const total = drinkPrice(drink) + (croissant ? CROISSANT.cents : 0);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={[styles.top, { paddingTop: insets.top + 4 }]}>
          <Pressable
            role="button"
            aria-label="Back to the drink"
            onPress={onBack}
            style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
          >
            <ArrowLeft size={25} color={colors.coffee} />
          </Pressable>
          <Animated.View key={slot} entering={FadeInDown.duration(220)}>
            <Text
              role="heading"
              aria-live="polite"
              aria-label={`Pick up at ${slot}`}
              maxFontSizeMultiplier={1}
              style={[styles.time, { fontSize: time, lineHeight: time * 1.02 }]}
            >
              {slot}
            </Text>
          </Animated.View>
          <Text style={styles.where}>{`${ordered ? "See you" : "Pick up"} at ${SHOP}`}</Text>
          {ordered ? (
            <Animated.View entering={FadeInDown.duration(320)} style={styles.stand}>
              <Text style={[styles.where, { flex: 1 }]}>{"Your cup will be\non the counter."}</Text>
              <Image
                source={require("./pictures/cup.webp")}
                alt=""
                contentFit="contain"
                style={{ width: height * 0.19, height: height * 0.25 }}
              />
            </Animated.View>
          ) : (
            <View role="radiogroup" aria-label="Time" style={styles.slots}>
              {SLOTS.map((one) => (
                <SlotButton
                  key={one.at}
                  slot={one}
                  on={one.at === slot}
                  onPress={() => onSlot(one.at)}
                />
              ))}
            </View>
          )}
        </View>

        <View style={[styles.order, ordered && { justifyContent: "flex-start" }]}>
          {!ordered && <Offer on={croissant} onPress={onCroissant} />}
          <Line name="Iced latte" note={drinkWords(drink)} cents={drinkPrice(drink)} />
          {ordered && croissant && <Line name={CROISSANT.name} cents={CROISSANT.cents} />}
          {ordered && <Line name="To pay at the counter" cents={total} last />}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {ordered ? (
          <MainButton word="Change the order" onPress={() => onOrder(false)} />
        ) : (
          <MainButton
            word={`Order for ${slot}`}
            price={money(total)}
            onPress={() => onOrder(true)}
          />
        )}
      </View>
    </View>
  );
}

function SlotButton({ slot, on, onPress }: { slot: Slot; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      role="radio"
      aria-checked={on}
      aria-disabled={slot.full}
      aria-label={slot.full ? `${slot.at}, full` : slot.at}
      disabled={slot.full}
      onPress={onPress}
      style={[styles.slot, slot.full && styles.slotFull, on && { backgroundColor: colors.coffee }]}
    >
      <Text
        maxFontSizeMultiplier={1.15}
        style={[styles.slotWord, slot.full && styles.fullWord, on && { color: colors.onCoffee }]}
      >
        {slot.at}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  top: { paddingBottom: 24, paddingHorizontal: 20, backgroundColor: colors.sky },
  back: { width: 48, height: 48, justifyContent: "center" },
  time: {
    ...tight,
    marginLeft: -4,
    fontFamily: fonts.display,
    letterSpacing: -6,
    fontVariant: ["tabular-nums"],
    color: colors.coffee,
  },
  where: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.muted },
  // The cup stands on the edge where the paper begins.
  stand: { flexDirection: "row", marginBottom: -24 },
  slots: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 18 },
  slot: {
    flexBasis: "22%",
    flexGrow: 1,
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.skyLight,
    borderRadius: 25,
  },
  slotFull: { backgroundColor: "transparent" },
  slotWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.coffee },
  fullWord: { color: colors.muted, textDecorationLine: "line-through" },
  order: {
    flex: 1,
    justifyContent: "space-evenly",
    gap: 16,
    paddingTop: 20,
    paddingHorizontal: 20,
  },
  foot: { paddingTop: 16, paddingHorizontal: 16 },
});
