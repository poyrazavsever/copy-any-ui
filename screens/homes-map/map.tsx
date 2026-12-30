import { List } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Home } from "./data";
import { Tag } from "./parts";
import { Raised } from "./raised";
import { colors, EDGE, fonts, tight } from "./theme";
import { TOWN_SIZE, Town } from "./town";

const GLIDE = { stiffness: 110, damping: 20, mass: 1 };

type Props = {
  homes: Home[];
  chosen: string;
  onChoose: (id: string) => void;
  onOpen: () => void;
  onList: () => void;
};

export function MapPage({ homes, chosen, onChoose, onOpen, onList }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const still = useReducedMotion();
  const home = homes.find((item) => item.id === chosen) ?? homes[0];

  // The town is larger than the screen, so there is always some more to pull into view.
  const scale = Math.max((width * 1.4) / TOWN_SIZE.width, (height * 1.08) / TOWN_SIZE.height);
  const minX = width - TOWN_SIZE.width * scale;
  const minY = height - TOWN_SIZE.height * scale;
  const toX = Math.min(Math.max(width / 2 - home.x * scale, minX), 0);
  const toY = Math.min(Math.max(height * 0.34 - home.y * scale, minY), 0);

  const left = useSharedValue(toX);
  const top = useSharedValue(toY);
  const fromX = useSharedValue(0);
  const fromY = useSharedValue(0);

  useEffect(() => {
    left.set(still ? toX : withSpring(toX, GLIDE));
    top.set(still ? toY : withSpring(toY, GLIDE));
  }, [toX, toY, still, left, top]);

  const pan = usePanGesture({
    minDistance: 8,
    onActivate: () => {
      fromX.set(left.get());
      fromY.set(top.get());
    },
    onUpdate: (event) => {
      left.set(Math.min(Math.max(fromX.get() + event.translationX, minX), 0));
      top.set(Math.min(Math.max(fromY.get() + event.translationY, minY), 0));
    },
  });
  const town = useAnimatedStyle(() => ({
    transform: [{ translateX: left.get() }, { translateY: top.get() }],
  }));

  return (
    <View style={styles.page}>
      <GestureDetector gesture={pan}>
        <Animated.View
          role="radiogroup"
          aria-label="Homes on the map"
          style={[
            styles.town,
            { width: TOWN_SIZE.width * scale, height: TOWN_SIZE.height * scale },
            town,
          ]}
        >
          <Town width={TOWN_SIZE.width * scale} height={TOWN_SIZE.height * scale} />
          {homes.map((item) => (
            <Pin
              key={item.id}
              home={item}
              chosen={item.id === home.id}
              x={item.x * scale}
              y={item.y * scale}
              onPress={() => onChoose(item.id)}
            />
          ))}
        </Animated.View>
      </GestureDetector>

      <Pressable
        role="button"
        aria-label="Show as a list"
        onPress={onList}
        style={({ pressed }) => [styles.list, { top: insets.top + 8 }, pressed && { opacity: 0.8 }]}
      >
        <List size={21} strokeWidth={2.2} color={colors.ink} />
        <Text maxFontSizeMultiplier={1.2} style={styles.listWord}>
          List
        </Text>
      </Pressable>

      <Raised home={home} bottom={Math.max(insets.bottom, 14)} onOpen={onOpen} />
    </View>
  );
}

type PinProps = { home: Home; chosen: boolean; x: number; y: number; onPress: () => void };

const PIN = { width: 84, height: 52 };

function Pin({ home, chosen, x, y, onPress }: PinProps) {
  const still = useReducedMotion();
  const [first] = useState(chosen);
  const grown = useSharedValue(first ? 1 : 0);

  useEffect(() => {
    const to = chosen ? 1 : 0;
    grown.set(still ? to : withSpring(to, { stiffness: 260, damping: 16 }));
  }, [chosen, still, grown]);
  const size = useAnimatedStyle(() => ({ transform: [{ scale: 1 + grown.get() * 0.25 }] }));

  return (
    <Animated.View
      style={[
        styles.pin,
        { top: y - PIN.height, left: x - PIN.width / 2, zIndex: chosen ? 1 : 0 },
        size,
      ]}
    >
      <Pressable
        role="radio"
        aria-checked={chosen}
        aria-label={`${home.name}, €${home.price} a night`}
        onPress={onPress}
        style={styles.pinTouch}
      >
        <Tag price={home.price} chosen={chosen} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: "hidden", backgroundColor: colors.line },
  town: { position: "absolute", top: 0, left: 0 },
  pin: { position: "absolute", ...PIN, transformOrigin: "50% 100%" },
  pinTouch: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
  list: {
    position: "absolute",
    left: EDGE,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 20,
    backgroundColor: colors.cream,
    borderRadius: 24,
    boxShadow: "0px 4px 14px rgba(90, 50, 25, 0.16)",
  },
  listWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
});
