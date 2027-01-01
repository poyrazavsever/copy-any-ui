import { StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeOut,
  LinearTransition,
  SlideInDown,
  SlideOutUp,
  useReducedMotion,
} from "react-native-reanimated";
import Svg, { Rect } from "react-native-svg";
import { barsOf, clock, type Happening } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  event: Happening;
  /** Whose tickets these are; the first lies on top. */
  names: string[];
  barHeight: number;
};

/** How much of each ticket behind looks out at the top. */
const PEEK = 46;

/** Your ticket, with your friends' tickets sliding in behind it. */
export function Stub({ event, names, barHeight }: Props) {
  const still = useReducedMotion();
  const [first = "You", ...behind] = names;
  const bars = barsOf(event.id + event.title);
  const total = bars.reduce((sum, width) => sum + width + 1.4, 0);
  let x = 0;

  return (
    <View>
      {behind.map((name, i) => (
        <Animated.View
          key={name}
          entering={still ? undefined : SlideInDown.springify().damping(17).stiffness(130)}
          exiting={still ? undefined : FadeOut.duration(160)}
          layout={still ? undefined : LinearTransition.duration(260)}
          style={[
            styles.ticket,
            styles.behind,
            { backgroundColor: i % 2 ? colors.lemon : colors.lemonDeep },
          ]}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.name}>
            {name}
          </Text>
        </Animated.View>
      ))}
      <Animated.View
        layout={still ? undefined : LinearTransition.duration(260)}
        exiting={still ? undefined : SlideOutUp.duration(260)}
        style={styles.ticket}
      >
        <View style={styles.top}>
          <Text maxFontSizeMultiplier={1.2} style={styles.name}>
            {first}
          </Text>
          <Text role="heading" maxFontSizeMultiplier={1.1} style={styles.title}>
            {event.title}
          </Text>
          <View style={styles.times}>
            <Time name="Doors" value={clock(event.doors)} />
            <Time name="Starts" value={clock(event.starts)} />
          </View>
          <Text style={styles.place}>
            {event.place}, {event.street}
          </Text>
        </View>

        <View style={styles.tear}>
          <View style={[styles.bite, { left: -BITE / 2 }]} />
          <View style={styles.dash} />
          <View style={[styles.bite, { right: -BITE / 2 }]} />
        </View>

        <View role="img" aria-label="Code for the door" style={styles.code}>
          <Svg
            width="100%"
            height={barHeight}
            viewBox={`0 0 ${total} 100`}
            preserveAspectRatio="none"
          >
            {bars.map((width, i) => {
              const from = x;
              x += width + 1.4;
              return (
                // biome-ignore lint/suspicious/noArrayIndexKey: bars never change places
                <Rect key={i} x={from} y={0} width={width} height={100} fill={colors.ink} />
              );
            })}
          </Svg>
        </View>
      </Animated.View>
    </View>
  );
}

function Time({ name, value }: { name: string; value: string }) {
  return (
    <View>
      <Text style={styles.small}>{name}</Text>
      <Text maxFontSizeMultiplier={1.1} style={styles.time}>
        {value}
      </Text>
    </View>
  );
}

const BITE = 26;

const styles = StyleSheet.create({
  ticket: { borderRadius: 10, backgroundColor: colors.lemon },
  // The next ticket covers all but the strip with the name.
  behind: {
    height: PEEK + 20,
    marginBottom: -20,
    marginHorizontal: 10,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  top: { paddingHorizontal: 20, paddingTop: 16 },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 17, lineHeight: 24, color: colors.ink },
  title: {
    ...tight,
    marginTop: 4,
    fontFamily: fonts.heavy,
    fontSize: 42,
    lineHeight: 44,
    letterSpacing: -1.5,
    color: colors.ink,
  },
  times: { flexDirection: "row", gap: 32, marginTop: 18 },
  small: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.ink },
  time: { ...tight, fontFamily: fonts.heavy, fontSize: 32, lineHeight: 38, color: colors.ink },
  place: {
    ...tight,
    marginTop: 10,
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
  },
  tear: { height: BITE, marginTop: 8, justifyContent: "center" },
  dash: { marginHorizontal: 22, borderTopWidth: 2, borderStyle: "dashed", borderColor: colors.ink },
  bite: {
    position: "absolute",
    width: BITE,
    height: BITE,
    borderRadius: BITE / 2,
    backgroundColor: colors.night,
  },
  code: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 20 },
});
