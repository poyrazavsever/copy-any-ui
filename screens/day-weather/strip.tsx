import { StyleSheet, Text, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { clock, HOURS, inkOn, type Place, skyAt } from "./data";
import { fonts, tight } from "./theme";

type Props = {
  place: Place;
  hour: SharedValue<number>;
  shown: number;
  width: number;
  /** Height of one hour. */
  band: number;
  /** Where the middle of the shown hour sits. */
  line: number;
};

/** All 24 skies in a column. The shown one has the colour of the page, so it opens into it. */
export function Strip({ place, hour, shown, width, band, line }: Props) {
  const move = useAnimatedStyle(() => ({
    transform: [{ translateY: line - (hour.get() + 0.5) * band }],
  }));
  const { up, down } = place.sun;

  return (
    <Animated.View aria-hidden style={[{ width }, move]}>
      {HOURS.map((at) => {
        const sky = skyAt(place, at);
        const color = inkOn(sky);
        const sun = at === up[0] ? ["Sun up", up] : at === down[0] ? ["Sunset", down] : null;
        return (
          <View key={at} style={[styles.band, { height: band, backgroundColor: sky }]}>
            {!!place.rain[at] && at !== shown && (
              <View style={styles.rain}>
                {[0.35, 0.8, 0.55].map((length) => (
                  <View
                    key={length}
                    style={{ width: 2, height: band * 0.5 * length, backgroundColor: color }}
                  />
                ))}
              </View>
            )}
            <Text
              maxFontSizeMultiplier={1.1}
              style={[styles.hour, { color }, at === shown && styles.shown]}
            >
              {at === shown ? clock(at) : at}
            </Text>
            {sun && at !== shown && (
              <Text maxFontSizeMultiplier={1.05} style={[styles.sun, { color }]}>
                {sun[0]}
              </Text>
            )}
          </View>
        );
      })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  band: { alignItems: "flex-end", justifyContent: "center", paddingRight: 18 },
  hour: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 20 },
  shown: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26 },
  sun: { ...tight, fontFamily: fonts.body, fontSize: 13, lineHeight: 17 },
  rain: { position: "absolute", left: 14, flexDirection: "row", gap: 5 },
});
