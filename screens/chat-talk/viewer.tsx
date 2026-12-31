import { Image } from "expo-image";
import { X } from "lucide-react-native";
import { useEffect } from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Photo } from "./data";
import { IconButton } from "./parts";
import { colors } from "./theme";

/** One photo on its own, over the whole page. */
export function Viewer({ photo, onClose }: { photo: Photo; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();

  useEffect(() => {
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });
    return () => listener.remove();
  }, [onClose]);

  return (
    <Animated.View
      aria-modal
      entering={still ? undefined : FadeIn.duration(180)}
      style={[StyleSheet.absoluteFill, styles.page]}
    >
      <Image source={photo.source} alt={photo.about} contentFit="contain" style={styles.photo} />
      <View style={[styles.close, { top: insets.top + 4 }]}>
        <IconButton icon={X} label="Close photo" onPress={onClose} color={colors.paper} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: "#07272B" },
  photo: { flex: 1 },
  close: { position: "absolute", right: 10 },
});
