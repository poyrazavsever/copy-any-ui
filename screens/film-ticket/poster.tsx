import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { type SharedValue, useAnimatedStyle } from "react-native-reanimated";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import type { Art, Film } from "./data";
import { fonts, tight } from "./theme";

const CREAM = "#FCEBD9";
const INK = "#26101F";

/** Every poster is two layers of flat shapes: one far away, one close. */
const FAR: Record<Art, ReactNode> = {
  ferry: <Circle cx={200} cy={238} r={84} fill={CREAM} />,
  mountain: <Circle cx={226} cy={246} r={50} fill="#FF8496" />,
  thunder: (
    <G fill={INK}>
      <Circle cx={104} cy={262} r={48} />
      <Circle cx={168} cy={234} r={64} />
      <Circle cx={226} cy={268} r={42} />
      <Rect x={104} y={250} width={122} height={60} />
    </G>
  ),
  gardener: <Circle cx={84} cy={256} r={46} fill={CREAM} />,
};

const NEAR: Record<Art, ReactNode> = {
  ferry: (
    <>
      <Rect x={146} y={204} width={26} height={44} fill="#C8304C" />
      <Rect x={92} y={242} width={122} height={44} fill="#FFFFFF" />
      <Path d="M34 280H270L238 346H66Z" fill={INK} />
      <Rect x={-80} y={330} width={460} height={120} fill="#7A2350" />
    </>
  ),
  mountain: (
    <>
      <Path d="M-70 430L138 198L346 430Z" fill={CREAM} />
      <Path d="M138 198L346 430H196L150 330L172 288Z" fill="#B9C3EA" />
    </>
  ),
  thunder: <Path d="M176 268L104 352H152L128 424L222 330H172L206 268Z" fill="#D8344F" />,
  gardener: (
    <>
      <Path d="M196 300H206V430H196Z" fill="#8FCBA6" />
      <Path d="M201 412C150 412 122 380 116 338C164 340 198 366 201 412Z" fill="#8FCBA6" />
      <Path
        d="M144 214C138 292 164 322 201 322C238 322 264 292 258 214L230 250L201 204L172 250Z"
        fill="#FF8496"
      />
    </>
  ),
};

type Props = {
  film: Film;
  width: number;
  height: number;
  /** How many posters away from the middle, for the depth between the layers. */
  away?: SharedValue<number>;
};

export function Poster({ film, width, height, away }: Props) {
  const far = useAnimatedStyle(() => ({
    transform: [{ translateX: (away?.get() ?? 0) * width * -0.3 }],
  }));
  const near = useAnimatedStyle(() => ({
    transform: [{ translateX: (away?.get() ?? 0) * width * 0.16 }],
  }));
  // The longest line of the title decides how large it can be set.
  const longest = Math.max(...film.title.map((line) => line.length));
  const size = Math.min(width * 0.24, height * 0.2, (width * 0.87) / (longest * 0.555));

  return (
    <View style={[styles.poster, { width, height, backgroundColor: film.ground }]}>
      <Animated.View style={[StyleSheet.absoluteFill, far]}>
        <Layer>{FAR[film.id]}</Layer>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, near]}>
        <Layer>{NEAR[film.id]}</Layer>
      </Animated.View>
      <Text
        maxFontSizeMultiplier={1}
        style={[
          styles.title,
          { padding: width * 0.06, color: film.word, fontSize: size, lineHeight: size * 0.96 },
        ]}
      >
        {film.title.join("\n")}
      </Text>
    </View>
  );
}

/** Fills the poster from the bottom, so the ground shapes always reach its edge. */
function Layer({ children }: { children: ReactNode }) {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 300 420"
      preserveAspectRatio="xMidYMax slice"
      style={styles.layer}
      aria-hidden
    >
      {children}
    </Svg>
  );
}

const styles = StyleSheet.create({
  poster: { overflow: "hidden", borderRadius: 18 },
  // The shapes run on past the paper, so nothing is cut while the layers move.
  layer: { overflow: "visible" },
  title: { ...tight, fontFamily: fonts.poster, textTransform: "uppercase" },
});
