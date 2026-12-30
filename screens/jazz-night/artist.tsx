import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { ChevronRight } from "lucide-react-native";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MUSICIAN, RECORDS } from "./data";
import { Back } from "./parts";
import { colors, fonts, tight } from "./theme";

type Props = {
  following: boolean;
  onFollow: () => void;
  onRecord: (index: number) => void;
  onBack: () => void;
};

/** The musician: a large portrait with the name across it, a few words, and where he plays. */
export function ArtistPage({ following, onFollow, onRecord, onBack }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const photo = Math.min(width * 1.2, height * 0.56);
  const big = Math.min(104, width * 0.25);

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>
        <View style={{ height: photo }}>
          <Image
            source={MUSICIAN.photo}
            alt=""
            contentPosition="top"
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={[colors.oxbloodClear, colors.oxblood]}
            style={[styles.shade, { height: photo * 0.4 }]}
          />
          <Back label="Back to the player" top={insets.top + 4} onPress={onBack} />
        </View>
        <View style={styles.body}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.name, { fontSize: big, lineHeight: big * 0.9, marginTop: -big * 1.15 }]}
          >
            {`${MUSICIAN.first}\n${MUSICIAN.last}`}
          </Text>
          <Pressable
            role="button"
            aria-pressed={following}
            onPress={onFollow}
            style={({ pressed }) => [
              styles.follow,
              following && styles.followOn,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text
              maxFontSizeMultiplier={1.3}
              style={[styles.followText, following && { color: colors.cream }]}
            >
              {following ? "Following" : "Follow"}
            </Text>
          </Pressable>
          {MUSICIAN.about.map((part) => (
            <Text key={part} style={styles.about}>
              {part}
            </Text>
          ))}
          <Text role="heading" maxFontSizeMultiplier={1.2} style={styles.plays}>
            Plays on
          </Text>
          {RECORDS.map((record, i) => (
            <Pressable
              key={record.id}
              role="button"
              aria-label={`Play ${record.title}, ${record.part}`}
              onPress={() => onRecord(i)}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
            >
              <Image source={record.cover} alt="" style={styles.cover} />
              <View style={styles.rowText}>
                <Text maxFontSizeMultiplier={1.4} style={styles.record}>
                  {record.title}
                </Text>
                <Text maxFontSizeMultiplier={1.4} style={styles.part}>
                  {record.part}
                </Text>
              </View>
              <ChevronRight size={22} color={colors.creamMuted} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  shade: { position: "absolute", left: 0, right: 0, bottom: 0 },
  body: { paddingHorizontal: 20 },
  name: {
    ...tight,
    fontFamily: fonts.title,
    textTransform: "uppercase",
    letterSpacing: -1.5,
    color: colors.cream,
  },
  follow: {
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 18,
    marginBottom: 22,
    borderWidth: 1.5,
    borderColor: colors.cream,
    backgroundColor: colors.cream,
  },
  followOn: { borderColor: colors.rust, backgroundColor: colors.oxblood },
  followText: { ...tight, fontFamily: fonts.bold, fontSize: 17, color: colors.oxblood },
  about: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 28,
    marginBottom: 14,
    color: colors.cream,
  },
  plays: {
    ...tight,
    fontFamily: fonts.title,
    fontSize: 36,
    textTransform: "uppercase",
    marginTop: 14,
    marginBottom: 10,
    color: colors.cream,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 16, paddingVertical: 8 },
  cover: { width: 72, height: 72 },
  rowText: { flex: 1, gap: 3 },
  record: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.cream },
  part: { ...tight, fontFamily: fonts.body, fontSize: 16, color: colors.creamMuted },
});
