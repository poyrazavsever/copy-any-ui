import { ArrowRight, Droplet, TreePine, Waves } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { PITCHES, type Pitch, SITE, type Want } from "./data";
import { SiteMap } from "./map";
import { Toggle } from "./parts";
import { suits, toTap } from "./plan";
import { colors, fonts, tight } from "./theme";

const WANTS = [
  { id: "shade", word: "Shade", icon: TreePine },
  { id: "tap", word: "Tap", icon: Droplet },
  { id: "lake", word: "Lake", icon: Waves },
] as const;

type Props = {
  pitch: Pitch;
  wants: Want[];
  onWants: (wants: Want[]) => void;
  onPick: (number: number) => void;
  onOpen: () => void;
  onPack: () => void;
};

export function Site({ pitch, wants, onWants, onPick, onOpen, onPack }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const count = PITCHES.filter((one) => !one.guest && suits(one, wants)).length;
  const title = Math.min(width * 0.118, 50);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <View style={[styles.head, { paddingTop: insets.top + 10 }]}>
          <View style={styles.words}>
            <Text
              role="heading"
              aria-live="polite"
              maxFontSizeMultiplier={1.1}
              style={[styles.title, { fontSize: title, lineHeight: title * 1.08 }]}
            >
              {wants.length === 0
                ? `${count} free`
                : count === 1
                  ? "1 fits"
                  : `${count || "None"} fit`}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.sub}>
              {SITE.name}, {SITE.dates}
            </Text>
          </View>
          <Pressable
            role="button"
            onPress={onPack}
            style={({ pressed }) => [styles.pack, pressed && { opacity: 0.6 }]}
          >
            <Text maxFontSizeMultiplier={1.1} style={styles.packWord}>
              Pack list
            </Text>
          </Pressable>
        </View>
        <SiteMap width={width} wants={wants} picked={pitch.number} onPick={onPick} />
        {/* The switches lie on the lake, where the map has nothing else to show. */}
        <View style={styles.lake}>
          {WANTS.map(({ id, word, icon }) => (
            <Toggle
              key={id}
              word={word}
              icon={icon}
              on={wants.includes(id)}
              onPress={() =>
                onWants(wants.includes(id) ? wants.filter((one) => one !== id) : [...wants, id])
              }
            />
          ))}
        </View>
      </ScrollView>
      <Pressable
        role="button"
        aria-label={`See pitch ${pitch.number}`}
        onPress={onOpen}
        style={({ pressed }) => [
          styles.foot,
          { paddingBottom: Math.max(insets.bottom, 14) },
          pressed && { backgroundColor: colors.pineSoft },
        ]}
      >
        <Text maxFontSizeMultiplier={1.05} style={styles.number}>
          {pitch.number}
        </Text>
        <View style={styles.words}>
          <Text maxFontSizeMultiplier={1.15} style={styles.price}>
            €{pitch.price} a night
          </Text>
          <Text maxFontSizeMultiplier={1.15} style={styles.fact}>
            {pitch.size.join(" by ")} m, tap {toTap(pitch)} m away
          </Text>
        </View>
        <View style={styles.arrow}>
          <ArrowRight size={26} strokeWidth={2.6} color={colors.pine} />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.grass },
  // Lies over the map, so the tops of the trees do not cover the words.
  head: {
    zIndex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingHorizontal: 20,
    paddingBottom: 6,
    backgroundColor: colors.grass,
  },
  words: { flex: 1 },
  title: { ...tight, fontFamily: fonts.strong, letterSpacing: -1.6, color: colors.pine },
  sub: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.pine },
  pack: {
    minHeight: 46,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderWidth: 2,
    borderColor: colors.pine,
    borderRadius: 6,
  },
  packWord: { ...tight, fontFamily: fonts.strong, fontSize: 16, color: colors.pine },
  lake: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: -32,
    paddingHorizontal: 20,
    paddingBottom: 14,
    backgroundColor: colors.lake,
  },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingTop: 14,
    paddingHorizontal: 20,
    backgroundColor: colors.pine,
  },
  number: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 56,
    letterSpacing: -2,
    color: colors.orange,
  },
  price: { ...tight, fontFamily: fonts.strong, fontSize: 20, lineHeight: 26, color: colors.paper },
  fact: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 21,
    color: colors.onPineMuted,
  },
  arrow: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.orange,
    borderRadius: 6,
  },
});
