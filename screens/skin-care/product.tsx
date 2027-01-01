import { Image } from "expo-image";
import { ArrowLeft } from "lucide-react-native";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { dateOf, leftInWords, type Product, TODAY } from "./data";
import { Level } from "./level";
import { Bottle, Button, IconButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { one: Product; onChange: (one: Product) => void; onBack: () => void };

/** One bottle: how much is left, since when it is open, until when it keeps. */
export function ProductPage({ one, onChange, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { picture } = one;
  const wall = Math.max(height * 0.5, 300);

  // Flat jars are shown by width, bottles by height. They all stand near the bottom of the wall.
  const big =
    picture.kind === "cutout"
      ? Math.min(wall - insets.top - 50, (width * 0.78) / picture.ratio)
      : 0;
  const ground = wall - 22;
  const top = picture.kind === "cutout" ? ground - big * picture.foot : 0;
  const tall = picture.kind === "cutout" ? big : wall;
  const [full, empty] = picture.inside.map((part) => top + part * tall);

  return (
    <View style={styles.page}>
      <ScrollView bounces={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Level
          height={wall}
          full={full ?? 0}
          empty={empty ?? wall}
          left={one.left}
          onLeft={(left) => onChange({ ...one, left })}
        >
          <View style={[StyleSheet.absoluteFill, styles.wall]}>
            {picture.kind === "photo" ? (
              <Image
                source={picture.source}
                alt=""
                contentFit="cover"
                style={StyleSheet.absoluteFill}
              />
            ) : (
              <>
                <View style={[styles.bottle, { top }]}>
                  <Bottle picture={picture} height={big} />
                </View>
                <View style={[styles.plank, { top: ground }]} />
              </>
            )}
          </View>
        </Level>
        <View style={styles.words}>
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.name}>
            {one.name}
          </Text>
          <Text aria-live="polite" maxFontSizeMultiplier={1.3} style={styles.left}>
            {leftInWords(one.left)}
          </Text>
          <Row name="Size" value={one.size} />
          <Row name="Opened" value={dateOf(one.opened)} />
          <Row name="Good until" value={dateOf(one.opened, one.months)} />
        </View>
      </ScrollView>
      <View style={[styles.back, { top: insets.top + 4 }]}>
        <IconButton icon={ArrowLeft} label="Back to the shelf" onPress={onBack} />
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <Button
          plain
          label="I opened a new one"
          onPress={() => onChange({ ...one, left: 100, opened: TODAY })}
        />
      </View>
    </View>
  );
}

function Row({ name, value }: { name: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text maxFontSizeMultiplier={1.3} style={styles.rowName}>
        {name}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.value}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  wall: { overflow: "hidden", backgroundColor: colors.wall },
  bottle: { position: "absolute", left: 0, right: 0 },
  plank: { position: "absolute", left: 0, right: 0, bottom: 0, backgroundColor: colors.white },
  back: {
    position: "absolute",
    left: 16,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.72)",
  },
  words: { paddingHorizontal: 24, paddingTop: 12 },
  name: { ...tight, fontFamily: fonts.light, fontSize: 38, lineHeight: 46, color: colors.ink },
  left: {
    ...tight,
    paddingBottom: 18,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 25,
    color: colors.amber,
  },
  row: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  rowName: { ...tight, fontFamily: fonts.body, fontSize: 18, color: colors.muted },
  value: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  foot: { paddingHorizontal: 24, paddingTop: 10 },
});
