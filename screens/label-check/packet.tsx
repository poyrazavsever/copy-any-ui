import type { ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import type { Kind } from "./data";
import { colors } from "./theme";

/** Words on the two light colours are dark, on the others white. */
export const inkOn = (colour: string) =>
  colour === colors.mauve || colour === colors.lilac ? colors.ink : colors.paper;

/** The cut edge of a bag: `teeth` small triangles, 10 wide each. */
function teeth(count: number) {
  let path = "M0 10";
  for (let i = 0; i < count; i++) path += `L${i * 10 + 5} 0L${i * 10 + 10} 10`;
  return `${path}Z`;
}

type Props = {
  kind: Kind;
  colour: string;
  /** 1 on the label page; smaller on the shelf. */
  scale?: number;
  children: ReactNode;
};

/** A bag, a box or a jar. The body grows with what is printed on it; only the top is drawn. */
export function PacketShape({ kind, colour, scale = 1, children }: Props) {
  const count = scale === 1 ? 32 : 13;
  const edge = (
    <Svg
      width="100%"
      height={9 * scale + 1}
      viewBox={`0 0 ${count * 10} 10`}
      preserveAspectRatio="none"
    >
      <Path d={teeth(count)} fill={colour} />
    </Svg>
  );
  const fold = {
    height: Math.max(2, 2 * scale),
    marginTop: 12 * scale,
    backgroundColor: inkOn(colour),
  };

  return (
    <View style={styles.packet}>
      <View aria-hidden>
        {kind === "bag" && edge}
        {kind === "box" && (
          <Svg width="100%" height={20 * scale} viewBox="0 0 320 20" preserveAspectRatio="none">
            <Path d="M14 0H306L320 20H0Z" fill={colour} />
            <Path d="M14 0H306L320 20H0Z" fill={colors.ink} opacity={0.28} />
          </Svg>
        )}
        {kind === "jar" && (
          <View style={{ alignItems: "center" }}>
            <View style={[styles.lid, { height: 30 * scale, borderRadius: 7 * scale }]} />
            <View style={{ width: "80%", height: 8 * scale, backgroundColor: colour }} />
          </View>
        )}
      </View>
      <View
        style={[
          styles.body,
          { backgroundColor: colour },
          kind === "jar" && {
            borderTopLeftRadius: 26 * scale,
            borderTopRightRadius: 26 * scale,
            borderBottomLeftRadius: 16 * scale,
            borderBottomRightRadius: 16 * scale,
          },
        ]}
      >
        {kind === "bag" && <View aria-hidden style={[styles.fold, fold]} />}
        {children}
      </View>
      {kind === "bag" && (
        <View aria-hidden style={styles.under}>
          {edge}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  packet: { flex: 1 },
  body: { flex: 1 },
  // Overlaps by a pixel, so no light line shows between the edge and the bag.
  under: { marginTop: -1, transform: [{ rotate: "180deg" }] },
  fold: { opacity: 0.3 },
  lid: { width: "88%", backgroundColor: colors.ink },
});
