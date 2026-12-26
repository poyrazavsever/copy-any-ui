/* One soft note for every pane, made on the spot: low glass sounds low, the top of the window high. */

const scale = [0, 2, 4, 7, 9];

export function makeNotes() {
  let audio: AudioContext | null = null;
  let room: DelayNode | null = null;

  return {
    on() {
      audio ??= new AudioContext();
      audio.resume();
      if (room) return;
      room = audio.createDelay(1);
      room.delayTime.value = 0.19;
      const back = audio.createGain();
      back.gain.value = 0.42;
      const dull = audio.createBiquadFilter();
      dull.type = "lowpass";
      dull.frequency.value = 1500;
      room.connect(dull).connect(back).connect(room);
      dull.connect(audio.destination);
    },
    off: () => audio?.suspend(),
    play(reed: number, step: number) {
      if (audio?.state !== "running" || !room) return;
      const now = audio.currentTime;
      const place = step * 1.6 + reed * 0.5;
      const degree = Math.round(place);
      const semis = scale[degree % 5] + 12 * Math.floor(degree / 5);
      const pitch = 146.83 * 2 ** (semis / 12);
      const out = audio.createGain();
      out.connect(audio.destination);
      out.connect(room);
      for (const [ratio, loud, long] of [
        [1, 0.13, 2.4],
        [2, 0.035, 1.5],
        [3.01, 0.012, 0.7],
      ]) {
        const tone = audio.createOscillator();
        const gain = audio.createGain();
        tone.frequency.value = pitch * ratio;
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(loud, now + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + long);
        tone.connect(gain).connect(out);
        tone.start(now);
        tone.stop(now + long);
      }
    },
    stop: () => audio?.close(),
  };
}
