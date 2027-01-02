import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { Canvas } from "./canvas";
import { arc, type Point, toPath } from "./line";
import { measure, type Shape } from "./measure";
import { Header, Ink, Say } from "./parts";
import { colors, fonts, tight } from "./theme";

const BOX = { wide: 300, high: 300 };
const CHOICES: { id: Shape; name: string; lines: string[]; say: string; marks: Point[] }[] = [
  {
    id: "circle",
    name: "Circle",
    lines: [toPath(arc(150, 150, 106, 106))],
    say: "Once round, without lifting.",
    marks: [
      [150, 42],
      [258, 150],
      [150, 258],
      [42, 150],
    ],
  },
  {
    id: "oval",
    name: "Oval",
    lines: [toPath(arc(150, 150, 126, 76))],
    say: "Once round, longer than high.",
    marks: [
      [150, 74],
      [274, 150],
      [150, 226],
      [26, 150],
    ],
  },
  {
    id: "square",
    name: "Square",
    lines: ["M56 56H244V244H56Z"],
    say: "Four sides in one long line.",
    marks: [
      [54, 54],
      [246, 54],
      [246, 246],
      [54, 246],
    ],
  },
];

type Props = {
  shape: Shape;
  /** Everything you drew of this shape, oldest first. */
  tries: Point[][];
  /** The paper is empty and waits for the next one. */
  blank: boolean;
  onShape: (shape: Shape) => void;
  onStart: () => void;
  onLine: (points: Point[]) => void;
};

/** Draw a shape freehand and see how even it was. Touch the paper to draw the next one. */
export function Shapes({ shape, tries, blank, onShape, onStart, onLine }: Props) {
  const { name, say, marks } = CHOICES.find((choice) => choice.id === shape) ?? CHOICES[0];
  const last = blank ? undefined : tries[tries.length - 1];
  const result = useMemo(() => last && measure(shape, last), [shape, last]);
  const recent = useMemo(
    () =>
      tries
        .map((line, i) => ({ number: i + 1, d: toPath(line), score: measure(shape, line).score }))
        .filter((one) => one.score !== null)
        .slice(-5),
    [shape, tries],
  );
  const scored = result && result.score !== null ? result : undefined;

  return (
    <View style={styles.page}>
      <View style={styles.paper}>
        <Header choices={CHOICES} chosen={shape} onChoose={onShape} />
        <Canvas
          box={BOX}
          label={scored ? `Your ${shape}, ${scored.score} out of 100` : `Paper for a ${shape}`}
          kept={last}
          onStart={onStart}
          onLine={onLine}
          over={(place) => {
            if (!scored) return null;
            const { x, y, scale } = place(scored.middle);
            const size = Math.min(scored.room * 0.86, 92) * scale;
            return (
              <View aria-hidden style={[styles.middle, { left: x - 120, top: y - size * 0.72 }]}>
                <Text
                  allowFontScaling={false}
                  style={[styles.score, { fontSize: size, lineHeight: size * 1.1 }]}
                >
                  {scored.score}
                </Text>
                {scored.room > 50 && (
                  <Text maxFontSizeMultiplier={1.1} style={styles.of}>
                    out of 100
                  </Text>
                )}
              </View>
            );
          }}
        >
          {!scored &&
            marks.map(([x, y]) => (
              <Circle key={`${x} ${y}`} cx={x} cy={y} r={6} fill={colors.guide} />
            ))}
          {scored && <Ink lines={[scored.truth]} color={colors.guide} />}
          {last && <Ink lines={[toPath(last)]} />}
          {scored && <Ink lines={[scored.off]} color={colors.vermilion} />}
        </Canvas>
        <View aria-live="polite" style={styles.words}>
          <Say>{result?.says ?? say}</Say>
          <Text maxFontSizeMultiplier={1.3} style={styles.note}>
            {last ? "Touch the paper to draw another." : "Start at any dot."}
          </Text>
        </View>
      </View>

      <View
        role="list"
        aria-label={`The last ${recent.length} of ${name.toLowerCase()} practice`}
        style={styles.recent}
      >
        {recent.map((one) => (
          <View
            key={one.number}
            role="listitem"
            aria-label={`${one.score} out of 100`}
            style={styles.one}
          >
            <Svg width={44} height={44} viewBox="20 20 260 260">
              <Ink lines={[one.d]} wide={11} />
            </Svg>
            <Text maxFontSizeMultiplier={1.3} style={styles.small}>
              {one.score}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  paper: { flex: 1, backgroundColor: colors.paper },
  middle: { position: "absolute", width: 240, alignItems: "center", pointerEvents: "none" },
  score: { ...tight, fontFamily: fonts.light, letterSpacing: -3, color: colors.ink },
  of: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.soft },
  words: { gap: 4, paddingHorizontal: 24, paddingTop: 8, paddingBottom: 20 },
  note: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.soft },
  recent: { flexDirection: "row", paddingHorizontal: 12, paddingTop: 18, paddingBottom: 8 },
  one: { width: "20%", alignItems: "center", gap: 6 },
  small: { ...tight, fontFamily: fonts.medium, fontSize: 16, lineHeight: 20, color: colors.ink },
});
