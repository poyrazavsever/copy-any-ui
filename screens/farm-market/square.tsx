import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { Booth } from "./booth";
import { type Basket, euro, SQUARE, STALLS, type Stall, stops, total } from "./data";
import { Bag, Button } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  basket: Basket;
  picked: Stall;
  onPick: (id: string) => void;
  onStall: () => void;
  onBasket: () => void;
};

/** In at the bottom, once around past every stall, and out again. */
const WAY =
  "M152 440V318Q152 308 142 308H122Q112 308 112 298V122Q112 112 122 112H238Q248 112 248 122V298Q248 308 238 308H218Q208 308 208 318V440";
/** The nearest point of the way for each stall, as it stands. */
const near = ({ x, y, turn }: Stall["place"]) => {
  if (turn === -90) return { x: 112, y };
  if (turn === 90) return { x: 248, y };
  if (turn === 180) return { x: x < 180 ? 130 : 230, y: 308 };
  return { x: Math.max(122, Math.min(238, x)), y: 112 };
};

/** The market from above. Nine awnings; the one you pick rolls back. */
export function Square({ basket, picked, onPick, onStall, onBasket }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const wide = Math.min(
    width - 24,
    (Math.max(height - insets.top - insets.bottom - 232, 300) * SQUARE.width) / SQUARE.height,
  );
  const scale = wide / SQUARE.width;
  /** Short phones keep the height for the square. */
  const low = height < 700;
  const list = stops(basket);

  return (
    <View style={[styles.page, { paddingTop: insets.top + 10 }]}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.head}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.title, { fontSize: low ? 32 : Math.min(46, width * 0.112) }]}
          >
            {low ? "Saturday" : "Saturday\nmarket"}
          </Text>
          <Bag word={euro(total(basket))} onPress={onBasket} />
        </View>
        <View
          role="radiogroup"
          aria-label="Stalls"
          style={[styles.square, { width: wide, height: SQUARE.height * scale }]}
        >
          <Svg
            aria-hidden
            width={wide}
            height={SQUARE.height * scale}
            viewBox={`0 0 ${SQUARE.width} ${SQUARE.height}`}
            style={StyleSheet.absoluteFill}
          >
            <Path d={WAY} fill="none" stroke={colors.white} strokeWidth={20} />
            {list.map(({ stall }) => {
              const at = near(stall.place);
              return <Circle key={stall.id} cx={at.x} cy={at.y} r={7} fill={colors.aubergine} />;
            })}
          </Svg>
          {STALLS.map((stall) => (
            <Booth
              key={stall.id}
              stall={stall}
              scale={scale}
              open={stall.id === picked.id}
              onPick={() => onPick(stall.id)}
            />
          ))}
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) }]}>
        <View aria-live="polite">
          <Text maxFontSizeMultiplier={1.1} style={styles.name}>
            {picked.name}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.goods}>
            {picked.goods.map((one) => one.name).join(", ")}
          </Text>
        </View>
        <Button word="Go to this stall" onPress={onStall} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  scroll: { flexGrow: 1, justifyContent: "space-evenly" },
  head: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  title: {
    ...tight,
    letterSpacing: -1.4,
    fontFamily: fonts.big,

    lineHeight: 47,
    color: colors.aubergine,
  },

  square: {
    alignSelf: "center",
    overflow: "hidden",
    borderRadius: 14,
    backgroundColor: colors.stone,
  },
  foot: { gap: 12, paddingHorizontal: 20, paddingTop: 12 },
  name: {
    ...tight,
    letterSpacing: -0.6,
    fontFamily: fonts.strong,
    fontSize: 27,
    lineHeight: 33,
    color: colors.aubergine,
  },
  goods: { ...tight, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.muted },
});
