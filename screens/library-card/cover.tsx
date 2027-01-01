import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import type { Book, Shape } from "./data";
import { fonts, tight } from "./theme";

/** One simple shape for the lower half of each cover, on a field of 100 by 75. */
const SHAPES: Record<Shape, (color: string) => ReactNode> = {
  sun: (color) => <Circle cx={50} cy={75} r={42} fill={color} />,
  rails: (color) => <Path d="M36 75 47 8h6L64 75h-9L50 28 45 75Z" fill={color} />,
  arch: (color) => (
    <Path d="M14 75V44a36 36 0 0 1 72 0v31H66V46a16 16 0 0 0-32 0v29Z" fill={color} />
  ),
  drops: (color) => (
    <Path
      d="M8 58a26 9 0 1 0 52 0a26 9 0 1 0-52 0ZM54 32a19 6.500 0 1 0 38 0a19 6.500 0 1 0-38 0ZM18 24a11 4 0 1 0 22 0a11 4 0 1 0-22 0Z"
      fill={color}
    />
  ),
  panes: (color) => <Path d="M10 75V32L48 10v65ZM52 75V10l38 22v43Z" fill={color} />,
  legs: (color) => <Path d="M26 2h9v36h39v37h-9V47H35v28h-9Z" fill={color} />,
  waves: (color) => (
    <Path
      d="M0 24q12.500-14 25 0t25 0 25 0 25 0v12q-12.500 14-25 0t-25 0-25 0-25 0ZM0 56q12.500-14 25 0t25 0 25 0 25 0v19H0Z"
      fill={color}
    />
  ),
  keys: (color) => (
    <>
      {[4, 23, 42, 61, 80].map((x) => (
        <Rect key={x} x={x} y={18} width={16} height={57} fill={color} />
      ))}
    </>
  ),
  bridges: (color) => (
    <Path d="M0 30h100v45H92a17 17 0 0 0-34 0H42a17 17 0 0 0-34 0H0Z" fill={color} />
  ),
  moon: (color) => <Path d="M62 8a32 32 0 1 0 22 46A27 27 0 0 1 62 8Z" fill={color} />,
};

/** These run off both sides of the cover. */
const WIDE: Shape[] = ["waves", "bridges"];

/** A cover made only of its title and one shape. The type is as large as its longest word allows. */
export function Cover({ book, width }: { book: Book; width: number }) {
  const lines = linesOf(book.title);
  const longest = Math.max(...lines.map((line) => line.length), 6);
  const size = Math.min((width * 0.86) / (longest * 0.47), width * 0.27);
  return (
    <View
      aria-hidden
      style={[
        styles.cover,
        { width, height: width * 1.46, padding: width * 0.07, backgroundColor: book.paper },
      ]}
    >
      {lines.map((line) => (
        <Text
          key={line}
          numberOfLines={1}
          allowFontScaling={false}
          style={[styles.title, { fontSize: size, lineHeight: size * 0.98, color: book.print }]}
        >
          {line}
        </Text>
      ))}
      <View style={[styles.shape, { margin: -width * 0.07, marginTop: width * 0.04 }]}>
        <Svg
          width="100%"
          height="100%"
          viewBox="0 0 100 75"
          preserveAspectRatio={WIDE.includes(book.shape) ? "xMidYMax slice" : "xMidYMax meet"}
        >
          {SHAPES[book.shape](book.print)}
        </Svg>
      </View>
    </View>
  );
}

/** Short words share a line, so a title stands in two to four lines. */
function linesOf(title: string) {
  const lines: string[] = [];
  for (const word of title.toUpperCase().split(" ")) {
    const last = lines[lines.length - 1];
    if (last !== undefined && last.length + word.length < 8)
      lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

const styles = StyleSheet.create({
  cover: { overflow: "hidden", borderRadius: 3, boxShadow: "0 4px 10px rgba(42,32,41,0.18)" },
  title: { ...tight, fontFamily: fonts.narrow },
  shape: { flex: 1 },
});
