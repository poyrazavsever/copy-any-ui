import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { VESSELS, type Vessel } from "./data";
import { OrderLink } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = { count: number; onOpen: (vessel: string) => void; onOrder: () => void };

/** One vessel per view. The next colour shows at the bottom, so you know there is more. */
export function Shop({ count, onOpen, onOrder }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const scroll = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scroll.set(event.contentOffset.y);
  });
  const view = height - insets.bottom - 40;

  return (
    <View style={styles.page}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        pagingEnabled
        snapToOffsets={VESSELS.map((_, index) => index * view)}
        decelerationRate="fast"
      >
        {VESSELS.map((vessel, index) => (
          <Stand
            key={vessel.id}
            vessel={vessel}
            scroll={scroll}
            at={index * view}
            height={index === VESSELS.length - 1 ? height : view}
            view={view}
            onOpen={() => onOpen(vessel.id)}
          />
        ))}
      </Animated.ScrollView>
      <View style={[styles.top, { top: insets.top + 2 }]}>
        <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.shop}>
          Low Kiln
        </Text>
        <OrderLink count={count} onPress={onOrder} />
      </View>
    </View>
  );
}

type StandProps = {
  vessel: Vessel;
  scroll: SharedValue<number>;
  at: number;
  height: number;
  view: number;
  onOpen: () => void;
};

function Stand({ vessel, scroll, at, height, view, onOpen }: StandProps) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const still = useReducedMotion();
  // The next vessel looks over the edge a little, and settles as its page arrives.
  const lag = useAnimatedStyle(() => ({
    transform: [{ translateY: still ? 0 : Math.min(scroll.get() - at, 0) * 0.13 }],
  }));
  const size = Math.min(width * 0.15, view * 0.09);

  return (
    <Pressable
      role="button"
      aria-label={`${vessel.name.join(" ")}, from $${vessel.sizes[0].price}`}
      onPress={onOpen}
      style={[
        styles.stand,
        { height, backgroundColor: vessel.ground, paddingTop: insets.top + 62 },
        { paddingBottom: 26 + height - view },
      ]}
    >
      <Animated.View style={[styles.room, lag]}>
        <Image source={vessel.picture} alt="" contentFit="contain" style={styles.picture} />
      </Animated.View>
      <View style={styles.foot}>
        <Text
          maxFontSizeMultiplier={1.15}
          style={[styles.name, { fontSize: size, lineHeight: size * 1.02 }]}
        >
          {`${vessel.name[0]}\n`}
          <Text style={styles.italic}>{vessel.name[1]}</Text>
        </Text>
        <Text maxFontSizeMultiplier={1.3} style={styles.price}>
          {`from $${vessel.sizes[0].price}`}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  top: {
    position: "absolute",
    left: 22,
    right: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  shop: { ...tight, fontFamily: fonts.strong, fontSize: 21, color: colors.plum },
  stand: { overflow: "hidden" },
  room: { flex: 1, marginHorizontal: 28 },
  picture: { flex: 1 },
  foot: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 22,
    paddingTop: 26,
  },
  name: { ...tight, flexShrink: 1, fontFamily: fonts.light, letterSpacing: -1, color: colors.plum },
  italic: { fontFamily: fonts.italic },
  price: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 20,
    lineHeight: 30,
    color: colors.plum,
  },
});
