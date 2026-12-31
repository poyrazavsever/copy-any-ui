import { AArrowDown, AArrowUp, ArrowLeft } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { minutes } from "./data";
import { SaveButton } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  /** How much of the story is behind you, 0 to 1. */
  part: SharedValue<number>;
  left: number;
  title: string;
  saved: boolean;
  size: number;
  sizes: number;
  onSize: (size: number) => void;
  onSave: () => void;
  onBack: () => void;
};

/** Everything you need while reading, in reach of the thumb. Its top edge fills up as you read. */
export function ReadBar(props: Props) {
  const { part, left, title, saved, size, sizes, onSize, onSave, onBack } = props;
  const insets = useSafeAreaInsets();
  const [width, setWidth] = useState(0);
  const line = useAnimatedStyle(() => ({
    transform: [{ translateX: (part.get() - 1) * width }],
  }));

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[styles.bar, { paddingBottom: Math.max(insets.bottom - 6, 6) }]}
    >
      <View aria-hidden style={styles.track}>
        {width > 0 && <Animated.View style={[styles.line, { width }, line]} />}
      </View>
      <Tool label="Back" onPress={onBack}>
        <ArrowLeft size={25} strokeWidth={2} color={colors.ink} />
      </Tool>
      <Text aria-live="polite" maxFontSizeMultiplier={1.2} style={styles.left}>
        {left === 0 ? "Read" : `${minutes(left)} left`}
      </Text>
      <Tool label="Smaller text" off={size === 0} onPress={() => onSize(size - 1)}>
        <AArrowDown size={26} strokeWidth={1.8} color={colors.ink} />
      </Tool>
      <Tool label="Larger text" off={size === sizes - 1} onPress={() => onSize(size + 1)}>
        <AArrowUp size={26} strokeWidth={1.8} color={colors.ink} />
      </Tool>
      <SaveButton saved={saved} title={title} onPress={onSave} />
    </View>
  );
}

type ToolProps = { label: string; off?: boolean; onPress: () => void; children: ReactNode };

function Tool({ label, off = false, onPress, children }: ToolProps) {
  return (
    <Pressable
      role="button"
      aria-label={label}
      aria-disabled={off}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [styles.tool, off && { opacity: 0.3 }, pressed && { opacity: 0.5 }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 10,
    paddingHorizontal: 8,
    backgroundColor: colors.bone,
  },
  track: {
    position: "absolute",
    top: 0,
    right: 0,
    left: 0,
    height: 4,
    overflow: "hidden",
    backgroundColor: colors.line,
  },
  line: { height: 4, backgroundColor: colors.blue },
  tool: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  left: {
    ...tight,
    flex: 1,
    paddingLeft: 4,
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 20,
    color: colors.ink,
  },
});
