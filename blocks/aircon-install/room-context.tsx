"use client";

import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import { type Room, sizeRoom } from "./sum";

type RoomValue = {
  room: Room;
  change: (part: Partial<Room>) => void;
  result: ReturnType<typeof sizeRoom>;
};

const RoomContext = createContext<RoomValue | null>(null);

export function RoomProvider({ children }: { children: ReactNode }) {
  const [room, setRoom] = useState<Room>({ area: 20, side: "west", roof: true, people: 2 });
  const value = useMemo(
    () => ({
      room,
      change: (part: Partial<Room>) => setRoom((old) => ({ ...old, ...part })),
      result: sizeRoom(room),
    }),
    [room],
  );
  return <RoomContext.Provider value={value}>{children}</RoomContext.Provider>;
}

export function useRoom() {
  const value = useContext(RoomContext);
  if (!value) throw new Error("useRoom needs a RoomProvider around it");
  return value;
}
