import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { duskOf, type Room } from "./data";
import { colors } from "./theme";

type Props = {
  room: Room;
  width: number;
  height: number;
  /** Shows the light of the lamp on the wall. Only true when the whole photo is in view. */
  whole?: boolean;
};

/** A room as it looks now: darker with the blind down, warm around the lamp. */
export function Photo({ room, width, height, whole }: Props) {
  const still = useReducedMotion();
  const lamp = room.devices.find((device) => device.kind === "lamp");
  const dusk = duskOf(room);
  const shine = ((lamp?.value ?? 0) / 100) * (0.25 + dusk);
  const ease = { duration: 420 };
  const dark = useDerivedValue(() => (still ? dusk : withTiming(dusk, ease)));
  const bright = useDerivedValue(() => (still ? shine : withTiming(shine, ease)));
  const darkness = useAnimatedStyle(() => ({ opacity: dark.get() }));
  const light = useAnimatedStyle(() => ({ opacity: bright.get() }));
  const reach = height * 0.62;

  return (
    <View aria-hidden style={[styles.photo, { width, height }]}>
      <Image
        source={room.photo}
        alt=""
        contentFit="cover"
        contentPosition={{ left: room.focus[0], top: room.focus[1] }}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View style={[StyleSheet.absoluteFill, styles.dusk, darkness]} />
      {whole && lamp && (
        <Animated.View
          style={[
            {
              position: "absolute",
              left: lamp.at[0] * width - reach / 2,
              top: lamp.at[1] * height - reach / 2,
            },
            light,
          ]}
        >
          <Svg width={reach} height={reach} viewBox="0 0 100 100">
            <Defs>
              <RadialGradient id="room-lamp" cx="50" cy="50" r="50" gradientUnits="userSpaceOnUse">
                <Stop offset="0" stopColor={colors.glow} stopOpacity={0.9} />
                <Stop offset="0.45" stopColor={colors.glow} stopOpacity={0.35} />
                <Stop offset="1" stopColor={colors.glow} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={50} cy={50} r={50} fill="url(#room-lamp)" />
          </Svg>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  photo: { overflow: "hidden", backgroundColor: colors.track, pointerEvents: "none" },
  dusk: { backgroundColor: colors.dusk },
});
