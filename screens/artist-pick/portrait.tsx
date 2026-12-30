import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import type { Artist, Shape } from "./data";
import { colors } from "./theme";

/** The three outlines, for a box of this size. */
export function outline(shape: Shape, width: number, height: number) {
  if (shape === "circle") return { borderRadius: Math.max(width, height) / 2 };
  if (shape === "square") return { borderRadius: width * 0.1 };
  return {
    borderTopLeftRadius: width / 2,
    borderTopRightRadius: width / 2,
    borderBottomLeftRadius: width * 0.1,
    borderBottomRightRadius: width * 0.1,
  };
}

type Props = { artist: Artist; width: number; height: number; on: boolean };

/** One artist standing in their own shape: circle, arch or square. */
export function Portrait({ artist, width, height, on }: Props) {
  const tall = height * 0.94;
  // A narrow photo is filled by width, a wide one by height, so nobody floats.
  const photo = Math.max(tall, (width * 0.98) / artist.ratio);
  return (
    <View
      style={[
        styles.box,
        { width, height, backgroundColor: on ? colors.lemon : colors.shade },
        outline(artist.shape, width, height),
      ]}
    >
      <Image
        source={artist.photo}
        alt=""
        style={{ width: photo * artist.ratio, height: photo, marginTop: height - tall }}
      />
    </View>
  );
}

const styles = StyleSheet.create({ box: { overflow: "hidden", alignItems: "center" } });
