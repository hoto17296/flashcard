import { parseNote, toSemitone } from "./components/note";
import type { StaffNotes } from "./types";

/** 続けて鳴らすときの音の間隔（秒） */
const INTERVAL = 0.3;
/** 1音の長さ（秒）。続けて鳴らすときは短くし、3音が1秒強で鳴り終わるようにする */
const SINGLE_DURATION = 1.2;
const SEQUENCE_DURATION = 0.6;
const ATTACK = 0.005;
const VOLUME = 0.2;

/** 倍音ごとの音量。ピアノらしくなるよう、高い倍音ほど小さく、早く減衰させる */
const PARTIALS = [1, 0.5, 0.25, 0.12, 0.06];

let context: AudioContext | null = null;

function playNote(ctx: AudioContext, frequency: number, start: number, duration: number) {
  PARTIALS.forEach((level, i) => {
    const end = start + duration / (1 + i * 0.3);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(VOLUME * level, start + ATTACK);
    gain.gain.exponentialRampToValueAtTime(0.0001, end);
    gain.connect(ctx.destination);

    const oscillator = ctx.createOscillator();
    oscillator.frequency.value = frequency * (i + 1);
    oscillator.connect(gain);
    oscillator.start(start);
    oscillator.stop(end);
  });
}

/**
 * 音を左から順番に鳴らす。両方の段に音がある場合、同じ順番の音は同時に鳴らす。
 * ブラウザの自動再生制限があるため、クリックなどのイベントハンドラーから呼び出すこと
 */
export function playNotes({ treble, bass }: StaffNotes) {
  context ??= new AudioContext();
  const ctx = context;
  if (ctx.state !== "running") void ctx.resume();

  const count = Math.max(treble.length, bass.length);
  const duration = count === 1 ? SINGLE_DURATION : SEQUENCE_DURATION;
  for (const notes of [treble, bass]) {
    notes.forEach((note, i) => {
      const parsed = parseNote(note);
      if (!parsed) return;
      // A4 = 440Hz（C0 から数えて 57 半音）
      const frequency = 440 * 2 ** ((toSemitone(parsed) - 57) / 12);
      playNote(ctx, frequency, ctx.currentTime + 0.02 + i * INTERVAL, duration);
    });
  }
}
