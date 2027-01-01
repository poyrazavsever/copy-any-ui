import { View } from "react-native";
import Svg, { G, Line, Rect, Text } from "react-native-svg";
import { BILL, type Crop, type Kind, WHOLE } from "./data";
import { fonts } from "./theme";

/** Height of a sheet for a width of one. */
export const TALL = 424 / 300;

type Props = { kind: Kind; width: number; grey?: boolean; crop?: Crop };

/** One sheet of paper, cut to `crop`. `width` is the width of what is left. */
export function Sheet({ kind, width, grey = false, crop = WHOLE }: Props) {
  const whole = width / (crop.right - crop.left);
  const height = whole * TALL;
  return (
    <View
      aria-hidden
      style={{
        width,
        height: height * (crop.bottom - crop.top),
        overflow: "hidden",
        backgroundColor: grey ? "#8A8A8A" : "#33393B",
      }}
    >
      <Svg
        width={whole}
        height={height}
        viewBox="0 0 300 424"
        style={{ position: "absolute", left: -crop.left * whole, top: -crop.top * height }}
      >
        <Print kind={kind} grey={grey} />
      </Svg>
    </View>
  );
}

/** What is printed on the sheets. Grey is a second set of inks, as there is no filter on phones. */
function Print({ kind, grey }: { kind: Kind; grey: boolean }) {
  const ink = grey ? "#2A2A2A" : "#1D2A3A";
  const brand = grey ? "#555555" : "#1F5FA8";
  const soft = grey ? "#C9C9C9" : "#C6D3E2";
  const words = (x: number, y: number, size: number, text: string, more: object = {}) => (
    <Text
      key={`${x}-${y}`}
      x={x}
      y={y}
      fontSize={size}
      fontFamily={fonts.body}
      fill={ink}
      {...more}
    >
      {text}
    </Text>
  );
  const strong = { fontFamily: fonts.strong };
  const right = { textAnchor: "end" } as const;
  const lines = (top: number, widths: number[]) =>
    widths.map((width, index) => (
      <Rect
        // biome-ignore lint/suspicious/noArrayIndexKey: a printed line is its place.
        key={top + index * 12}
        x={28}
        y={top + index * 12}
        width={width}
        height={4}
        fill={soft}
      />
    ));

  return (
    <>
      <Rect width={300} height={424} fill={grey ? "#F6F6F6" : "#FFFFFF"} />
      <Rect x={28} y={28} width={22} height={22} rx={11} fill={brand} />
      {words(58, 44, 14, BILL.from, { ...strong, fill: brand })}
      {kind === "bill" && (
        <G>
          {words(28, 88, 9.5, "Nils Arden")}
          {words(28, 101, 9.5, "14 Mill Lane")}
          {words(272, 88, 9.5, "3 March", right)}
          {words(28, 146, 17, "Your water bill", strong)}
          {words(28, 163, 9.5, "January and February")}
          {BILL.lines.map(([name = "", sum = ""], index) => (
            <G key={name}>
              {words(28, 196 + index * 22, 10.5, name)}
              {words(272, 196 + index * 22, 10.5, sum, right)}
              <Line x1={28} y1={203 + index * 22} x2={272} y2={203 + index * 22} stroke={soft} />
            </G>
          ))}
          {words(28, 274, 19, BILL.amount, strong)}
          {words(272, 272, 10.5, `Please pay by ${BILL.payBy}`, right)}
          {lines(304, [244, 232, 238, 120])}
          {words(28, 388, 9.5, "Reference 4471 208")}
        </G>
      )}
      {kind === "usage" && (
        <G>
          {words(28, 100, 17, "What you used", strong)}
          {words(28, 117, 9.5, "In cubic metres, every two months")}
          {[27, 34, 42, 38, 29, 31].map((used, index) => (
            <G key={used}>
              <Rect
                x={28 + index * 42}
                y={290 - used * 3.4}
                width={30}
                height={used * 3.4}
                fill={index === 5 ? brand : soft}
              />
              {words(43 + index * 42, 304, 9, `${used}`, { textAnchor: "middle" })}
            </G>
          ))}
          {lines(332, [244, 226, 240, 150])}
        </G>
      )}
      {kind === "pay" && (
        <G>
          {words(28, 100, 17, "Three ways to pay", strong)}
          {["At your bank", "At the counter", "Every two months, by itself"].map((way, index) => (
            <G key={way}>
              {words(28, 142 + index * 80, 12, `${index + 1}. ${way}`, strong)}
              {lines(154 + index * 80, [236, 244, 130])}
            </G>
          ))}
          {words(28, 388, 9.5, "Questions? We are in from 8 to 16.")}
        </G>
      )}
    </>
  );
}
