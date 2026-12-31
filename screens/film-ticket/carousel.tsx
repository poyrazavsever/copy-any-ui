import { useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { FILMS, type Film, name } from "./data";
import { Poster } from "./poster";

type Props = {
  page: number;
  width: number;
  height: number;
  index: number;
  onIndex: (index: number) => void;
};

/** One film per swipe. The next poster looks in from the side; its shapes move at two speeds. */
export function Carousel({ page, width, height, index, onIndex }: Props) {
  const list = useRef<Animated.ScrollView>(null);
  const still = useReducedMotion();
  const at = useSharedValue(index);

  const scroll = useAnimatedScrollHandler((event) => {
    const before = Math.round(at.get());
    const now = event.contentOffset.x / page;
    at.set(now);
    const next = Math.min(FILMS.length - 1, Math.max(0, Math.round(now)));
    if (next !== before) scheduleOnRN(onIndex, next);
  });

  return (
    <Animated.ScrollView
      ref={list}
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      scrollEventThrottle={16}
      onScroll={scroll}
      contentOffset={{ x: index * page, y: 0 }}
      style={{ flexGrow: 0, height }}
    >
      {FILMS.map((film, order) => (
        <Slide
          key={film.id}
          film={film}
          order={order}
          at={at}
          page={page}
          width={width}
          height={height}
          on={order === index}
          still={still}
          onPress={() => list.current?.scrollTo({ x: order * page, animated: !still })}
        />
      ))}
    </Animated.ScrollView>
  );
}

type SlideProps = {
  film: Film;
  order: number;
  at: SharedValue<number>;
  page: number;
  width: number;
  height: number;
  on: boolean;
  still: boolean;
  onPress: () => void;
};

function Slide({ film, order, at, page, width, height, on, still, onPress }: SlideProps) {
  // Every slide is as wide as the phone; pulling it in lets the neighbour show at the edge.
  const pull = page - width - 14;
  const away = useDerivedValue(() => order - at.get());
  const depth = useDerivedValue(() => (still ? 0 : away.get()));
  const move = useAnimatedStyle(() => ({
    transform: [
      { translateX: -away.get() * pull },
      { scale: 1 - Math.min(1, Math.abs(depth.get())) * 0.06 },
    ],
  }));
  return (
    <View style={[styles.slide, { width: page }]}>
      <Animated.View style={move}>
        <Pressable role="button" aria-label={name(film)} aria-current={on} onPress={onPress}>
          <Poster film={film} width={width} height={height} away={depth} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ slide: { alignItems: "center" } });
