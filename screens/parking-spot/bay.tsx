import { ArrowLeft } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { bayName, euros, type Park, type Spot } from "./data";
import { Level } from "./level";
import { BigButton, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  park: Park;
  spot: Spot;
  /** The car already stands here and you are looking for it. */
  finding: boolean;
  onSpot: (spot: Spot) => void;
  onNext: () => void;
  onBack: () => void;
};

export function BayPage({ park, spot, finding, onSpot, onNext, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const bays = park.levels[spot.level] ?? "";
  const free = [...bays].filter((bay) => bay === ".").length;
  const lot = Math.max(330, height - insets.top - Math.max(insets.bottom, 14) - 232);

  return (
    <View style={[styles.page, { paddingTop: insets.top + 8 }]}>
      <View style={styles.head}>
        <IconButton icon={ArrowLeft} label="Back" onPress={onBack} />
        <View style={styles.titles}>
          <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
            {park.name}
          </Text>
        </View>
      </View>

      <View style={styles.levels}>
        <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.free}>
          {finding ? `Your car is on level ${spot.level + 1}` : `${free} free on level`}
        </Text>
        {!finding &&
          park.levels.map((bayRow, level) => (
            <Pressable
              key={`${park.id} ${bayRow}`}
              role="radio"
              aria-checked={level === spot.level}
              aria-label={`Level ${level + 1}`}
              onPress={() => level !== spot.level && onSpot({ park: park.id, level })}
              style={({ pressed }) => [
                styles.level,
                level === spot.level && { backgroundColor: colors.yellow },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text
                maxFontSizeMultiplier={1.1}
                style={[styles.levelWord, level === spot.level && { color: colors.ink }]}
              >
                {level + 1}
              </Text>
            </Pressable>
          ))}
      </View>

      <ScrollView style={styles.scroll}>
        <Level
          key={spot.level}
          width={width}
          height={lot}
          bays={bays}
          mine={spot.bay}
          onBay={finding ? undefined : (bay) => onSpot({ ...spot, bay })}
        />
      </ScrollView>

      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        {spot.bay !== undefined && (
          <View aria-live="polite" style={styles.chosen}>
            <Text maxFontSizeMultiplier={1.1} style={styles.bay}>
              {bayName(spot.bay)}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.price}>
              {finding ? `Level ${spot.level + 1}` : `${euros(park.price)} / h`}
            </Text>
          </View>
        )}
        <BigButton
          word={
            finding ? "Back to the time" : spot.bay === undefined ? "Pick a free bay" : "Park here"
          }
          off={spot.bay === undefined}
          onPress={finding ? onBack : onNext}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.asphaltDeep },
  head: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 20 },
  titles: { flex: 1 },
  title: {
    ...tight,
    fontFamily: fonts.road,
    fontSize: 36,
    lineHeight: 42,
    color: colors.white,
  },
  levels: {
    height: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 20,
  },
  free: { ...tight, flex: 1, fontFamily: fonts.body, fontSize: 18, color: colors.onDarkMuted },
  level: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.asphalt,
    borderRadius: 8,
  },
  levelWord: { ...tight, fontFamily: fonts.road, fontSize: 25, color: colors.white },
  scroll: { flex: 1 },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
    paddingTop: 14,
    paddingHorizontal: 20,
  },
  chosen: { minWidth: 88 },
  bay: { ...tight, fontFamily: fonts.road, fontSize: 40, lineHeight: 42, color: colors.white },
  price: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.onDarkMuted },
});
