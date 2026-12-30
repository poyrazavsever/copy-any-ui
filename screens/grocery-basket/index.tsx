import { Onest_500Medium } from "@expo-google-fonts/onest/500Medium";
import { Onest_700Bold } from "@expo-google-fonts/onest/700Bold";
import { Onest_800ExtraBold } from "@expo-google-fonts/onest/800ExtraBold";
import { useFonts } from "expo-font";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GoodItem } from "./good-item";
import { type Basket, GOODS } from "./goods";
import { BAR, OrderBar } from "./order-bar";
import { colors, fonts, tight } from "./theme";

/** What is in the basket when the screen opens. The list itself is in goods.ts. */
const START: Basket = { tomato: 3, lemon: 2 };
const SIDE = 20;
const GAP = 20;

export default function GroceryBasket() {
  const [ready] = useFonts({ Onest_500Medium, Onest_700Bold, Onest_800ExtraBold });
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [basket, setBasket] = useState(START);
  const [open, setOpen] = useState(false);
  const [ordered, setOrdered] = useState(false);

  if (!ready) return <View style={styles.screen} />;

  const column = (width - SIDE * 2 - GAP) / 2;
  const change = (id: string, by: number) => {
    setBasket((now) => ({ ...now, [id]: Math.max(0, (now[id] ?? 0) + by) }));
    // Changing the list after ordering starts a new order.
    setOrdered(false);
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        aria-hidden={open}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 16,
          paddingBottom: BAR + insets.bottom + 32,
          paddingHorizontal: SIDE,
        }}
      >
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: width * 0.112, lineHeight: width * 0.12 }]}
        >
          {"Picked this\nmorning"}
        </Text>
        <View style={styles.list}>
          {GOODS.map((good) => (
            <GoodItem
              key={good.id}
              good={good}
              count={basket[good.id] ?? 0}
              width={column}
              onAdd={() => change(good.id, 1)}
              onRemove={() => change(good.id, -1)}
            />
          ))}
        </View>
      </ScrollView>

      {open && (
        <Pressable
          role="button"
          aria-label="Back to the market"
          onPress={() => setOpen(false)}
          style={StyleSheet.absoluteFill}
        />
      )}
      <OrderBar
        basket={basket}
        open={open}
        ordered={ordered}
        most={height - insets.top - 64}
        bottom={insets.bottom}
        onToggle={() => setOpen(!open)}
        onOrder={() => setOrdered(true)}
        onAgain={() => {
          setBasket({});
          setOrdered(false);
          setOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  title: { ...tight, fontFamily: fonts.display, letterSpacing: -1.8, color: colors.ink },
  list: { flexDirection: "row", flexWrap: "wrap", columnGap: GAP, rowGap: 34, marginTop: 24 },
});
