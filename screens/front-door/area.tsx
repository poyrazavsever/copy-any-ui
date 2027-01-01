import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";
import type { Rules } from "./data";
import { fit, Scene, WORLD } from "./scene";
import { colors } from "./theme";

type Seen = Rules["seen"];
/** At least this much stays visible, so the edges never meet. */
const LEAST = 220;
const END = WORLD.left + WORLD.width;

/** The camera picture with two edges to pull in. What lies outside them is never filmed. */
export function Area({ seen, onChange }: { seen: Seen; onChange: (seen: Seen) => void }) {
  const [width, setWidth] = useState(0);
  const height = Math.round(width * 0.66);
  const { scale, left } = fit(width, height);
  const set = (side: keyof Seen, to: number) =>
    onChange(
      side === "left"
        ? { ...seen, left: Math.round(Math.min(seen.right - LEAST, Math.max(WORLD.left, to))) }
        : { ...seen, right: Math.round(Math.max(seen.left + LEAST, Math.min(END, to))) },
    );

  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={styles.frame}>
      {width > 0 && (
        <>
          <View style={styles.picture}>
            <Scene width={width} height={height} seen={seen} />
          </View>
          {(["left", "right"] as const).map((side) => (
            <Edge
              key={side}
              side={side}
              value={seen[side]}
              at={Math.min(width, Math.max(0, left + seen[side] * scale))}
              scale={scale}
              room={width}
              onMove={(to) => set(side, to)}
            />
          ))}
        </>
      )}
    </View>
  );
}

type EdgeProps = {
  side: keyof Seen;
  value: number;
  at: number;
  scale: number;
  room: number;
  onMove: (to: number) => void;
};

function Edge({ side, value, at, scale, room, onMove }: EdgeProps) {
  const [from, setFrom] = useState(value);
  const move = (by: number) => onMove(from + by / scale);
  const pan = usePanGesture({
    activeOffsetX: [-2, 2],
    onBegin: () => {
      "worklet";
      scheduleOnRN(setFrom, value);
    },
    onUpdate: (event) => {
      "worklet";
      scheduleOnRN(move, event.translationX);
    },
  });
  // At the rim the handle moves inwards, so it can always be taken hold of.
  const place = Math.min(room - 44, Math.max(0, at - 22));
  const line = Math.min(41, at - place);
  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <View
        accessible
        accessibilityRole="adjustable"
        aria-label={side === "left" ? "Left edge of the view" : "Right edge of the view"}
        aria-valuemin={WORLD.left}
        aria-valuemax={END}
        aria-valuenow={value}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          onMove(value + (event.nativeEvent.actionName === "increment" ? 30 : -30))
        }
        style={[styles.edge, { left: place }]}
      >
        <View style={[styles.stroke, { left: line }]} />
        <View style={[styles.grip, { left: Math.min(24, Math.max(0, line - 9)) }]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  frame: { minHeight: 180 },
  picture: { overflow: "hidden", borderRadius: 24 },
  edge: { position: "absolute", top: 0, bottom: 0, width: 44 },
  stroke: { position: "absolute", top: 0, bottom: 0, width: 3, backgroundColor: colors.porch },
  grip: {
    position: "absolute",
    top: "50%",
    marginTop: -22,
    width: 20,
    height: 44,
    backgroundColor: colors.porch,
    borderRadius: 10,
  },
});
