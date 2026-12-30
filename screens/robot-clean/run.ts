import { useMemo, useState } from "react";
import {
  cancelAnimation,
  Easing,
  type SharedValue,
  useAnimatedReaction,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { batteryAfter, metres, minutes, PLAN, ROBOT, type RoomId } from "./data";
import { progressOn, type Route, routeFor } from "./route";

export type Stage = "ready" | "cleaning" | "paused" | "done";

export type Run = {
  stage: Stage;
  picked: RoomId[];
  route: Route;
  /** Centimetres driven, on the UI thread. */
  gone: SharedValue<number>;
  area: number;
  cleaned: number;
  minutesLeft: number;
  battery: number;
  /** The room it is in, or going home when there is none left. */
  roomName: string | undefined;
  toggle: (id: RoomId) => void;
  start: () => void;
  pause: () => void;
  finish: () => void;
};

/** Centimetres a second. A real robot takes half an hour; here a round lasts ten seconds. */
const SPEED = 850;

/** One round of cleaning. With a real robot, feed `gone` from its position instead. */
export function useRun(): Run {
  const still = useReducedMotion();
  const [picked, setPicked] = useState(ROBOT.rooms);
  const [stage, setStage] = useState<Stage>("ready");
  const [seen, setSeen] = useState(0);
  const gone = useSharedValue(0);
  const route = useMemo(() => routeFor(picked), [picked]);

  // The numbers follow in steps of half a metre of lane, not on every frame.
  useAnimatedReaction(
    () => (gone.get() >= route.total ? route.total : Math.floor(gone.get() / 50) * 50),
    (now, before) => {
      if (now !== before) scheduleOnRN(setSeen, now);
    },
    [route],
  );

  const start = () => {
    const left = route.total - gone.get();
    setStage("cleaning");
    const done = (finished?: boolean) => {
      "worklet";
      if (finished) scheduleOnRN(setStage, "done");
    };
    gone.set(
      still
        ? withDelay(600, withTiming(route.total, { duration: 0 }, done))
        : withTiming(route.total, { duration: (left / SPEED) * 1000, easing: Easing.linear }, done),
    );
  };

  const { part, room } = progressOn(route, seen);
  const rooms = PLAN.rooms.filter((one) => picked.includes(one.id));
  const area = rooms.reduce((sum, one) => sum + metres(one), 0);
  const cleaned = Math.round(area * part);
  return {
    stage,
    picked,
    route,
    gone,
    area,
    cleaned,
    minutesLeft: minutes(area - cleaned),
    battery: batteryAfter(cleaned),
    roomName: PLAN.rooms.find((one) => one.id === room)?.name,
    toggle: (id) =>
      setPicked(picked.includes(id) ? picked.filter((one) => one !== id) : [...picked, id]),
    start,
    pause: () => {
      cancelAnimation(gone);
      setStage("paused");
    },
    finish: () => {
      cancelAnimation(gone);
      gone.set(0);
      setStage("ready");
    },
  };
}
