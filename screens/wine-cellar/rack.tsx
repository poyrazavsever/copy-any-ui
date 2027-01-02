import { ArrowRight } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { bottles, isReady, placesLeft, wineAt } from "./cellar";
import { Foot, Main } from "./parts";
import { Pulled } from "./pulled";
import { Shelf } from "./shelf";
import { colors, fonts, tight } from "./theme";

type Props = {
  slot: number;
  opened: number[];
  onPick: (slot: number) => void;
  onOpen: () => void;
  onTonight: () => void;
  onRefill: () => void;
};

/** Your wines from the front. Tap a cap and that bottle slides out. */
export function Rack({ slot, opened, onPick, onOpen, onTonight, onRefill }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const left = placesLeft(opened);
  const wine = left.includes(slot) ? wineAt(slot) : undefined;
  const ready = left.filter((place) => {
    const one = wineAt(place);
    return one && isReady(one);
  }).length;
  const size = Math.min(width * 0.145, height * 0.078, 62);
  // The bottom of the bottle stays outside the screen.
  const long = Math.min(width * 1.1, height * 0.6);

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.page, { paddingTop: insets.top + height * 0.014 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.head}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.15}
            style={[styles.title, { fontSize: size, lineHeight: size * 1.08 }]}
          >
            {bottles(left.length)}
          </Text>
          <Text maxFontSizeMultiplier={1.5} style={styles.note}>
            {ready} ready to drink, {left.length - ready} still too young
          </Text>
        </View>

        {wine && (
          <View>
            <View style={{ marginLeft: width - 22 - long }}>
              <Pulled slot={slot} long={long} />
            </View>
            <Pressable
              role="button"
              aria-label={`See ${wine.maker}, ${wine.grape}, ${wine.year}`}
              onPress={onOpen}
              style={({ pressed }) => [styles.name, pressed && { opacity: 0.6 }]}
            >
              <View style={styles.words}>
                <Text maxFontSizeMultiplier={1.3} style={styles.maker}>
                  {wine.maker}
                </Text>
                <Text maxFontSizeMultiplier={1.5} style={styles.note}>
                  {wine.grape}, {wine.year}
                </Text>
              </View>
              <ArrowRight size={25} strokeWidth={1.6} color={colors.ink} />
            </Pressable>
          </View>
        )}

        <Shelf slot={slot} opened={opened} onPick={onPick} />
      </ScrollView>
      <Foot>
        {wine ? (
          <Main label="Match a dinner" onPress={onTonight} />
        ) : (
          <Main label="Fill the rack again" onPress={onRefill} />
        )}
      </Foot>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  page: { flexGrow: 1, justifyContent: "space-between", gap: 10 },
  head: { paddingHorizontal: 24 },
  title: { ...tight, fontFamily: fonts.thin, letterSpacing: -1.5, color: colors.ink },
  note: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.quiet },
  name: {
    minHeight: 56,
    marginTop: 8,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  words: { flex: 1 },
  maker: { ...tight, fontFamily: fonts.title, fontSize: 27, lineHeight: 33, color: colors.ink },
});
