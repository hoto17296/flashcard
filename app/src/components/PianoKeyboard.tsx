import type { FC } from "react";

import type { Clef } from "../types";
import { parseNote, toSemitone } from "./note";

const WHITE_WIDTH = 10;
const WHITE_HEIGHT = 42;
const BLACK_WIDTH = 6;
const BLACK_HEIGHT = 26;
const LINE_WIDTH = 0.5;

/** 白鍵の数（3オクターブ） */
const WHITE_COUNT = 21;

/** 鍵盤の左端の音（octave * 7 + 音名の index） */
const FIRST_STEP: Record<Clef, number> = {
  treble: 3 * 7 + 3, // F3 〜 E6
  bass: 2 * 7, // C2 〜 B4
};

interface Props {
  clef: Clef;
  /** 色を付ける音 */
  notes: string[];
}

/** 3オクターブ分の鍵盤 */
const PianoKeyboard: FC<Props> = ({ clef, notes }) => {
  const whiteKeys = Array.from({ length: WHITE_COUNT }, (_, i) => {
    const step = FIRST_STEP[clef] + i;
    return { step, semitone: toSemitone({ step, accidental: null }), x: i * WHITE_WIDTH };
  });
  // 次の白鍵との間が全音（半音2つ）のところに黒鍵を置く
  const blackKeys = whiteKeys.flatMap(({ semitone, x }, i) =>
    whiteKeys[i + 1]?.semitone === semitone + 2
      ? [{ semitone: semitone + 1, x: x + WHITE_WIDTH - BLACK_WIDTH / 2 }]
      : [],
  );

  const lowest = whiteKeys[0].semitone;
  const highest = whiteKeys[WHITE_COUNT - 1].semitone;
  const highlighted = new Set<number>();
  for (const note of notes) {
    const parsed = parseNote(note);
    if (!parsed) continue;
    const semitone = toSemitone(parsed);
    if (semitone < lowest || semitone > highest) {
      console.error(`Note out of keyboard range: ${note}`);
    }
    highlighted.add(semitone);
  }

  const width = WHITE_COUNT * WHITE_WIDTH + LINE_WIDTH;
  const height = WHITE_HEIGHT + LINE_WIDTH;

  return (
    <svg
      viewBox={`${-LINE_WIDTH / 2} ${-LINE_WIDTH / 2} ${width} ${height}`}
      style={{ width: "100%", height: "auto" }}
      role="img"
      aria-label={`鍵盤 ${clef === "treble" ? "ト音記号" : "ヘ音記号"}: ${notes.join(", ")}`}
      stroke="var(--color-text)"
      strokeWidth={LINE_WIDTH}
    >
      {whiteKeys.map(({ step, semitone, x }) => (
        <g key={semitone}>
          <rect
            x={x}
            y={0}
            width={WHITE_WIDTH}
            height={WHITE_HEIGHT}
            fill={highlighted.has(semitone) ? "var(--color-key-highlight)" : "#fff"}
          />
          {/* 位置の目印として、ドの鍵盤だけ音名を表示する */}
          {step % 7 === 0 && (
            <text
              x={x + WHITE_WIDTH / 2}
              y={WHITE_HEIGHT - 4}
              fontSize={6}
              textAnchor="middle"
              stroke="none"
              fill={highlighted.has(semitone) ? "#fff" : "var(--color-text-sub)"}
            >
              ド
            </text>
          )}
        </g>
      ))}
      {blackKeys.map(({ semitone, x }) => (
        <rect
          key={semitone}
          x={x}
          y={0}
          width={BLACK_WIDTH}
          height={BLACK_HEIGHT}
          fill={highlighted.has(semitone) ? "var(--color-key-highlight)" : "var(--color-text)"}
        />
      ))}
    </svg>
  );
};

export default PianoKeyboard;
