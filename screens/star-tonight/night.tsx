import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, Path } from "react-native-svg";
import { Clouds } from "./clouds";
import { clock, NIGHT } from "./sky";
import { fonts, tight, useLook } from "./theme";

/** From the end of astronomical twilight to its return: the sun is more than 18 degrees down. */
const DARK = { from: 18 * 60 + 36, to: 30 * 60 + 19 };
const MOON = { lit: 3, sets: 18 * 60 + 16 };
/** Cloud in percent for every hour from 18:00 to 6:00, a sample forecast. */
const CLOUD = [70, 55, 35, 15, 5, 5, 10, 25, 45, 60, 80, 95, 100];
const CLEAR = 20;
const clear = CLOUD.flatMap((cloud, hour) => (cloud < CLEAR ? [hour] : []));

type Props = {
  minute: number;
  onMinute: (minute: number) => void;
  red: boolean;
  onRed: (red: boolean) => void;
};

export function NightPage({ minute, onMinute, red, onRed }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const look = useLook();
  const title = Math.min(width * 0.128, height * 0.075, 54);
  const tall = Math.max(150, height * 0.27);
  const now = Math.min(CLOUD.length - 1, Math.round((minute - NIGHT.first) / 60));
  const hour = (index: number) => NIGHT.first + index * 60;

  return (
    <ScrollView
      contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top + 18, paddingBottom: 18 }}
      bounces={false}
    >
      <Text
        role="heading"
        maxFontSizeMultiplier={1}
        style={[styles.title, { fontSize: title, lineHeight: title * 1.14, color: look.ice }]}
      >
        Dark from {clock(DARK.from)}
        {"\n"}to {clock(DARK.to)}
      </Text>
      <Text
        aria-live="polite"
        maxFontSizeMultiplier={1.2}
        style={[styles.sub, { color: look.muted }]}
      >
        {clock(hour(now))}, {CLOUD[now]}% cloud. Clearest from {clock(hour(clear[0] ?? 0))} to{" "}
        {clock(hour(clear.at(-1) ?? 0))}.
      </Text>
      <View style={styles.grow}>
        <Clouds
          cloud={CLOUD}
          now={now}
          width={width - 44}
          height={tall}
          first={NIGHT.first}
          onPick={(index) => onMinute(hour(index))}
        />
      </View>
      <View style={styles.row}>
        <Crescent />
        <View style={styles.flex}>
          <Text maxFontSizeMultiplier={1.2} style={[styles.name, { color: look.ice }]}>
            Moon sets at {clock(MOON.sets)}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={[styles.note, { color: look.muted }]}>
            {MOON.lit}% lit, gone before it is dark
          </Text>
        </View>
      </View>
      <Pressable
        role="switch"
        aria-checked={red}
        aria-label="Red light"
        onPress={() => onRed(!red)}
        style={styles.row}
      >
        <View style={[styles.track, { backgroundColor: red ? look.red : look.raised }]}>
          <View
            style={[
              styles.knob,
              { backgroundColor: red ? look.onRed : look.ice },
              red && { alignSelf: "flex-end" },
            ]}
          />
        </View>
        <View style={styles.flex}>
          <Text maxFontSizeMultiplier={1.2} style={[styles.name, { color: look.ice }]}>
            Red light
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={[styles.note, { color: look.muted }]}>
            Your eyes stay used to the dark
          </Text>
        </View>
      </Pressable>
    </ScrollView>
  );
}

/** Two days after new moon, in the evening: the thin lit side points down right, to the sun. */
function Crescent() {
  const look = useLook();
  return (
    <Svg width={52} height={52} viewBox="0 0 52 52">
      <Circle cx={26} cy={26} r={21} fill={look.raised} />
      <Path
        d="M26 5A21 21 0 0 1 26 47A17.500 21 0 0 0 26 5Z"
        fill={look.ice}
        transform="rotate(50 26 26)"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  title: { ...tight, fontFamily: fonts.thin, letterSpacing: -1.8, paddingHorizontal: 22 },
  sub: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    marginTop: 8,
    paddingHorizontal: 22,
  },
  grow: { flexGrow: 1, justifyContent: "center", alignItems: "center", paddingVertical: 20 },
  row: {
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingHorizontal: 22,
  },
  flex: { flex: 1 },
  name: { ...tight, fontFamily: fonts.strong, fontSize: 18, lineHeight: 24 },
  note: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22 },
  track: {
    width: 52,
    height: 32,
    justifyContent: "center",
    paddingHorizontal: 4,
    borderRadius: 16,
  },
  knob: { width: 24, height: 24, borderRadius: 12 },
});
