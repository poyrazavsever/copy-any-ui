import { Heart } from "lucide-react-native";
import { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import type { House } from "./data";
import { Evening } from "./evening";
import { Round } from "./parts";
import { colors, EDGE } from "./theme";

type Props = {
  houses: House[];
  index: number;
  saved: string[];
  onIndex: (index: number) => void;
  onSave: (id: string) => void;
  onOpen: () => void;
};

/** One house fills the screen. Swipe up for the next one. */
export function Explore({ houses, index, saved, onIndex, onSave, onOpen }: Props) {
  const insets = useSafeAreaInsets();
  const [height, setHeight] = useState(0);
  const list = useAnimatedRef<Animated.ScrollView>();
  const placed = useRef(0);
  const at = useSharedValue(index);
  const house = houses[index];

  const onScroll = useAnimatedScrollHandler((event) => {
    if (height > 0) at.set(event.contentOffset.y / height);
  });
  useAnimatedReaction(
    () => Math.round(at.get()),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(onIndex, now);
    },
  );

  return (
    <View
      style={styles.page}
      onLayout={(event) => {
        // The page reports no height while another page covers it.
        if (event.nativeEvent.layout.height > 0) setHeight(event.nativeEvent.layout.height);
      }}
    >
      <Animated.ScrollView
        ref={list}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={onScroll}
        onContentSizeChange={() => {
          if (height === 0 || placed.current === height) return;
          placed.current = height;
          list.current?.scrollTo({ x: 0, y: index * height, animated: false });
        }}
      >
        {height > 0 &&
          houses.map((item, stop) => (
            <Evening
              key={item.id}
              house={item}
              stop={stop}
              at={at}
              height={height}
              bottom={Math.max(insets.bottom, 14) + 8}
              onOpen={() => {
                onIndex(stop);
                onOpen();
              }}
            />
          ))}
      </Animated.ScrollView>

      {/* Shows that there is more below, and how far you are. */}
      <View aria-hidden style={styles.marks}>
        {houses.map((item, stop) => (
          <View key={item.id} style={[styles.mark, stop === index && styles.markOn]} />
        ))}
      </View>

      <View style={[styles.heart, { top: insets.top + 8 }]}>
        <Round
          label={`Save ${house.name}`}
          icon={Heart}
          on={saved.includes(house.id)}
          onPress={() => onSave(house.id)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.night },
  marks: {
    position: "absolute",
    top: 0,
    right: EDGE - 8,
    height: "72%",
    justifyContent: "center",
    gap: 7,
    pointerEvents: "none",
  },
  mark: { width: 4, height: 8, backgroundColor: colors.words, borderRadius: 2, opacity: 0.55 },
  markOn: { height: 26, opacity: 1 },
  heart: { position: "absolute", right: EDGE - 4 },
});
