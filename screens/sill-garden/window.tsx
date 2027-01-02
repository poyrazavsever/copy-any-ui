import { StyleSheet, View } from "react-native";
import { colors } from "./theme";

/** The white frame of the window. The sky is the colour of what it stands on. */
export function Glass() {
  return (
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.bar, { left: "34.3%" }]} />
      <View style={[styles.bar, { left: "65.7%" }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: "absolute",
    top: 0,
    bottom: 0,
    width: 10,
    marginLeft: -5,
    backgroundColor: colors.wall,
  },
});
