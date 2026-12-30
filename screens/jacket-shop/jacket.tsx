import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Carousel } from "./carousel";
import { dollars, type Look, type Model, SIZES } from "./data";
import { BackButton, BagButton, MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  model: Model;
  look: Look;
  size: string;
  count: number;
  onLook: (look: string) => void;
  onSize: (size: string) => void;
  onAdd: () => void;
  onBack: () => void;
  onBag: () => void;
};

/** One model: swipe or tap through its colours, choose a size, put it in the bag. */
export function Jacket({ model, look, size, count, onLook, onSize, onAdd, onBack, onBag }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [added, setAdded] = useState(false);
  const at = model.looks.indexOf(look);
  const stage = Math.min(
    Math.max(height * (height < 640 ? 0.45 : 0.565), 250),
    width + insets.top + 70,
  );
  const pick = (index: number) => {
    onLook(model.looks[index].id);
    setAdded(false);
  };

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Carousel
          looks={model.looks}
          at={at}
          width={width}
          height={stage}
          top={insets.top + 50}
          onChange={pick}
        />

        <View style={styles.body}>
          <View style={styles.row}>
            <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.name}>
              {model.name}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.name}>
              {dollars(model.price)}
            </Text>
          </View>
          <Text maxFontSizeMultiplier={1.4} style={styles.about}>
            {model.about}
          </Text>

          <View style={styles.row}>
            <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.color}>
              {look.color}
            </Text>
            <View role="radiogroup" aria-label="Colour" style={styles.dots}>
              {model.looks.map((item, index) => (
                <Pressable
                  key={item.id}
                  role="radio"
                  aria-checked={item === look}
                  aria-label={item.color}
                  onPress={() => pick(index)}
                  style={styles.dotBox}
                >
                  <View style={[styles.ring, item === look && { borderColor: colors.ink }]}>
                    <View style={[styles.dot, { backgroundColor: item.dot }]} />
                  </View>
                </Pressable>
              ))}
            </View>
          </View>

          <View role="radiogroup" aria-label="Size" style={styles.sizes}>
            {SIZES.map((item) => (
              <Pressable
                key={item}
                role="radio"
                aria-checked={item === size}
                aria-label={`Size ${item}`}
                onPress={() => {
                  onSize(item);
                  setAdded(false);
                }}
                style={[styles.size, item === size && styles.sizeOn]}
              >
                <Text
                  maxFontSizeMultiplier={1.2}
                  style={[styles.sizeText, item === size && { color: colors.snow }]}
                >
                  {item}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.top, { top: insets.top + 2 }]}>
        <BackButton onPress={onBack} />
        <BagButton count={count} onPress={onBag} />
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <MainButton
          label={added ? "In your bag. Open it" : "Add to bag"}
          onPress={() => {
            if (added) return onBag();
            onAdd();
            setAdded(true);
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.snow },
  scroll: { flexGrow: 1 },
  top: {
    position: "absolute",
    left: 8,
    right: 20,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  body: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  name: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 27,
    lineHeight: 34,
    letterSpacing: -0.7,
    color: colors.ink,
  },
  about: {
    ...tight,
    marginTop: 5,
    marginBottom: 12,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
  },
  color: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  dots: { flexDirection: "row", marginRight: -6 },
  dotBox: { width: 46, height: 48, alignItems: "center", justifyContent: "center" },
  ring: { padding: 4, borderWidth: 2, borderColor: "transparent", borderRadius: 20 },
  dot: { width: 24, height: 24, borderRadius: 12 },
  sizes: { flexDirection: "row", gap: 8, marginTop: 10 },
  size: {
    flex: 1,
    height: 48,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#C5D1DA",
    alignItems: "center",
    justifyContent: "center",
  },
  sizeOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  sizeText: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  foot: { paddingHorizontal: 20, paddingTop: 8, backgroundColor: colors.snow },
});
