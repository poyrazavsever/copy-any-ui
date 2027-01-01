import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { ROOMS } from "./data";
import { fonts, type Paint, tight } from "./theme";

/** The floors of the rooms on a field of 100 by 76, a little inside their walls. Order and numbers follow ROOMS. */
const SHAPES = [
  "M2.4 2.4H41.6V43.6H27.6V73.6H2.4Z",
  "M46.4 2.4H97.6V31.6H46.4Z",
  "M46.4 36.4H97.6V73.6H46.4Z",
];
/** Where each number stands, and the part of the room you can tap. */
const PLACES = [
  { left: 0, top: 0, width: 44, height: 76 },
  { left: 44, top: 0, width: 56, height: 34 },
  { left: 44, top: 34, width: 56, height: 42 },
];
/** Walls with their doors left open; the way in is at the bottom. */
const WALLS =
  "M33 76H0V0H100V76H41M44 0V12M44 23V54M44 65V76M44 34H66M77 34H100M44 46H30V55M30 66V76";

type Props = { open: string; paint: Paint; onOpen: (number: string) => void };

/** The floor plan is the menu: every room is a button in its own shape. */
export function Plan({ open, paint, onOpen }: Props) {
  const { height } = useWindowDimensions();
  return (
    <View style={styles.plan}>
      <Svg width="100%" height="100%" viewBox="-0.7 -0.7 101.4 77.4">
        {ROOMS.map(({ number }, i) => (
          <Path key={number} d={SHAPES[i]} fill={number === open ? paint.ink : paint.tint} />
        ))}
        <Path d={WALLS} fill="none" stroke={paint.ink} strokeWidth={1.3} strokeLinecap="square" />
      </Svg>
      {ROOMS.map(({ number, name }, i) => {
        const place = PLACES[i];
        if (!place) return null;
        return (
          <Pressable
            key={number}
            role="button"
            aria-label={`Room ${number}, ${name}`}
            aria-pressed={number === open}
            onPress={() => onOpen(number)}
            style={[
              styles.room,
              {
                left: `${place.left}%`,
                top: `${(place.top / 76) * 100}%`,
                width: `${place.width}%`,
                height: `${(place.height / 76) * 100}%`,
              },
            ]}
          >
            <Text
              maxFontSizeMultiplier={1}
              style={[
                styles.number,
                height < 640 && styles.small,
                { color: number === open ? paint.wall : paint.ink },
              ]}
            >
              {number}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  plan: { width: "100%", aspectRatio: 101.4 / 77.4 },
  room: { position: "absolute", paddingLeft: 22, paddingTop: 14 },
  small: { fontSize: 50, lineHeight: 58 },
  number: { ...tight, fontFamily: fonts.light, fontSize: 64, lineHeight: 72 },
});
