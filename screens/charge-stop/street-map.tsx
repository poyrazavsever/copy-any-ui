import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { type Station, YOU } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  stations: Station[];
  picked: string;
  height: number;
  /** Space above, under the status bar: the streets run on, no station stands there. */
  above: number;
  onPick: (id: string) => void;
};

const percent = (part: number) => `${part * 100}%` as const;

/** A few streets, you, and a square with the number of free plugs at every station. */
export function StreetMap({ stations, picked, height, above, onPick }: Props) {
  const extra = (above / height) * 300;
  return (
    <View style={[styles.map, { height, marginTop: above }]}>
      {/* Stretched to the box, so the squares keep standing on their streets. */}
      <Svg
        width="100%"
        height={height + above}
        viewBox={`0 ${-extra} 390 ${300 + extra}`}
        preserveAspectRatio="none"
        style={{ position: "absolute", top: -above, left: 0 }}
        aria-hidden
      >
        <Path d="M96 144L232 126L214 300H60Z" fill={colors.park} />
        <Path
          d="M-10 146L254 112L400 40M52 -130L118 310M254 112L236 310M254 112L222 -130M108 240L236 214L400 224M343 -130V310"
          stroke={colors.street}
          strokeWidth={13}
          fill="none"
        />
        <Path d="M-10 60L84 44L245 40" stroke={colors.street} strokeWidth={7} fill="none" />
      </Svg>
      <View style={[styles.you, { left: percent(YOU.x), top: percent(YOU.y) }]} />
      {stations.map((station) => {
        const on = station.id === picked;
        return (
          <Pressable
            key={station.id}
            role="button"
            aria-label={`${station.name} on the map, ${station.free} free`}
            aria-pressed={on}
            onPress={() => onPick(station.id)}
            style={[styles.pin, { left: percent(station.x), top: percent(station.y) }]}
          >
            <View style={[styles.square, on && styles.squareOn]}>
              <Text maxFontSizeMultiplier={1.1} style={[styles.free, on && { fontSize: 20 }]}>
                {station.free}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  map: { backgroundColor: colors.graphite },
  you: {
    position: "absolute",
    width: 20,
    height: 20,
    marginLeft: -10,
    marginTop: -10,
    backgroundColor: colors.graphite,
    borderWidth: 5,
    borderColor: colors.onGraphite,
    borderRadius: 10,
  },
  pin: {
    position: "absolute",
    width: 48,
    height: 48,
    marginLeft: -24,
    marginTop: -24,
    alignItems: "center",
    justifyContent: "center",
  },
  square: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.onGraphite,
  },
  squareOn: { width: 44, height: 44, backgroundColor: colors.amber },
  free: { ...tight, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
});
