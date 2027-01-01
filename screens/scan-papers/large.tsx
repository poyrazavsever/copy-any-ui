import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import type { Page } from "./data";
import { Sheet, TALL } from "./sheet";

/** Height of what is left of a page, for a width of one. */
export const shape = ({ crop }: Page) =>
  (TALL * (crop.bottom - crop.top)) / (crop.right - crop.left);

/** The open page, as large as the desk allows. It swings round when it is turned. */
export function Large({ page }: { page: Page }) {
  const still = useReducedMotion();
  const [room, setRoom] = useState({ width: 0, height: 0 });
  const tall = shape(page);
  const width = Math.min(room.width, room.height / tall);
  const lying = page.turn % 2 === 1;
  // On its side a page has to fit the other way round.
  const size = lying ? Math.min(room.width / (width * tall || 1), room.height / (width || 1)) : 1;
  const turned = useSharedValue(page.turn);
  const scale = useSharedValue(1);
  useEffect(() => {
    const spring = { stiffness: 170, damping: 22 };
    turned.set(still ? page.turn : withSpring(page.turn, spring));
    scale.set(still ? size : withSpring(size, spring));
  }, [page.turn, size, still, turned, scale]);
  const style = useAnimatedStyle(() => ({
    transform: [{ rotate: `${turned.get() * 90}deg` }, { scale: scale.get() }],
  }));

  return (
    <View
      role="img"
      aria-label={page.grey ? "The page in grey" : "The page in colour"}
      style={styles.large}
    >
      <View
        style={styles.room}
        onLayout={({ nativeEvent: { layout } }) =>
          setRoom({ width: layout.width, height: layout.height })
        }
      >
        {width > 0 && (
          <Animated.View style={style}>
            <Sheet kind={page.kind} grey={page.grey} crop={page.crop} width={width} />
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  large: { flex: 1, paddingVertical: 10, paddingHorizontal: 30 },
  room: { flex: 1, alignItems: "center", justifyContent: "center" },
});
