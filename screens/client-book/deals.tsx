import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Client, type ClientId, euros, STAGES, type StageId } from "./data";
import { type Tab, TabBar } from "./parts";
import { Step } from "./step";
import { colors, fonts, tight } from "./theme";

type Props = {
  clients: Client[];
  open?: StageId;
  onOpen: (stage?: StageId) => void;
  onClient: (id: ClientId) => void;
  onTab: (tab: Tab) => void;
};

export function Deals({ clients, open, onOpen, onClient, onTab }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const total = clients.reduce((sum, client) => sum + client.sum, 0);
  const size = Math.min(width * 0.18, height * 0.1, 80);

  return (
    <View style={styles.page}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + (height < 640 ? 10 : 28) },
        ]}
      >
        <View style={styles.head}>
          <Text
            role="heading"
            maxFontSizeMultiplier={1.1}
            style={[styles.total, { fontSize: size, lineHeight: size * 1.1 }]}
          >
            {euros(total)}
          </Text>
          <Text maxFontSizeMultiplier={1.3} style={styles.under}>
            in {clients.length} deals this spring
          </Text>
        </View>
        {STAGES.map((stage) => (
          <Step
            key={stage.id}
            stage={stage}
            clients={clients.filter((client) => client.stage === stage.id)}
            open={open === stage.id}
            onToggle={() => onOpen(open === stage.id ? undefined : stage.id)}
            onClient={onClient}
          />
        ))}
      </ScrollView>
      <TabBar tab="deals" onTab={onTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.black },
  scroll: { flex: 1 },
  content: { flexGrow: 1, gap: 6, paddingHorizontal: 12, paddingBottom: 10 },
  /** Takes the free height, so the steps stand at the thumb. */
  head: { flexGrow: 1, paddingHorizontal: 8, paddingBottom: 28 },
  total: {
    ...tight,
    fontFamily: fonts.medium,
    fontVariant: ["tabular-nums"],
    letterSpacing: -3.6,
    color: colors.onBlack,
  },
  under: {
    ...tight,
    fontFamily: fonts.body,
    fontSize: 18,
    lineHeight: 25,
    color: colors.onBlackMuted,
  },
});
