import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Size, Vessel } from "./data";
import { BackButton, MainButton, OrderLink } from "./parts";
import { Scale } from "./scale";
import { colors, fonts, tight } from "./theme";

type Props = {
  vessel: Vessel;
  size: Size;
  count: number;
  onSize: (size: string) => void;
  onAdd: () => void;
  onBack: () => void;
  onOrder: () => void;
};

export function VesselPage({ vessel, size, count, onSize, onAdd, onBack, onOrder }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [added, setAdded] = useState(false);
  const title = Math.min(width * 0.125, 54);

  return (
    <View style={[styles.page, { backgroundColor: vessel.ground, paddingTop: insets.top + 2 }]}>
      <View style={styles.top}>
        <BackButton onPress={onBack} />
        <OrderLink count={count} onPress={onOrder} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.1 }]}
        >
          {`${vessel.name[0]} `}
          <Text style={{ fontFamily: fonts.italic }}>{vessel.name[1]}</Text>
        </Text>
        <Text maxFontSizeMultiplier={1.4} style={styles.about}>
          {vessel.about}
        </Text>

        <Scale vessel={vessel} size={size} />

        <View role="radiogroup" aria-label="Size" style={styles.sizes}>
          {vessel.sizes.map((item) => {
            const on = item.id === size.id;
            return (
              <Pressable
                key={item.id}
                role="radio"
                aria-checked={on}
                aria-label={`${item.id}, ${item.cm} centimetres, $${item.price}`}
                onPress={() => {
                  onSize(item.id);
                  setAdded(false);
                }}
                style={[styles.size, on && { borderColor: colors.plum }]}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.sizeName, on && { fontFamily: fonts.strong }]}
                >
                  {item.id}
                </Text>
                <Text maxFontSizeMultiplier={1.2} style={styles.sizeCm}>{`${item.cm} cm`}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <MainButton
          label={added ? "In your order. Open it" : `Add to order, $${size.price}`}
          onPress={() => {
            if (added) return onOrder();
            onAdd();
            setAdded(true);
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingLeft: 10,
    paddingRight: 18,
  },
  scroll: { flexGrow: 1 },
  title: {
    ...tight,
    paddingHorizontal: 22,
    fontFamily: fonts.light,
    letterSpacing: -1,
    color: colors.plum,
  },
  about: {
    ...tight,
    paddingHorizontal: 22,
    marginTop: 4,
    marginBottom: 18,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 25,
    color: colors.plum,
  },
  sizes: { flexDirection: "row", paddingHorizontal: 22, gap: 14, marginTop: 10 },
  size: {
    flex: 1,
    minHeight: 58,
    justifyContent: "center",
    borderBottomWidth: 2,
    borderColor: "transparent",
  },
  sizeName: { ...tight, fontFamily: fonts.body, fontSize: 19, color: colors.plum },
  sizeCm: { ...tight, marginTop: 1, fontFamily: fonts.body, fontSize: 16, color: colors.plum },
  foot: { paddingHorizontal: 22, paddingTop: 14 },
});
