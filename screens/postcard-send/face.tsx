import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { type Crop, type Front, type Person, PHOTOS } from "./data";
import { colors, fonts, tight } from "./theme";

/** How large the photo lies behind the frame, and how far it can move in each direction. */
export function cropOf(ratio: number, crop: Crop, width: number, height: number) {
  const zoom = crop.close ? 1.6 : 1;
  const wide = Math.max(width, height * ratio) * zoom;
  const high = wide / ratio;
  return { wide, high, restX: wide - width, restY: high - height };
}

/** Where the photo lies inside the card. */
export function frameOf(front: Front, width: number, height: number) {
  const edge = front.border ? width * 0.045 : 0;
  // With words the border is wider at the foot, and the words are printed there.
  const foot = front.border && front.words.trim() ? width * 0.105 : edge;
  return { edge, foot, width: width - edge * 2, height: height - edge - foot };
}

type FrontProps = { front: Front; width: number; height: number };

export function FrontFace({ front, width, height }: FrontProps) {
  const photo = PHOTOS.find((one) => one.id === front.photo);
  const frame = frameOf(front, width, height);
  const words = front.words.trim();
  if (!photo) return null;
  const { wide, high, restX, restY } = cropOf(photo.ratio, front.crop, frame.width, frame.height);

  return (
    <View style={[styles.face, { width, height }]}>
      <View
        style={{
          width: frame.width,
          height: frame.height,
          margin: frame.edge,
          marginBottom: 0,
          overflow: "hidden",
        }}
      >
        <Image
          source={photo.source}
          alt={photo.what}
          transition={160}
          style={{
            position: "absolute",
            width: wide,
            height: high,
            left: -restX * front.crop.x,
            top: -restY * front.crop.y,
          }}
        />
      </View>
      {words !== "" && (
        <View
          style={
            front.border
              ? [styles.printed, { height: frame.foot, left: frame.edge }]
              : [styles.tab, { paddingVertical: width * 0.02, paddingHorizontal: width * 0.04 }]
          }
        >
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1}
            style={[styles.words, { fontSize: width * 0.049 }]}
          >
            {words}
          </Text>
        </View>
      )}
    </View>
  );
}

type BackProps = { text: string; person: Person; width: number; height: number };

/** Words on the left, the address on the right, the way the post wants it. */
export function BackFace({ text, person, width, height }: BackProps) {
  const size = width * 0.0345;
  const pad = width * 0.045;
  return (
    <View style={[styles.face, { width, height, flexDirection: "row" }]}>
      <View style={{ width: "52%", padding: pad }}>
        <Text
          maxFontSizeMultiplier={1}
          style={[styles.text, { fontSize: size, lineHeight: size * 1.36 }]}
        >
          {text}
        </Text>
      </View>
      <View style={[styles.half, { marginVertical: pad, paddingRight: pad, paddingLeft: pad }]}>
        <View style={styles.stamp}>
          <Stamp size={width * 0.155} />
        </View>
        <View>
          {[person.name, ...person.address].map((line) => (
            <View key={line} style={styles.addressLine}>
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={1}
                style={[styles.text, { fontSize: size, lineHeight: size * 1.75 }]}
              >
                {line}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

/** Our own stamp: a sun over two waves. The holes along the edge are cut with the card's white. */
function Stamp({ size }: { size: number }) {
  const holes = [0, 1, 2, 3, 4, 5, 6];
  return (
    <Svg width={size} height={size * 1.2} viewBox="0 0 60 72">
      <Rect width={60} height={72} fill={colors.line} />
      <Rect x={5} y={5} width={50} height={62} fill={colors.sea} />
      <Circle cx={30} cy={31} r={13} fill={colors.red} />
      <Path d="M5 41Q13 34 21.700 41T38.300 41T55 41V67H5Z" fill={colors.card} />
      <Path d="M5 54Q13 47 21.700 54T38.300 54T55 54V67H5Z" fill={colors.sea} />
      {holes.map((hole) => (
        <Circle key={`top${hole}`} cx={hole * 10} cy={0} r={2.8} fill={colors.card} />
      ))}
      {holes.map((hole) => (
        <Circle key={`foot${hole}`} cx={hole * 10} cy={72} r={2.8} fill={colors.card} />
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((hole) => (
        <Circle key={`left${hole}`} cx={0} cy={hole * 10.3} r={2.8} fill={colors.card} />
      ))}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((hole) => (
        <Circle key={`right${hole}`} cx={60} cy={hole * 10.3} r={2.8} fill={colors.card} />
      ))}
    </Svg>
  );
}

const styles = StyleSheet.create({
  face: { overflow: "hidden", borderRadius: 3, backgroundColor: colors.card },
  printed: { position: "absolute", bottom: 0, right: 0, justifyContent: "center" },
  tab: { position: "absolute", left: 0, bottom: 0, backgroundColor: colors.card },
  words: { ...tight, fontFamily: fonts.fat, letterSpacing: -0.3, color: colors.sea },
  text: { ...tight, fontFamily: fonts.body, color: colors.ink },
  half: {
    flex: 1,
    justifyContent: "space-between",
    borderLeftWidth: 1,
    borderColor: colors.line,
  },
  stamp: { alignItems: "flex-end" },
  addressLine: { borderBottomWidth: 1, borderColor: colors.line },
});
