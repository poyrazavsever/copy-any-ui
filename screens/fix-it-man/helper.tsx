import { Image } from "expo-image";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Broken, euros, HELPERS, type Helper } from "./data";
import { Back, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  broken: Broken;
  helper: Helper;
  onHelper: (id: string) => void;
  onBook: () => void;
  onBack: () => void;
};

export function HelperPage({ broken, helper, onHelper, onBook, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const high = Math.max(232, Math.min(height * 0.46, height - insets.bottom - 392));

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
        <View
          role="radiogroup"
          aria-label="Who comes"
          style={[styles.people, { height: high, backgroundColor: colors.trim }]}
        >
          {HELPERS.map((one) => (
            <Person
              key={one.id}
              helper={one}
              on={one.id === helper.id}
              width={width}
              height={high}
              top={insets.top}
              onPress={() => onHelper(one.id)}
            />
          ))}
        </View>
        <View style={[styles.back, { top: insets.top + 8 }]}>
          <Back onPress={onBack} />
        </View>

        <View style={styles.side}>
          <View style={styles.row}>
            <View style={styles.fill}>
              <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.name}>
                {helper.name}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.plain}>
                {helper.trade}
              </Text>
            </View>
            <View style={styles.right}>
              <Text maxFontSizeMultiplier={1.15} style={styles.name}>
                {euros(helper.firstHour)}
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.plain}>
                first hour
              </Text>
            </View>
          </View>

          <View style={styles.brings}>
            <Text maxFontSizeMultiplier={1.15} style={styles.title}>
              {`${helper.name} brings`}
            </Text>
            {broken.tools.map((tool) => (
              <View key={tool} style={styles.tool}>
                <View style={styles.mark} />
                <Text maxFontSizeMultiplier={1.2} style={styles.toolWord}>
                  {tool}
                </Text>
              </View>
            ))}
          </View>
          <Text maxFontSizeMultiplier={1.2} style={styles.plain}>
            {`After that ${euros(helper.nextHour)} an hour, and parts.`}
          </Text>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <Button word={`Book ${helper.day.toLowerCase()}, ${helper.hour}`} onPress={onBook} />
      </View>
    </View>
  );
}

type PersonProps = {
  helper: Helper;
  on: boolean;
  width: number;
  height: number;
  /** Room for the back button above the faces starts here. */
  top: number;
  onPress: () => void;
};

/** The one you picked gets more room and the orange wall. */
function Person({ helper, on, width, height, top, onPress }: PersonProps) {
  const still = useReducedMotion();
  const wide = width * (on ? 0.62 : 0.38);
  const room = useAnimatedStyle(() => ({
    width: still ? wide : withTiming(wide, { duration: 260 }),
  }));
  const size = Math.min(width * 0.74, height - top - 60);

  return (
    <Animated.View style={[styles.person, on && { backgroundColor: colors.orange }, room]}>
      <Pressable
        role="radio"
        aria-label={`${helper.name}, ${helper.day} ${helper.hour}`}
        aria-checked={on}
        onPress={onPress}
        style={styles.fill}
      >
        <Image
          source={helper.picture}
          contentFit="contain"
          contentPosition="bottom"
          alt=""
          style={[styles.face, { width: size, height: size, marginLeft: -size / 2 }]}
        />
        <View style={[styles.when, on && { backgroundColor: colors.brown }]}>
          <Text
            maxFontSizeMultiplier={1.1}
            style={[styles.whenWord, on && { color: colors.white }]}
          >
            {`${helper.day} ${helper.hour}`}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  people: { flexDirection: "row", overflow: "hidden" },
  person: { height: "100%", overflow: "hidden" },
  fill: { flex: 1 },
  face: { position: "absolute", bottom: 0, left: "50%" },
  when: {
    position: "absolute",
    bottom: 0,
    left: 0,
    minHeight: 34,
    justifyContent: "center",
    paddingHorizontal: 9,
    backgroundColor: colors.white,
  },
  whenWord: { ...tight, fontFamily: fonts.strong, fontSize: 14, color: colors.ink },
  back: { position: "absolute", left: 16 },
  side: { paddingTop: 18, paddingHorizontal: 20 },
  row: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  right: { alignItems: "flex-end" },
  name: { ...tight, fontFamily: fonts.head, fontSize: 46, lineHeight: 50, color: colors.ink },
  plain: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 21, color: colors.muted },
  title: { ...tight, fontFamily: fonts.head, fontSize: 25, lineHeight: 30, color: colors.ink },
  brings: { marginTop: 14, marginBottom: 10, gap: 5 },
  tool: { flexDirection: "row", alignItems: "center", gap: 12 },
  mark: { width: 10, height: 10, backgroundColor: colors.orange },
  toolWord: {
    ...tight,
    flex: 1,
    fontFamily: fonts.strong,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink,
  },
  foot: { paddingTop: 10, paddingHorizontal: 20 },
});
