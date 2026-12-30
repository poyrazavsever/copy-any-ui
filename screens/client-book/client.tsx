import { Image } from "expo-image";
import { ArrowLeft, Check, type LucideIcon, Mail, Phone } from "lucide-react-native";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Client, euros, type Meeting, MONTH, STAGES, weekday } from "./data";
import { colors, fonts, tight } from "./theme";

type Props = {
  client: Client;
  /** The next one, if there is one. */
  meeting?: Meeting;
  onChange: (part: Partial<Client>) => void;
  onBack: () => void;
};

export function ClientPage({ client, meeting, onChange, onBack }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const at = STAGES.findIndex((stage) => stage.id === client.stage);
  const stage = STAGES[at];
  const top = insets.top + height * 0.3;

  const finish = () => {
    const next = STAGES[at + 1];
    onChange(next ? { stage: next.id } : { closed: true });
  };

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 16 }}>
        <View style={[styles.top, { height: top }]}>
          <Image
            alt=""
            source={client.photo}
            contentFit="contain"
            // Taller than its place, so the cut edges of the shoulders stay out of sight.
            style={[styles.photo, { top: insets.top + 4, height: (height * 0.3) / 0.78 }]}
          />
          <Pressable
            role="button"
            aria-label="Back"
            onPress={onBack}
            style={({ pressed }) => [
              styles.back,
              { top: insets.top + 6 },
              pressed && { opacity: 0.6 },
            ]}
          >
            <ArrowLeft size={24} color={colors.onBlack} />
          </Pressable>
        </View>
        <View style={styles.body}>
          <Text role="heading" maxFontSizeMultiplier={1.15} style={styles.name}>
            {client.name}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.quiet}>
            {client.company}
          </Text>
          {meeting && (
            <Text maxFontSizeMultiplier={1.3} style={styles.quiet}>
              Meeting on {weekday(meeting.day)} {meeting.day} {MONTH.name}
            </Text>
          )}

          <View style={styles.deal}>
            <Text maxFontSizeMultiplier={1.2} style={styles.dealName}>
              {client.deal}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.dealName}>
              {euros(client.sum)}
            </Text>
          </View>
          <View role="radiogroup" aria-label="Step of the deal" style={styles.steps}>
            {STAGES.map((step, index) => (
              <Pressable
                key={step.id}
                role="radio"
                aria-checked={index === at}
                onPress={() => onChange({ stage: step.id, closed: false })}
                style={styles.step}
              >
                <View style={[styles.bar, index <= at && { backgroundColor: colors.black }]} />
                <Text
                  maxFontSizeMultiplier={1.15}
                  style={[styles.stepName, index === at && styles.stepOn]}
                >
                  {step.name}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.next}>
            <View aria-live="polite" style={styles.nextWords}>
              <Text maxFontSizeMultiplier={1.3} style={styles.quiet}>
                Next step
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.nextName}>
                {client.closed ? "All done here" : stage?.next}
              </Text>
            </View>
            {!client.closed && (
              <Pressable
                role="button"
                aria-label={`${stage?.next}, done`}
                onPress={finish}
                style={({ pressed }) => [styles.tick, pressed && { opacity: 0.6 }]}
              >
                <Check size={26} strokeWidth={2.6} color={colors.ink} />
              </Pressable>
            )}
          </View>
        </View>
      </ScrollView>
      <View style={[styles.foot, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Reach icon={Phone} label="Call" to={`tel:${client.phone}`} />
        <Reach icon={Mail} label="Write" to={`mailto:${client.mail}`} />
      </View>
    </View>
  );
}

/** Hands over to the phone's own call or mail app. Does nothing on a device without one. */
function Reach({ icon: Icon, label, to }: { icon: LucideIcon; label: string; to: string }) {
  return (
    <Pressable
      role="button"
      onPress={() => Linking.openURL(to).catch(() => undefined)}
      style={({ pressed }) => [styles.reach, pressed && { opacity: 0.8 }]}
    >
      <Icon size={21} strokeWidth={2} color={colors.lime} />
      <Text maxFontSizeMultiplier={1.3} style={styles.reachWord}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.stone },
  top: { overflow: "hidden", backgroundColor: colors.lime },
  photo: { position: "absolute", left: 0, right: 0 },
  back: {
    position: "absolute",
    left: 16,
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.black,
    borderRadius: 14,
  },
  body: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 18 },
  name: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -1.8,
    color: colors.ink,
  },
  quiet: { ...tight, fontFamily: fonts.body, fontSize: 16, lineHeight: 22, color: colors.muted },
  deal: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    columnGap: 16,
    marginTop: 26,
  },
  dealName: { ...tight, fontFamily: fonts.bold, fontSize: 18, lineHeight: 24, color: colors.ink },
  steps: { flexDirection: "row", gap: 6, marginTop: 4 },
  step: { flex: 1, minHeight: 52, justifyContent: "center", gap: 8 },
  bar: { height: 8, backgroundColor: colors.stoneDeep, borderRadius: 4 },
  stepName: { ...tight, fontFamily: fonts.body, fontSize: 15, color: colors.muted },
  stepOn: { fontFamily: fonts.bold, color: colors.ink },
  next: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 88,
    marginTop: 18,
    paddingLeft: 18,
    paddingRight: 14,
    paddingVertical: 14,
    backgroundColor: colors.stoneLight,
    borderRadius: 18,
  },
  nextWords: { flex: 1, gap: 2 },
  nextName: {
    ...tight,
    fontFamily: fonts.medium,
    fontSize: 23,
    lineHeight: 28,
    letterSpacing: -0.7,
    color: colors.ink,
  },
  tick: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.lime,
    borderRadius: 14,
  },
  foot: { flexDirection: "row", gap: 6, paddingHorizontal: 12, paddingTop: 8 },
  reach: {
    flex: 1,
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: colors.black,
    borderRadius: 18,
  },
  reachWord: { ...tight, fontFamily: fonts.bold, fontSize: 18, color: colors.onBlack },
});
