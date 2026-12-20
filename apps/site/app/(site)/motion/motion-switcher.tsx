"use client";

import { useEffect, useState } from "react";
import { isPreset, LAB_PRESETS, type LabPresetName, presetCss } from "./motion-presets";

/** Lets a person feel each pattern in the three motion characters. Lab only. */
export function MotionSwitcher() {
  const [name, setName] = useState<LabPresetName>("lively");
  useEffect(() => {
    const saved = localStorage.getItem("lab-motion");
    if (isPreset(saved)) setName(saved);
  }, []);
  useEffect(() => {
    localStorage.setItem("lab-motion", name);
  }, [name]);
  return (
    <div className="fixed bottom-6 left-6 z-50 flex gap-1 rounded-full border bg-background/90 p-1 text-sm shadow-lg backdrop-blur">
      <style>{presetCss(name)}</style>
      {(Object.keys(LAB_PRESETS) as LabPresetName[]).map((n) => (
        <button
          key={n}
          type="button"
          aria-pressed={n === name}
          onClick={() => setName(n)}
          className={`rounded-full px-3 py-1 ${
            n === name ? "bg-primary text-primary-foreground" : "text-muted-foreground"
          }`}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
