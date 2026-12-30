import { useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDecay,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { type Device, type Room, summary } from "./data";
import { Photo } from "./photo";
import { CARD, Control, POINT, Point } from "./points";
import { colors, fonts, tight } from "./theme";

const TURN = { stiffness: 120, damping: 20 };

type Props = {
  room: Room;
  onChange: (device: string, value: number) => void;
  onHome: () => void;
};

export function RoomPage({ room, onChange, onHome }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [tall, setTall] = useState(0);

  return (
    <View style={styles.page}>
      <View style={styles.stage} onLayout={(event) => setTall(event.nativeEvent.layout.height)}>
        {tall > 0 && (
          <View style={StyleSheet.absoluteFill}>
            <Look key={room.id} room={room} width={width} height={tall} onChange={onChange} />
          </View>
        )}
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 14) + 4 }]}>
        <View style={styles.words}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.2}
            style={[styles.title, width < 350 && { fontSize: 22 }]}
          >
            {room.name}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.now}>
            {summary(room)}
          </Text>
        </View>
        <Pressable
          role="button"
          onPress={onHome}
          style={({ pressed }) => [styles.all, pressed && { opacity: 0.8 }]}
        >
          <Text maxFontSizeMultiplier={1.2} style={styles.allWord}>
            All rooms
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

type LookProps = {
  room: Room;
  width: number;
  height: number;
  onChange: (device: string, value: number) => void;
};

/** The photo is wider than the phone: drag to look around. Touching a point turns the view to it. */
function Look({ room, width, height, onChange }: LookProps) {
  const still = useReducedMotion();
  const [open, setOpen] = useState<string | null>(room.devices[0]?.id ?? null);
  const wide = Math.max(width, height * room.shape);
  const furthest = width - wide;
  /** Where the photo has to be for a device to sit in the middle of the phone. */
  const turnTo = (device: Device) =>
    Math.min(0, Math.max(furthest, width / 2 - device.at[0] * wide));
  const first = room.devices[0];
  const x = useSharedValue(first ? turnTo(first) : furthest / 2);
  const from = useSharedValue(0);

  const pan = usePanGesture({
    activeOffsetX: [-6, 6],
    onActivate: () => {
      "worklet";
      from.set(x.get());
      // The control belongs to its point; looking away puts it aside.
      scheduleOnRN(setOpen, null);
    },
    onUpdate: (event) => {
      "worklet";
      x.set(Math.min(0, Math.max(furthest, from.get() + event.translationX)));
    },
    onDeactivate: (event) => {
      "worklet";
      if (!still) x.set(withDecay({ velocity: event.velocityX, clamp: [furthest, 0] }));
    },
  });
  const tap = useTapGesture({
    onActivate: () => {
      "worklet";
      scheduleOnRN(setOpen, null);
    },
  });
  const gesture = useExclusiveGestures(pan, tap);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));

  const device = room.devices.find((one) => one.id === open);
  /** Leaves room for the points that wait at both edges. */
  const card = Math.min(248, width - 128);
  const place = (one: Device) => {
    const left = one.at[0] * wide;
    const top = one.at[1] * height;
    const onScreen = left + turnTo(one) - card / 2;
    const shift = Math.min(width - card - 16, Math.max(16, onScreen)) - onScreen;
    const below = one.at[1] < 0.5;
    const away = POINT / 2 + CARD.away;
    return {
      width: card,
      left: left - card / 2 + shift,
      top: below ? top + away : top - away - CARD.height,
      origin: card / 2 - shift,
      below,
    };
  };

  return (
    <View style={{ width, height, overflow: "hidden" }}>
      <GestureDetector gesture={gesture}>
        <Animated.View style={[{ width: wide, height }, move]}>
          <Photo room={room} width={wide} height={height} whole />
        </Animated.View>
      </GestureDetector>
      {room.devices.map((one) => (
        <Point
          key={one.id}
          device={one}
          open={one.id === open}
          x={one.at[0] * wide}
          y={one.at[1] * height}
          turned={x}
          width={width}
          onPress={() => {
            setOpen(one.id === open ? null : one.id);
            x.set(still ? turnTo(one) : withSpring(turnTo(one), TURN));
          }}
        />
      ))}
      {device && (
        <Control
          key={device.id}
          device={device}
          {...place(device)}
          turned={x}
          onChange={(value) => onChange(device.id, value)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  stage: { flex: 1 },
  foot: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingTop: 16,
    paddingHorizontal: 20,
    backgroundColor: colors.plaster,
  },
  words: { flex: 1, gap: 2 },
  title: {
    ...tight,
    fontFamily: fonts.display,
    fontSize: 27,
    lineHeight: 34,
    letterSpacing: -0.4,
    color: colors.red,
  },
  now: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  all: {
    minHeight: 52,
    justifyContent: "center",
    paddingHorizontal: 20,
    backgroundColor: colors.red,
    borderRadius: 26,
  },
  allWord: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.onRed },
});
