import { ArrowLeft } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CAP_SHAPE, Cap } from "./cap";
import { type CapDesign, look, SIZES, WORD_PRICE } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  design: CapDesign;
  onSize: (size: string) => void;
  onAgain: () => void;
  onBack: () => void;
};

/** The finished cap, what it costs and why, and the size of your head. */
export function Yours({ design, onSize, onAgain, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [ordered, setOrdered] = useState(false);
  const { cloth, dye, plain, total } = look(design);
  const block = Math.min(width * 0.8, height * (height < 640 ? 0.28 : 0.37));
  const size = Math.min(width * 0.112, 48);

  // It is put down on the table once, when the page opens.
  const still = useReducedMotion();
  const down = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    down.set(still ? 1 : withSpring(1, { stiffness: 170, damping: 13 }));
  }, [still, down]);
  const put = useAnimatedStyle(() => ({
    transform: [{ translateY: (down.get() - 1) * 46 }, { rotate: `${(down.get() - 1) * 5}deg` }],
  }));

  return (
    <View style={[styles.page, { paddingTop: insets.top + 2 }]}>
      <Pressable
        role="button"
        aria-label="Back to the choices"
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && { opacity: 0.5 }]}
      >
        <ArrowLeft size={26} color={colors.white} />
      </Pressable>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text
          role="heading"
          aria-live="polite"
          maxFontSizeMultiplier={1.15}
          style={[styles.title, { fontSize: size, lineHeight: size * 1.1 }]}
        >
          {ordered ? "It is on\nour table" : "One cap,\nall yours"}
        </Text>

        <View style={[styles.block, { height: block, backgroundColor: dye.ground }]}>
          <Animated.View style={put}>
            <Cap
              cloth={cloth}
              dye={dye}
              word={design.word}
              width={Math.min(width * 0.92, (block * 0.86) / CAP_SHAPE)}
            />
          </Animated.View>
        </View>

        <View style={styles.bill}>
          <Row name={`${dye.name} ${cloth.name.toLowerCase()} cap`} price={plain} />
          {design.word !== "" && <Row name={`${design.word} in thread`} price={WORD_PRICE} />}
        </View>

        {ordered ? (
          <Text style={styles.note}>
            {`We sew it in size ${design.size}. That takes about six days, then it is on its way.`}
          </Text>
        ) : (
          <View role="radiogroup" aria-label="Size in centimetres" style={styles.sizes}>
            {SIZES.map((item) => {
              const on = item === design.size;
              return (
                <Pressable
                  key={item}
                  role="radio"
                  aria-checked={on}
                  aria-label={`${item} centimetres`}
                  onPress={() => onSize(item)}
                  style={[styles.size, on && styles.sizeOn]}
                >
                  <Text
                    maxFontSizeMultiplier={1.15}
                    style={[styles.sizeText, on && { color: colors.ink }]}
                  >
                    {`${item} cm`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>

      <Pressable
        role="button"
        onPress={ordered ? onAgain : () => setOrdered(true)}
        style={({ pressed }) => [
          { backgroundColor: dye.ground, paddingBottom: Math.max(insets.bottom - 16, 0) },
          pressed && { opacity: 0.85 },
        ]}
      >
        <Text maxFontSizeMultiplier={1.3} style={[styles.orderText, { color: dye.onGround }]}>
          {ordered ? "Make another one" : `Order it for $${total}`}
        </Text>
      </Pressable>
    </View>
  );
}

function Row({ name, price }: { name: string; price: number }) {
  return (
    <View style={styles.row}>
      <Text maxFontSizeMultiplier={1.3} style={styles.name}>
        {name}
      </Text>
      <Text maxFontSizeMultiplier={1.3} style={styles.name}>{`$${price}`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  back: { width: 48, height: 48, marginLeft: 8, alignItems: "center", justifyContent: "center" },
  scroll: { flexGrow: 1 },
  title: {
    ...tight,
    paddingHorizontal: 20,
    marginBottom: 18,
    fontFamily: fonts.heavy,
    letterSpacing: -1.2,
    color: colors.white,
  },
  block: { alignItems: "center", justifyContent: "center" },
  bill: { paddingHorizontal: 20, paddingTop: 18, gap: 6 },
  row: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  name: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 25, color: colors.white },
  sizes: { flexDirection: "row", gap: 8, paddingHorizontal: 20, paddingVertical: 18 },
  size: {
    flex: 1,
    minHeight: 50,
    borderRadius: 25,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: "center",
    justifyContent: "center",
  },
  sizeOn: { backgroundColor: colors.white, borderColor: colors.white },
  sizeText: { ...tight, fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, color: colors.white },
  note: {
    ...tight,
    paddingHorizontal: 20,
    paddingVertical: 18,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 25,
    color: colors.onNight,
  },
  orderText: {
    ...tight,
    paddingVertical: 21,
    textAlign: "center",
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 24,
  },
});
