import { Image } from "expo-image";
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { EDGES, PITCHES, type Pitch, SITE } from "./data";
import { Back, Button } from "./parts";
import { Sun } from "./sun";
import { colors, fonts, tight } from "./theme";

const VIEWS = {
  tarn: require("./pictures/tarn.webp"),
  forest: require("./pictures/forest.webp"),
  moor: require("./pictures/moor.webp"),
};

/** The pitch beside yours: who is there, or what. */
function beside(pitch: Pitch, step: -1 | 1) {
  const edge = EDGES[`${step < 0 ? "before" : "after"}${pitch.number}`];
  if (edge) return { name: edge, words: "", green: true };
  const other = PITCHES.find((one) => one.number === pitch.number + step);
  return { name: String(other?.number ?? ""), words: other?.guest ?? "Still free", green: false };
}

export function PitchPage({
  pitch,
  onBook,
  onBack,
}: {
  pitch: Pitch;
  onBook: () => void;
  onBack: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const title = Math.min(width * 0.155, 64);
  const [wide, deep] = pitch.size;
  // The drawing keeps the true shape of the pitch.
  const plot = Math.min(width * 0.44, 190);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <View style={{ height: Math.max(190, height * 0.34) }}>
          <Image
            source={VIEWS[pitch.view]}
            alt=""
            contentFit="cover"
            transition={150}
            style={StyleSheet.absoluteFill}
          />
          <View style={{ paddingTop: insets.top + 8, paddingLeft: 20 }}>
            <Back onPress={onBack} />
          </View>
        </View>
        <View style={styles.body}>
          <View style={styles.top}>
            <Text
              role="heading"
              maxFontSizeMultiplier={1.05}
              style={[styles.title, { fontSize: title, lineHeight: title * 1.08 }]}
            >
              Pitch {pitch.number}
            </Text>
            <Text maxFontSizeMultiplier={1.15} style={styles.price}>
              €{pitch.price}
              <Text style={styles.night}> a night</Text>
            </Text>
          </View>
          <Text maxFontSizeMultiplier={1.25} style={styles.words}>
            {pitch.words}
          </Text>
          <Sun sun={pitch.sun} />
        </View>
        {/* Yours in the middle, the neighbours cut off by the edges of the phone. */}
        <View style={styles.row}>
          <Beside {...beside(pitch, -1)} />
          <View style={[styles.mine, { width: plot, height: (plot * deep) / wide }]}>
            <Text maxFontSizeMultiplier={1.1} style={styles.size}>
              {wide} x {deep} m
            </Text>
          </View>
          <Beside {...beside(pitch, 1)} />
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 16) }]}>
        <Button
          word={`Book ${SITE.nights} nights, €${SITE.nights * pitch.price}`}
          onPress={onBook}
        />
      </View>
    </View>
  );
}

function Beside({ name, words, green }: { name: string; words: string; green: boolean }) {
  return (
    <View style={[styles.beside, green && { backgroundColor: colors.tree }]}>
      <Text
        maxFontSizeMultiplier={1.1}
        style={[styles.besideName, green && { fontSize: 18, color: colors.paper }]}
      >
        {name}
      </Text>
      {words !== "" && (
        <Text maxFontSizeMultiplier={1.1} style={styles.besideWords}>
          {words}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  body: { paddingHorizontal: 20, paddingTop: 18 },
  top: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    columnGap: 12,
  },
  title: { ...tight, fontFamily: fonts.strong, letterSpacing: -2, color: colors.pine },
  price: { ...tight, fontFamily: fonts.strong, fontSize: 26, color: colors.pine },
  night: { fontFamily: fonts.body, fontSize: 16, color: colors.muted },
  words: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 25, color: colors.muted },
  row: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 18,
    paddingVertical: 14,
    backgroundColor: colors.grass,
  },
  mine: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.orange,
    borderRadius: 6,
  },
  size: { ...tight, fontFamily: fonts.strong, fontSize: 24, color: colors.pine },
  beside: {
    flex: 1,
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    backgroundColor: colors.grassDeep,
  },
  besideName: { ...tight, fontFamily: fonts.strong, fontSize: 24, color: colors.pine },
  besideWords: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 19,
    textAlign: "center",
    color: colors.pine,
  },
  foot: { paddingTop: 12, paddingHorizontal: 20, backgroundColor: colors.paper },
});
