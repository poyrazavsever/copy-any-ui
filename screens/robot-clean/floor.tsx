import { Check } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedProps,
  useAnimatedStyle,
} from "react-native-reanimated";
import Svg, { Path, Rect } from "react-native-svg";
import { metres, PLAN } from "./data";
import { Pebble } from "./pebble";
import { type Leg, laneOf, placeOn } from "./route";
import type { Run } from "./run";
import { colors, fonts, tight } from "./theme";

const AnimatedPath = Animated.createAnimatedComponent(Path);
const WALL = 10;
const DOOR = 84;
const ROBOT = 78;

/** The floor plan. Tap a room to pick it; while cleaning, lanes of green fill the picked ones. */
export function Floor({ run, width }: { run: Run; width: number }) {
  const { route, gone, stage } = run;
  const scale = width / PLAN.width;
  const height = PLAN.height * scale;

  const drive = useAnimatedStyle(() => {
    const { x, y } = placeOn(route, gone.get());
    // Looking a little back and ahead rounds off the corners.
    const back = placeOn(route, gone.get() - 14);
    const ahead = placeOn(route, gone.get() + 14);
    return {
      transform: [
        { translateX: (x - ROBOT / 2) * scale },
        { translateY: (y - ROBOT / 2) * scale },
        // The picture has its nose down.
        { rotate: `${Math.atan2(ahead.y - back.y, ahead.x - back.x) - Math.PI / 2}rad` },
      ],
    };
  });

  return (
    <View style={{ width, height }}>
      <Svg
        aria-hidden
        width={width + WALL * scale}
        height={height + WALL * scale}
        viewBox={`${-WALL / 2} ${-WALL / 2} ${PLAN.width + WALL} ${PLAN.height + WALL}`}
        style={{ position: "absolute", left: (-WALL / 2) * scale, top: (-WALL / 2) * scale }}
      >
        {PLAN.rooms.map(({ id, box: [x, y, w, h] }) => (
          <Rect
            key={id}
            x={x}
            y={y}
            width={w}
            height={h}
            fill={run.picked.includes(id) ? colors.picked : colors.floor}
          />
        ))}
        {stage !== "ready" &&
          route.legs.map((leg) => {
            const room = PLAN.rooms.find((one) => one.id === leg.room);
            return room && <Lanes key={leg.room} leg={leg} width={laneOf(room)} gone={gone} />;
          })}
        {PLAN.rooms.map(({ id, box: [x, y, w, h] }) => (
          <Rect
            key={id}
            x={x}
            y={y}
            width={w}
            height={h}
            fill="none"
            stroke={colors.wall}
            strokeWidth={WALL}
          />
        ))}
        {PLAN.rooms.map(
          ({ id, box, door }) =>
            door && (
              <Rect
                key={id}
                x={door - DOOR / 2}
                y={(box[1] < PLAN.dock.y ? box[1] + box[3] : box[1]) - WALL / 2 - 1}
                width={DOOR}
                height={WALL + 2}
                fill={colors.ground}
              />
            ),
        )}
        <Rect
          x={PLAN.width - 16}
          y={PLAN.dock.y - 30}
          width={16}
          height={60}
          rx={4}
          fill={colors.grass}
        />
      </Svg>

      {PLAN.rooms.map((room) => {
        const [x, y, w, h] = room.box;
        const picked = run.picked.includes(room.id);
        const hall = room.door === undefined;
        return (
          <Pressable
            key={room.id}
            role="checkbox"
            aria-checked={picked}
            aria-disabled={stage !== "ready"}
            aria-label={`${room.name}, ${metres(room)} square metres`}
            disabled={stage !== "ready"}
            onPress={() => run.toggle(room.id)}
            style={({ pressed }) => [
              styles.room,
              hall && styles.hall,
              { left: x * scale, top: y * scale, width: w * scale, height: h * scale },
              pressed && { opacity: 0.5 },
            ]}
          >
            <Text maxFontSizeMultiplier={1.1} style={styles.name}>
              {room.name}
            </Text>
            {picked && <Check size={18} strokeWidth={2.8} color={colors.grass} />}
          </Pressable>
        );
      })}

      <Animated.View style={[styles.robot, drive]}>
        <Pebble size={ROBOT * scale} working={stage === "cleaning"} />
      </Animated.View>
    </View>
  );
}

/** The lanes of one room, drawn as far as the robot has come. */
function Lanes({ leg, width, gone }: { leg: Leg; width: number; gone: SharedValue<number> }) {
  const length = leg.to - leg.from;
  const drawn = useAnimatedProps(() => {
    const done = Math.min(length, Math.max(0, gone.get() - leg.from));
    return { strokeDashoffset: length - done, strokeOpacity: done > 0 ? 1 : 0 };
  });
  return (
    <AnimatedPath
      d={leg.d}
      fill="none"
      stroke={colors.cleaned}
      strokeWidth={width + 1}
      strokeLinecap="square"
      strokeDasharray={[length, length]}
      animatedProps={drawn}
    />
  );
}

const styles = StyleSheet.create({
  room: {
    position: "absolute",
    flexDirection: "row",
    flexWrap: "wrap",
    alignContent: "flex-start",
    alignItems: "center",
    columnGap: 6,
    padding: 14,
  },
  hall: { flexWrap: "nowrap", alignContent: "center", paddingVertical: 0 },
  name: { ...tight, fontFamily: fonts.medium, fontSize: 16, lineHeight: 22, color: colors.ink },
  robot: { position: "absolute", top: 0, left: 0, pointerEvents: "none" },
});
