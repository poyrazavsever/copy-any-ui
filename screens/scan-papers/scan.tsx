import { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CornerFrame, type Corners, type Point, pick, SNAP } from "./corners";
import { type Crop, type Kind, scanner, WHOLE } from "./data";
import { Button } from "./parts";
import { Sheet, TALL } from "./sheet";
import { TableTop } from "./table";
import { colors, fonts, tight } from "./theme";

type Props = {
  kind: Kind;
  count: number;
  onPages: () => void;
  onKeep: (crop: Crop) => void;
};

const TILT = (scanner.tilt * Math.PI) / 180;
const turn = ({ x, y }: Point, by: number) => ({
  x: x * Math.cos(by) - y * Math.sin(by),
  y: x * Math.sin(by) + y * Math.cos(by),
});

/** The sheet on the table. The corners find it, you correct them, and it is cut and laid straight. */
export function Scan({ kind, count, onPages, onKeep }: Props) {
  const insets = useSafeAreaInsets();
  const [stage, setStage] = useState({ width: 0, height: 0 });
  const [crop, setCrop] = useState<Crop | null>(null);

  return (
    <View style={styles.page}>
      <View
        style={styles.stage}
        onLayout={({ nativeEvent: { layout } }) =>
          setStage({ width: layout.width, height: layout.height })
        }
      >
        {stage.width > 0 && (
          <Table kind={kind} {...stage} top={insets.top} crop={crop} onCut={setCrop} />
        )}
        <View style={[styles.words, { top: insets.top + 14 }]} pointerEvents="none">
          <Text role="heading" aria-live="polite" maxFontSizeMultiplier={1.15} style={styles.title}>
            {crop ? "Cut and straight" : "Found the paper"}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.line}>
            {crop ? "Keep it, or go back to the corners" : "Drag a corner if it is off"}
          </Text>
        </View>
      </View>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        {crop ? (
          <>
            <Button dark word="Corners" onPress={() => setCrop(null)} />
            <Button wide word="Keep this page" onPress={() => onKeep(crop)} />
          </>
        ) : (
          <>
            <Button dark word={count === 1 ? "1 page" : `${count} pages`} onPress={onPages} />
            {/* The corners live on the UI thread; Table reads them when `crop` is asked for. */}
            <Button wide word="Cut it out" onPress={() => setCrop(WHOLE)} />
          </>
        )}
      </View>
    </View>
  );
}

type TableProps = {
  kind: Kind;
  width: number;
  height: number;
  top: number;
  crop: Crop | null;
  onCut: (crop: Crop) => void;
};

function Table({ kind, width, height, top, crop, onCut }: TableProps) {
  const still = useReducedMotion();
  // Room for the words above, and around the tilted paper for the finger on a corner.
  const room = height - top - 92 - 30;
  const paper = Math.min((width / 2 - 29) / 0.605, room / (TALL * 1.1));
  const tall = paper * TALL;
  const middle = { x: width / 2, y: top + 92 + room / 2 };

  const found = useMemo(() => {
    const corner = (x: number, y: number) => {
      const turned = turn({ x: x * paper, y: y * tall }, TILT);
      return [middle.x + turned.x, middle.y + turned.y];
    };
    return [...corner(-0.5, -0.5), ...corner(0.5, -0.5), ...corner(0.5, 0.5), ...corner(-0.5, 0.5)];
  }, [paper, tall, middle.x, middle.y]);

  // They start as a plain frame around the middle and jump onto the paper.
  const at = useSharedValue<Corners>(
    still
      ? found
      : [
          ...[width * 0.2, middle.y - tall * 0.3],
          ...[width * 0.8, middle.y - tall * 0.3],
          ...[width * 0.8, middle.y + tall * 0.3],
          ...[width * 0.2, middle.y + tall * 0.3],
        ],
  );
  useEffect(() => {
    at.set(still ? found : withDelay(260, withSpring(found, SNAP)));
  }, [found, still, at]);

  /** Where the corners lie on the paper itself, as an upright cut. */
  const cutNow = (): Crop => {
    const [a, b, c, d] = [0, 1, 2, 3].map((index) => {
      const one = pick(at.get(), index);
      const flat = turn({ x: one.x - middle.x, y: one.y - middle.y }, -TILT);
      return { x: flat.x / paper + 0.5, y: flat.y / tall + 0.5 };
    }) as [Point, Point, Point, Point];
    // The table beside the paper is never kept.
    const tidy = (value: number, edge: number) =>
      Math.abs(value - edge) < 0.012 ? edge : Math.min(1, Math.max(0, value));
    const left = tidy((a.x + d.x) / 2, 0);
    const upper = tidy((a.y + b.y) / 2, 0);
    return {
      left,
      top: upper,
      right: Math.max(left + 0.15, tidy((b.x + c.x) / 2, 1)),
      bottom: Math.max(upper + 0.15, tidy((c.y + d.y) / 2, 1)),
    };
  };

  const cut = useSharedValue(crop ? 1 : 0);
  const open = crop !== null;
  // biome-ignore lint/correctness/useExhaustiveDependencies: it reads the corners once per cut.
  useEffect(() => {
    if (open) onCut(cutNow());
    const to = open ? 1 : 0;
    cut.set(still ? to : withTiming(to, { duration: 620, easing: Easing.inOut(Easing.cubic) }));
  }, [open]);

  const kept = crop ?? WHOLE;
  const wide = kept.right - kept.left;
  const high = kept.bottom - kept.top;
  const grow = Math.min((width * 0.84) / (paper * wide), (room + 10) / (tall * high), 1.6);
  const off = {
    x: ((kept.left + kept.right) / 2 - 0.5) * paper,
    y: ((kept.top + kept.bottom) / 2 - 0.5) * tall,
  };

  const lies = useAnimatedStyle(() => {
    const done = cut.get();
    return {
      transform: [
        { translateX: -off.x * grow * done },
        { translateY: -off.y * grow * done },
        { rotate: `${scanner.tilt * (1 - done)}deg` },
        { scale: 1 + (grow - 1) * done },
      ],
    };
  });
  const clip = useAnimatedStyle(() => {
    const done = interpolate(cut.get(), [0, 0.45], [0, 1], "clamp");
    return {
      left: kept.left * paper * done,
      top: kept.top * tall * done,
      width: (1 + (wide - 1) * done) * paper,
      height: (1 + (high - 1) * done) * tall,
    };
  });
  const inner = useAnimatedStyle(() => {
    const done = interpolate(cut.get(), [0, 0.45], [0, 1], "clamp");
    return { left: -kept.left * paper * done, top: -kept.top * tall * done };
  });
  const around = useAnimatedStyle(() => ({ opacity: 1 - cut.get() }));
  const frame = useAnimatedStyle(() => ({
    opacity: interpolate(cut.get(), [0, 0.25], [1, 0], "clamp"),
  }));

  return (
    <>
      <Animated.View aria-hidden style={[StyleSheet.absoluteFill, around]}>
        <TableTop width={width} height={height} />
      </Animated.View>
      <Animated.View
        aria-hidden
        style={[
          styles.sheet,
          { left: middle.x - paper / 2, top: middle.y - tall / 2, width: paper, height: tall },
          lies,
        ]}
      >
        <Animated.View style={[styles.clip, clip]}>
          <Animated.View style={[styles.sheet, inner]}>
            <Sheet kind={kind} width={paper} />
          </Animated.View>
        </Animated.View>
      </Animated.View>
      <Animated.View
        style={[StyleSheet.absoluteFill, frame]}
        pointerEvents={open ? "none" : "auto"}
      >
        {!open && <CornerFrame at={at} found={found} width={width} height={height} still={still} />}
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.tableDark },
  stage: { flex: 1, overflow: "hidden" },
  sheet: { position: "absolute" },
  clip: { position: "absolute", overflow: "hidden", backgroundColor: colors.table },
  words: { position: "absolute", left: 20, right: 20 },
  title: {
    ...tight,
    fontFamily: fonts.strong,
    fontSize: 28,
    lineHeight: 35,
    letterSpacing: -0.6,
    color: colors.onTable,
  },
  line: { ...tight, fontFamily: fonts.body, fontSize: 17, lineHeight: 24, color: colors.onTable },
  foot: { flexDirection: "row", gap: 10, paddingTop: 14, paddingHorizontal: 20 },
});
