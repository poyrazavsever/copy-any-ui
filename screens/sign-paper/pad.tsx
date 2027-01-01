import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedProps, useSharedValue } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";
import type { Signature } from "./data";
import { around, begin, draw, type Pen } from "./ink";
import { colors } from "./theme";

const LivePath = Animated.createAnimatedComponent(Path);

type Props = {
  signature: Signature | null;
  onSignature: (signature: Signature) => void;
};

/** Real drawing. The stroke under the finger grows on the UI thread; lifted, it joins the others. */
export function Pad({ signature, onSignature }: Props) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const live = useSharedValue("");
  const pen = useSharedValue<Pen>({ ax: 0, ay: 0, bx: 0, by: 0, width: 3 });

  const keep = (stroke: string) => {
    const before = signature && !signature.typed ? signature.strokes : [];
    const strokes = [...before, stroke];
    onSignature({ strokes, box: around(strokes) });
    live.set("");
  };
  const pan = usePanGesture({
    minDistance: 0,
    maxPointers: 1,
    onActivate: (event) => {
      "worklet";
      const first = begin(event.x, event.y);
      pen.set(first.pen);
      live.set(first.path);
    },
    onUpdate: (event) => {
      "worklet";
      const next = draw(pen.get(), event.x, event.y, Math.hypot(event.velocityX, event.velocityY));
      pen.set(next.pen);
      live.set(live.get() + next.path);
    },
    onDeactivate: () => {
      "worklet";
      const now = pen.get();
      scheduleOnRN(keep, live.get() + draw(now, now.bx, now.by, 900).path);
    },
  });
  const stroke = useAnimatedProps(() => ({ d: live.get() || "M0 0" }));

  return (
    <GestureDetector gesture={pan}>
      <View
        role="img"
        aria-label={signature ? "Your signature" : "Empty line. Draw your name here with a finger."}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          setSize({ width, height });
        }}
        style={styles.pad}
      >
        {size.width > 0 && (
          <Svg aria-hidden width={size.width} height={size.height}>
            {signature?.strokes.map((one) => (
              <Path key={one.slice(0, 60)} d={one} fill={colors.blue} />
            ))}
            <LivePath animatedProps={stroke} fill={colors.blue} />
          </Svg>
        )}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({ pad: { ...StyleSheet.absoluteFill } });
