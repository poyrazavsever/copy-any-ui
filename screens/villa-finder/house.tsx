import { Image } from "expo-image";
import { ArrowLeft, Heart } from "lucide-react-native";
import { type ComponentRef, useRef } from "react";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { areaOf, euros, type House, thousands } from "./data";
import { Button, Round } from "./parts";
import { colors, EDGE, fonts, tight } from "./theme";

type Props = {
  house: House;
  saved: boolean;
  onSave: () => void;
  onBack: () => void;
  onVisit: () => void;
};

export function HousePage({ house, saved, onSave, onBack, onVisit }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const look = useRef<ComponentRef<typeof ScrollView>>(null);
  const tall = Math.round(Math.min(width * 1.08, height * 0.5));
  // Wide photos keep their full width; you slide them sideways to look around.
  const wide = Math.max(width, tall * house.ratio);
  const name = Math.min(width * 0.115, 48);
  const facts = [
    [String(house.bedrooms), "bedrooms"],
    [String(areaOf(house)), "m² inside"],
    [thousands(house.land), "m² of land"],
  ];

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingBottom: 12 }}>
        <ScrollView
          ref={look}
          horizontal
          bounces={false}
          showsHorizontalScrollIndicator={false}
          onLayout={() =>
            look.current?.scrollTo({ x: (wide - width) * house.focus, y: 0, animated: false })
          }
          style={{ height: tall }}
        >
          <Image
            alt={`${house.name} in the evening`}
            source={house.photo}
            contentPosition={{ left: "50%", top: "70%" }}
            style={{ width: wide, height: tall }}
          />
        </ScrollView>

        <View style={styles.words}>
          <View style={{ gap: 10 }}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.15}
              style={[styles.name, { fontSize: name, lineHeight: name * 1.08 }]}
            >
              {house.name}
            </Text>
            <Text maxFontSizeMultiplier={1.5} style={styles.line}>
              {house.line}
            </Text>
          </View>

          <View style={styles.facts}>
            {facts.map(([value, label]) => (
              <View key={label} accessible>
                <Text maxFontSizeMultiplier={1.15} style={styles.value}>
                  {value}
                </Text>
                <Text maxFontSizeMultiplier={1.15} style={styles.label}>
                  {label}
                </Text>
              </View>
            ))}
          </View>

          <View>
            {house.rooms.map((room) => (
              <View key={room.name} style={styles.room}>
                <Text style={styles.roomWord}>{room.name}</Text>
                <Text style={[styles.roomWord, { color: colors.muted }]}>{room.area} m²</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={[styles.top, { top: insets.top + 8 }]}>
        <Round label="Back to all houses" icon={ArrowLeft} onPress={onBack} />
        <Round label={`Save ${house.name}`} icon={Heart} on={saved} onPress={onSave} />
      </View>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Text maxFontSizeMultiplier={1.15} numberOfLines={1} style={styles.price}>
          {euros(house.price)}
        </Text>
        <Button label="Plan a visit" onPress={onVisit} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  top: {
    position: "absolute",
    right: EDGE - 4,
    left: EDGE - 4,
    flexDirection: "row",
    justifyContent: "space-between",
    pointerEvents: "box-none",
  },
  words: { gap: 28, paddingTop: 26, paddingHorizontal: EDGE },
  name: { ...tight, fontFamily: fonts.bold, letterSpacing: -1.2, color: colors.words },
  line: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 26, color: colors.muted },
  facts: { flexDirection: "row", justifyContent: "space-between", gap: 10 },
  value: {
    ...tight,
    fontFamily: fonts.bold,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.6,
    color: colors.clay,
  },
  label: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.words },
  room: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  roomWord: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 23, color: colors.words },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingTop: 12,
    paddingHorizontal: EDGE,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.night,
  },
  price: { ...tight, flexShrink: 1, fontFamily: fonts.bold, fontSize: 21, color: colors.words },
});
