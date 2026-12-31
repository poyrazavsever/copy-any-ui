import { Check } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { PLAN, ROOMS, type Room, type RoomId, time } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = { width: number; chosen: RoomId[]; onRoom: (id: RoomId) => void };

/** The home from above. A tapped room fills with blue from the place you touched. */
export function Plan({ width, chosen, onRoom }: Props) {
  const unit = width / PLAN.w;
  return (
    <View style={{ width, height: PLAN.h * unit }}>
      {ROOMS.map((room) => (
        <RoomTile
          key={room.id}
          room={room}
          unit={unit}
          on={chosen.includes(room.id)}
          onPress={() => onRoom(room.id)}
        />
      ))}
      <View pointerEvents="none" aria-hidden style={styles.lines}>
        <Svg width={width + unit * 2} height={(PLAN.h + 2) * unit} viewBox="-1 -1 102 112">
          <Furniture />
          <Walls />
        </Svg>
      </View>
    </View>
  );
}

type TileProps = { room: Room; unit: number; on: boolean; onPress: () => void };

function RoomTile({ room, unit, on, onPress }: TileProps) {
  const still = useReducedMotion();
  const w = room.w * unit;
  const h = room.h * unit;
  const [touch, setTouch] = useState({ x: w / 2, y: h / 2 });
  const fill = useSharedValue(on ? 1 : 0);
  // Large enough to reach the far corner from wherever it starts.
  const reach = Math.hypot(w, h);

  useEffect(() => {
    const to = on ? 1 : 0;
    const easing = Easing.out(Easing.cubic);
    fill.set(still ? to : withTiming(to, { duration: on ? 560 : 320, easing }));
  }, [on, still, fill]);
  const spread = useAnimatedStyle(() => ({ transform: [{ scale: fill.get() }] }));

  return (
    <Pressable
      role="checkbox"
      aria-checked={on}
      aria-label={`${room.name}, ${time(room.minutes)}`}
      onPress={(event) => {
        const { locationX, locationY } = event.nativeEvent;
        // A press from a keyboard or a screen reader has no place.
        if (locationX > 0 && locationY > 0) setTouch({ x: locationX, y: locationY });
        onPress();
      }}
      style={[
        styles.room,
        { left: room.x * unit, top: room.y * unit, width: w, height: h },
        { paddingLeft: 12 + (room.indent ?? 0) * unit },
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.fill,
          {
            left: touch.x - reach,
            top: touch.y - reach,
            width: reach * 2,
            height: reach * 2,
            borderRadius: reach,
          },
          spread,
        ]}
      />
      <View pointerEvents="none" style={styles.words}>
        <Text maxFontSizeMultiplier={1.1} style={styles.name}>
          {room.name}
        </Text>
        {on && <Check size={20} strokeWidth={3} color={colors.ink} />}
      </View>
      <View pointerEvents="none">
        <Text maxFontSizeMultiplier={1.1} style={styles.minutes}>
          {time(room.minutes)}
        </Text>
      </View>
    </Pressable>
  );
}

/** Drawn in the units of the plan. The gaps in the walls are doors. */
function Walls() {
  const wall = { stroke: colors.ink, strokeWidth: 1.7, fill: "none" } as const;
  return (
    <G>
      <Path
        {...wall}
        strokeLinejoin="miter"
        strokeLinecap="square"
        d="M0 51V0H100V110H0V63 M58 0V12 M58 24V52 M58 62V66 M58 34H100 M0 48H22 M34 48H58 M0 66H28 M39 66H46 M57 66H100 M45 66V110"
      />
      {/* The front door stands open. */}
      <Path stroke={colors.ink} strokeWidth={0.7} fill="none" d="M0 63H12A12 12 0 0 0 0 51" />
    </G>
  );
}

function Furniture() {
  const thin = {
    stroke: colors.ink,
    strokeWidth: 0.6,
    fill: "none",
    strokeLinejoin: "round",
  } as const;
  return (
    <G {...thin}>
      {/* Sofa and round table */}
      <Path d="M4 28H11V44H4Z M4 28V25H13V28 M4 44V46.5H13V44 M11 28H13V44H11" />
      <Circle cx={24} cy={36} r={5.5} />
      {/* Worktop, hob and sink */}
      <Path d="M62 24.5H98.5V33H62Z" />
      <Circle cx={68} cy={28.8} r={2.4} />
      <Circle cx={75} cy={28.8} r={2.4} />
      <Rect x={84} y={26.3} width={10} height={5} rx={1} />
      {/* Bath */}
      <Rect x={70} y={53.5} width={28} height={10.5} rx={1.5} />
      <Rect x={72} y={55} width={24} height={7.5} rx={3.7} />
      {/* Bed */}
      <Path d="M10 84H35V108.5H10Z M10 95H35 M13 104H21.500V107H13Z M23.5 104H32V107H23.500Z" />
      {/* Desk and chair */}
      <Path d="M66 99H97V108H66Z" />
      <Circle cx={81} cy={94} r={3.6} />
    </G>
  );
}

const styles = StyleSheet.create({
  lines: { position: "absolute", top: "-0.91%", left: "-1%" },
  room: {
    position: "absolute",
    overflow: "hidden",
    paddingTop: 10,
    paddingRight: 10,
    backgroundColor: colors.mist,
  },
  fill: { position: "absolute", backgroundColor: colors.pool },
  words: { flexDirection: "row", justifyContent: "space-between" },
  name: { ...tight, fontFamily: fonts.bold, fontSize: 16, lineHeight: 20, color: colors.ink },
  minutes: { ...tight, fontFamily: fonts.body, fontSize: 14, lineHeight: 18, color: colors.ink },
});
