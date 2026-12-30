import { Image, type ImageSource } from "expo-image";
import { StyleSheet, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import { colors, fonts, tight } from "./theme";

export type Piece = {
  source: ImageSource | number;
  /** Height divided by width of the picture. */
  ratio: number;
  /** Width, and the centre counted from the foot of the cup, all in cup widths. */
  width: number;
  x: number;
  y: number;
  /** How fast it travels compared with the cup, and how far it turns on the way. */
  speed: number;
  turn: number;
  tilt: number;
  behind?: boolean;
};

export type Drink = {
  id: string;
  name: [string, string];
  made: string;
  background: string;
  color: string;
  cup: ImageSource | number;
  fruit: Piece[];
};

export type Room = { width: number; cup: number; name: number; nameTop: number };

/** Width divided by height of the cup pictures, straw included. */
export const CUP = 0.459;

type Props = {
  drink: Drink;
  index: number;
  page: SharedValue<number>;
  grow: SharedValue<number>;
  room: Room;
};

/** One drink: name at the back, then the cup, with fruit on both sides of it. */
export function DrinkView({ drink, index, page, grow, room }: Props) {
  const drift = useAnimatedStyle(() => {
    const away = index - page.get();
    return {
      opacity: Math.max(0, 1 - Math.abs(away) * 1.8),
      transform: [{ translateX: away * room.width * 0.55 }],
    };
  });
  const cup = useAnimatedStyle(() => ({
    transform: [{ translateX: (index - page.get()) * room.width }, { scale: grow.get() }],
  }));
  const pieces = (behind: boolean) =>
    drink.fruit
      .filter((piece) => Boolean(piece.behind) === behind)
      .map((piece) => (
        <Fruit key={`${piece.x}`} piece={piece} index={index} page={page} room={room} />
      ));

  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: "none" }]}>
      <Animated.View style={[styles.name, { top: room.nameTop }, drift]}>
        <Name room={room} color={drink.color} words={drink.name} />
      </Animated.View>
      {pieces(true)}
      <Animated.View
        style={[
          styles.cup,
          { width: room.cup * CUP, height: room.cup, marginLeft: (-room.cup * CUP) / 2 },
          cup,
        ]}
      >
        <View style={styles.shadow} />
        <Image alt="" source={drink.cup} contentFit="contain" style={StyleSheet.absoluteFill} />
      </Animated.View>
      {pieces(false)}
    </View>
  );
}

function Name({ room, color, words }: { room: Room; color: string; words: [string, string] }) {
  return (
    <Animated.Text
      maxFontSizeMultiplier={1}
      style={[
        styles.words,
        {
          color,
          fontSize: room.name,
          lineHeight: room.name * 0.9,
          letterSpacing: room.name * -0.04,
        },
      ]}
    >
      {words.join("\n")}
    </Animated.Text>
  );
}

function Fruit({
  piece,
  index,
  page,
  room,
}: {
  piece: Piece;
  index: number;
  page: SharedValue<number>;
  room: Room;
}) {
  const unit = room.cup * CUP;
  const width = piece.width * unit;
  const height = width * piece.ratio;
  const style = useAnimatedStyle(() => {
    const away = index - page.get();
    return {
      transform: [
        { translateX: away * room.width * piece.speed },
        { rotate: `${piece.tilt + away * piece.turn}deg` },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        styles.fruit,
        {
          width,
          height,
          marginLeft: piece.x * unit - width / 2,
          bottom: piece.y * unit - height / 2,
        },
        style,
      ]}
    >
      <Image alt="" source={piece.source} contentFit="contain" style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  name: { position: "absolute", left: 20, right: 0 },
  words: { ...tight, fontFamily: fonts.display },
  cup: { position: "absolute", left: "50%", bottom: 0, transformOrigin: "50% 100%" },
  shadow: {
    position: "absolute",
    left: "8%",
    right: "4%",
    bottom: "-1.4%",
    height: "4%",
    borderRadius: "50%",
    backgroundColor: colors.shadow,
  },
  fruit: { position: "absolute", left: "50%" },
});
