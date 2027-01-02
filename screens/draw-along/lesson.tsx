import { Undo2 } from "lucide-react-native";
import { useRef } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Canvas } from "./canvas";
import { Guide } from "./guide";
import { type Point, toPath } from "./line";
import { Button, Header, Ink, Say } from "./parts";
import type { SketchPage } from "./sketchbook";
import { ORDER, SUBJECTS, type SubjectId } from "./subjects";
import { colors, fonts, tight } from "./theme";

const BOX = { wide: 300, high: 316 };
const CHOICES = ORDER.map((id) => ({
  id,
  name: SUBJECTS[id].name,
  lines: SUBJECTS[id].steps.slice(0, 4).map((step) => toPath(step.guide)),
}));

type Props = {
  page: SketchPage;
  onLine: (points: Point[]) => void;
  onUndo: () => void;
  onStep: () => void;
  onSubject: (id: SubjectId) => void;
};

/** One guide at a time. Your lines stay, the guide goes. */
export function Lesson({ page, onLine, onUndo, onStep, onSubject }: Props) {
  const { name, steps } = SUBJECTS[page.subject];
  const step = steps[page.step];
  const next = ORDER[(ORDER.indexOf(page.subject) + 1) % ORDER.length];
  // The guide that is there when the page opens doesn't need to arrive.
  const opened = useRef(`${page.id} ${page.step}`);
  const now = `${page.id} ${page.step}`;
  const calm = opened.current === now;
  if (!calm) opened.current = "";

  const ink = <Ink lines={page.lines.map((line) => line.d)} />;

  return (
    <View style={styles.page}>
      <View style={styles.paper}>
        <Header choices={CHOICES} chosen={page.subject} onChoose={onSubject} />
        <Canvas
          box={BOX}
          label={`${name}, ${page.step} of ${steps.length} steps drawn`}
          kept={page.lines}
          onLine={onLine}
        >
          {step ? (
            <Guide key={now} line={step.guide} calm={calm}>
              {ink}
            </Guide>
          ) : (
            ink
          )}
        </Canvas>
      </View>

      <View style={styles.foot}>
        <View aria-live="polite" style={styles.words}>
          <Say>{step?.say ?? "That is all. Add what you like."}</Say>
          <Text maxFontSizeMultiplier={1.3} style={styles.count}>
            {step ? `Step ${page.step + 1} of ${steps.length}` : `All ${steps.length} steps`}
          </Text>
        </View>
        <View style={styles.actions}>
          <Button
            word="Undo the last line"
            quiet
            off={page.lines.length === 0}
            icon={<Undo2 size={23} strokeWidth={1.9} color={colors.ink} />}
            onPress={onUndo}
          />
          {step ? (
            <Button word={page.step + 1 < steps.length ? "Next step" : "Finish"} onPress={onStep} />
          ) : (
            <Button
              word={`Draw a ${SUBJECTS[next].name.toLowerCase()}`}
              onPress={() => onSubject(next)}
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  paper: { flex: 1, backgroundColor: colors.paper },
  foot: { gap: 16, paddingHorizontal: 24, paddingTop: 18, paddingBottom: 6 },
  words: { gap: 4 },
  count: { ...tight, fontFamily: fonts.body, fontSize: 15, lineHeight: 20, color: colors.soft },
  actions: { flexDirection: "row", gap: 10 },
});
