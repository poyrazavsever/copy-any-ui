import { Image } from "expo-image";
import { Check } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FOODS, type Food } from "./data";
import { MainButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { avoid: string[]; onToggle: (id: string) => void; onSave: () => void };

const leaveOut = (count: number) => {
  if (count === 0) return "I eat everything";
  return count === 1 ? "Leave this one out" : `Leave these ${count} out`;
};

export function Allergies({ avoid, onToggle, onSave }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(width * 0.092, height * 0.05);
  const bottom = Math.max(insets.bottom, 14);
  // Three rows share what the title and the button leave free; short phones scroll.
  const tile = Math.max(128, (height - insets.top - title * 2.4 - bottom - 136) / 3);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={[styles.body, { paddingTop: insets.top + 16 }]}>
        <Text
          role="heading"
          maxFontSizeMultiplier={1.2}
          style={[styles.title, { fontSize: title, lineHeight: title * 1.2 }]}
        >
          {"Is there anything\nyou can’t eat?"}
        </Text>
        <View style={styles.grid}>
          {FOODS.map((food) => (
            <Tile
              key={food.id}
              food={food}
              height={tile}
              on={avoid.includes(food.id)}
              onPress={() => onToggle(food.id)}
            />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: bottom }]}>
        <MainButton word={leaveOut(avoid.length)} onPress={onSave} />
      </View>
    </View>
  );
}

type TileProps = { food: Food; height: number; on: boolean; onPress: () => void };

/** Mint: goes in the bag. Navy with a tick: stays out of it. */
function Tile({ food, height, on, onPress }: TileProps) {
  return (
    <Pressable
      role="checkbox"
      aria-checked={on}
      aria-label={`I can't eat ${food.name.toLowerCase()}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        { height },
        on && styles.tileOn,
        pressed && { opacity: 0.85 },
      ]}
    >
      <Image source={food.picture} alt="" contentFit="contain" style={styles.picture} />
      <View style={styles.label}>
        <Text maxFontSizeMultiplier={1.2} style={[styles.name, on && { color: colors.onNavy }]}>
          {food.name}
        </Text>
        <View style={[styles.box, on && styles.boxOn]}>
          {on && <Check size={17} strokeWidth={3} color={colors.navy} />}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  body: { flexGrow: 1, paddingHorizontal: 16, paddingBottom: 4 },
  title: {
    ...tight,
    paddingHorizontal: 6,
    fontFamily: fonts.bold,
    letterSpacing: -1,
    color: colors.navy,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 20 },
  tile: {
    flexGrow: 1,
    flexBasis: "45%",
    padding: 14,
    backgroundColor: colors.mint,
    borderRadius: 22,
  },
  tileOn: { backgroundColor: colors.navy },
  picture: { flex: 1, marginBottom: 8 },
  label: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  name: { ...tight, fontFamily: fonts.medium, fontSize: 17, lineHeight: 24, color: colors.navy },
  box: { width: 28, height: 28, borderWidth: 2, borderColor: "#6F9C8B", borderRadius: 9 },
  boxOn: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
    backgroundColor: colors.mint,
  },
  foot: { paddingTop: 12, paddingHorizontal: 16 },
});
