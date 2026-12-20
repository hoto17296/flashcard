const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
/** C から数えた各音名の半音数 */
const SEMITONES = [0, 2, 4, 5, 7, 9, 11];

export interface Note {
  /** 変化記号を除いた音の高さ（octave * 7 + 音名の index） */
  step: number;
  accidental: "sharp" | "flat" | null;
}

/** "C4", "F#5", "Bb3" のような音名を解析する。書式に合わない場合はエラーを出力して null を返す */
export function parseNote(note: string): Note | null {
  const m = /^([A-G])([#b]?)(\d)$/.exec(note.trim());
  if (!m) {
    console.error(`Invalid note: ${note}`);
    return null;
  }
  return {
    step: Number(m[3]) * 7 + LETTERS.indexOf(m[1]),
    accidental: m[2] === "#" ? "sharp" : m[2] === "b" ? "flat" : null,
  };
}

/** 半音単位の音の高さ（C0 = 0） */
export function toSemitone({ step, accidental }: Note): number {
  const natural = Math.floor(step / 7) * 12 + SEMITONES[step % 7];
  return natural + (accidental === "sharp" ? 1 : accidental === "flat" ? -1 : 0);
}
