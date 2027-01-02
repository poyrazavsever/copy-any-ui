import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  Easing,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Aim } from "./aim";
import { Clubs } from "./clubs";
import { Course } from "./course";
import { CLUBS, type Hit } from "./data";
import { Tabs } from "./parts";
import { clubFor, landed, type Play, standing, suggest, towards } from "./play";
import { Putts } from "./putts";
import { between, FIELD, type Spot } from "./shapes";
import { colors, fonts, tight } from "./theme";

const SETTLE = { mass: 1, stiffness: 170, damping: 24 };

type Props = {
  play: Play;
  onPlay: (play: Play) => void;
  onHit: (hit: Hit) => void;
  onFinish: (putts: number) => void;
  onPage: (page: "hole" | "card" | "round") => void;
};

export function HolePage({ play, onPlay, onHit, onFinish, onPage }: Props) {
  const still = useReducedMotion();
  const { hole, ball, strokes, onGreen } = standing(play);
  const metresTo = (spot: Spot) => Math.round(between(ball, spot) * hole.scale);
  const [aim, setAim] = useState(() => suggest(hole, ball));
  const [club, setClub] = useState(() => clubFor(metresTo(aim)));
  const [flying, setFlying] = useState(false);
  const [size, setSize] = useState({ width: 0, height: 0, top: 0 });
  // The same two places again for the UI thread: where you aim, and where the ball is.
  const at = { x: useSharedValue(aim.x), y: useSharedValue(aim.y) };
  const from = { x: useSharedValue(ball.x), y: useSharedValue(ball.y) };
  const lift = useSharedValue(1);

  // The field fills what the tabs and the clubs leave free.
  const room = size.height - size.top;
  const k = Math.min(size.width / FIELD.width, room / (FIELD.height + 2));
  const place = { k, x: (size.width - FIELD.width * k) / 2, y: size.top };
  const left = hole.flag.x > FIELD.width / 2;

  const aimAt = (spot: Spot, glide = true) => {
    at.x.set(glide && !still ? withSpring(spot.x, SETTLE) : spot.x);
    at.y.set(glide && !still ? withSpring(spot.y, SETTLE) : spot.y);
    setAim(spot);
  };
  const drag = (x: number, y: number) => {
    setAim({ x, y });
    setClub(clubFor(metresTo({ x, y })));
  };
  const pick = (index: number) => {
    setClub(index);
    const spot = towards(hole, ball, aim, CLUBS[index]?.metres ?? 0);
    aimAt({
      x: Math.min(FIELD.width - 3, Math.max(3, spot.x)),
      y: Math.min(FIELD.height - 3, Math.max(3, spot.y)),
    });
  };
  /** Puts ball and aim where a new state of play wants them. */
  const settle = (next: Play) => {
    const now = standing(next);
    from.x.set(now.ball.x);
    from.y.set(now.ball.y);
    const spot = suggest(hole, now.ball);
    setClub(clubFor(between(now.ball, spot) * hole.scale));
    aimAt(spot);
    setFlying(false);
    onPlay(next);
  };
  const rest = () => {
    const next = landed(play, aim);
    if (!next.balls.at(-1)?.wet)
      onHit({
        hole: hole.number,
        metres: metresTo(aim),
        club: CLUBS[club]?.name ?? "",
        from: ball,
        to: aim,
      });
    settle(next);
  };
  const hit = () => {
    if (flying) return;
    if (still) return rest();
    setFlying(true);
    // The ball grows as it climbs towards you and shrinks as it comes down.
    lift.set(
      withSequence(
        withTiming(2.1, { duration: 420, easing: Easing.out(Easing.quad) }),
        withTiming(1, { duration: 420, easing: Easing.in(Easing.quad) }),
      ),
    );
    const flight = { duration: 840, easing: Easing.out(Easing.sin) };
    from.x.set(withTiming(aim.x, flight));
    from.y.set(
      withTiming(aim.y, flight, (finished) => {
        "worklet";
        if (finished) scheduleOnRN(rest);
      }),
    );
  };

  const undo = () => {
    if (!flying) settle({ ...play, balls: play.balls.slice(0, -1) });
  };

  const number = Math.min(size.width * 0.3, room * 0.24, 124);
  return (
    <View style={styles.screen}>
      <View
        style={styles.stage}
        onLayout={(event) => {
          const { width, height } = event.nativeEvent.layout;
          setSize((now) => ({ ...now, width, height }));
        }}
      >
        {k > 0 && (
          <View aria-hidden style={StyleSheet.absoluteFill}>
            <Course hole={hole} place={place} width={size.width} height={size.height} />
          </View>
        )}
        {k > 0 && (
          <Aim
            hole={hole}
            ball={ball}
            trail={[hole.tee, ...play.balls.map((one) => one.at)]}
            aim={aim}
            at={at}
            from={from}
            lift={lift}
            place={place}
            quiet={flying || onGreen}
            width={size.width}
            height={size.height}
            onDrag={drag}
            onAim={(spot) => {
              aimAt(spot);
              setClub(clubFor(metresTo(spot)));
            }}
          />
        )}
        <View
          onLayout={(event) => {
            const top = event.nativeEvent.layout.height;
            setSize((now) => ({ ...now, top }));
          }}
        >
          <Tabs page="hole" onPage={onPage} />
        </View>
        <View
          style={[
            styles.head,
            { top: size.top + 8 },
            left ? { left: 20 } : { right: 20, alignItems: "flex-end" },
          ]}
        >
          <Text
            role="heading"
            aria-label={`Hole ${hole.number}`}
            maxFontSizeMultiplier={1}
            style={[styles.number, { fontSize: number, lineHeight: number }]}
          >
            {hole.number}
          </Text>
          <Text maxFontSizeMultiplier={1.2} style={styles.par}>
            Par {hole.par}, {hole.metres} m
          </Text>
        </View>
      </View>
      {onGreen ? (
        <Putts strokes={strokes} onUndo={undo} onFinish={onFinish} />
      ) : (
        <Clubs
          club={club}
          strokes={strokes}
          wet={play.balls.at(-1)?.wet ?? false}
          busy={flying}
          onClub={pick}
          onHit={hit}
          onUndo={play.balls.length > 0 ? undo : undefined}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.rough },
  stage: { flex: 1, overflow: "hidden" },
  head: { position: "absolute", pointerEvents: "none" },
  number: { ...tight, fontFamily: fonts.heavy, letterSpacing: -2, color: colors.white },
  par: { ...tight, fontFamily: fonts.narrow, fontSize: 21, lineHeight: 26, color: colors.white },
});
