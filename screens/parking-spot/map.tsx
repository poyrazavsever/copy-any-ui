import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, { G, Path } from "react-native-svg";
import { freeIn, PARKS } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = { width: number; height: number; onPark: (id: string) => void };

/** A few streets around the museum. The signs show how many bays are free. */
export function CityMap({ width, height, onPark }: Props) {
  return (
    <View style={{ width, height, backgroundColor: colors.ground }}>
      <Svg
        aria-hidden
        width={width}
        height={height}
        viewBox="0 0 390 280"
        preserveAspectRatio="none"
      >
        <Path
          fill={colors.block}
          d="M20 -10H122V70H20Z M164 -10H252V84L164 74Z M296 88V-10H400V96Z M22 108L122 118V196H22Z M166 122L252 132V200H166Z M296 138L400 148V204H296Z M22 236H122V300H22Z M166 240H252V300H166Z M296 244H400V300H296Z"
        />
        <G stroke={colors.white} fill="none">
          <Path strokeWidth={22} d="M-10 86L400 126" />
          <Path strokeWidth={22} d="M144 -10V300" />
          <Path strokeWidth={14} d="M274 -10V300 M-10 216H400 M4 -10V300" />
        </G>
      </Svg>
      {/* Where you are going. */}
      <View style={[styles.goal, { left: width * 0.51 - 40, top: height * 0.22 - 18 }]}>
        <Text allowFontScaling={false} style={styles.goalWord}>
          Museum
        </Text>
      </View>
      {PARKS.map((park) => {
        const free = freeIn(park);
        return (
          <Pressable
            key={park.id}
            role="button"
            aria-label={`${park.name}, ${free === 0 ? "full" : `${free} free`}`}
            aria-disabled={free === 0}
            disabled={free === 0}
            onPress={() => onPark(park.id)}
            style={({ pressed }) => [
              styles.sign,
              { left: park.x * width - 24, top: park.y * height - 24 },
              free === 0 && styles.full,
              pressed && { opacity: 0.75 },
            ]}
          >
            <Text
              allowFontScaling={false}
              style={[styles.count, free === 0 && { color: colors.white }]}
            >
              {free}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  goal: {
    position: "absolute",
    width: 80,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
    borderRadius: 6,
  },
  goalWord: { ...tight, fontFamily: fonts.strong, fontSize: 15, color: colors.white },
  sign: {
    position: "absolute",
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.yellow,
    borderWidth: 3,
    borderColor: colors.ink,
    borderRadius: 10,
  },
  full: { backgroundColor: colors.muted, borderColor: colors.white },
  count: { ...tight, fontFamily: fonts.road, fontSize: 28, color: colors.ink },
});
