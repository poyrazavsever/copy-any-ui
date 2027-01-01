import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { G, Path } from "react-native-svg";
import { Column } from "./column";
import { STATIONS, type Station } from "./data";
import { Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type What = "bikes" | "docks";
const WHATS: { id: What; name: string }[] = [
  { id: "bikes", name: "Bikes" },
  { id: "docks", name: "Free docks" },
];
const MOST = Math.max(...STATIONS.map((one) => Math.max(one.bikes, one.docks)));

type Props = { open: Station; onOpen: (id: string) => void; onUnlock: () => void };

export function Near({ open, onOpen, onUnlock }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [what, setWhat] = useState<What>("bikes");
  const title = Math.min(width * 0.088, 38);
  const head = insets.top + 12 + title * 1.2 + 64;
  const map = Math.max(head + 220, height - 196 - Math.max(insets.bottom, 12));
  const field = map - head;

  return (
    <ScrollView style={styles.page} contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
      <View style={{ height: map }}>
        <Svg
          aria-hidden
          width={width}
          height={height}
          viewBox="0 0 390 844"
          preserveAspectRatio="none"
          style={StyleSheet.absoluteFill}
        >
          <Path
            d="M390 250C300 262 262 300 250 360S180 446 110 456S20 474 0 488V562C40 546 90 536 140 524S300 490 318 400S350 330 390 322Z"
            fill={colors.water}
          />
          <Path d="M250 590L390 560V760L262 740Z" fill={colors.mintDeep} />
          <G stroke={colors.white} fill="none">
            <Path strokeWidth={16} d="M-10 360L170 330L400 190 M120 -10L170 330L228 860" />
            <Path strokeWidth={9} d="M-10 690L400 520 M330 -10L352 860 M30 -10L60 860" />
          </G>
        </Svg>

        <View style={[styles.head, { height: head, paddingTop: insets.top + 12 }]}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.05}
            style={[styles.title, { fontSize: title, lineHeight: title * 1.2 }]}
          >
            {what === "bikes" ? "Bikes near you" : "Docks near you"}
          </Text>
          <View role="radiogroup" aria-label="Show" style={styles.whats}>
            {WHATS.map((one) => (
              <Pressable
                key={one.id}
                role="radio"
                aria-checked={one.id === what}
                onPress={() => setWhat(one.id)}
                style={[styles.what, one.id === what && { backgroundColor: colors.petrol }]}
              >
                <Text
                  maxFontSizeMultiplier={1.1}
                  style={[styles.whatWord, one.id === what && { color: colors.white }]}
                >
                  {one.name}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View role="radiogroup" aria-label="Stations" style={[styles.field, { top: head }]}>
          {STATIONS.map((one) => (
            <Column
              key={one.id}
              label={`${one.name}, ${one[what]} ${what === "bikes" ? "bikes" : "free docks"}`}
              count={one[what]}
              on={one.id === open.id}
              x={Math.min(width - 36, Math.max(36, one.x * width))}
              y={one.y * field}
              unit={Math.min(11, field * 0.023)}
              most={MOST}
              onPress={() => onOpen(one.id)}
            />
          ))}
        </View>
      </View>

      <View style={[styles.card, { marginBottom: Math.max(insets.bottom, 12) }]}>
        <View aria-live="polite" style={styles.words}>
          <Text maxFontSizeMultiplier={1.15} style={styles.name}>
            {open.name}
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={styles.detail}>
            {`${open.walk} min on foot, €1.00 for 30 min`}
          </Text>
        </View>
        <Button word="Unlock a bike" off={open.bikes === 0} onPress={onUnlock} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.ground },
  head: { paddingHorizontal: 20, backgroundColor: colors.mint },
  title: { ...tight, fontFamily: fonts.heavy, letterSpacing: -1, color: colors.ink },
  whats: {
    alignSelf: "flex-start",
    flexDirection: "row",
    marginTop: 8,
    padding: 4,
    backgroundColor: colors.white,
    borderRadius: 20,
  },
  what: { minHeight: 44, justifyContent: "center", paddingHorizontal: 16, borderRadius: 16 },
  whatWord: { ...tight, fontFamily: fonts.strong, fontSize: 15, color: colors.ink },
  field: { position: "absolute", right: 0, bottom: 0, left: 0 },
  card: {
    marginHorizontal: 12,
    padding: 14,
    backgroundColor: colors.night,
    borderRadius: 32,
  },
  words: { paddingTop: 6, paddingHorizontal: 8, paddingBottom: 16 },
  name: {
    ...tight,
    fontFamily: fonts.heavy,
    fontSize: 27,
    lineHeight: 35,
    letterSpacing: -0.5,
    color: colors.onNight,
  },
  detail: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.onNightMuted,
  },
});
