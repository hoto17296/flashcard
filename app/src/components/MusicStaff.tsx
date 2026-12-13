import type { FC } from "react";

import type { Clef } from "../types";
import { glyphs, type Glyph } from "./musicGlyphs";

/** 五線の間隔（glyph の座標系に合わせる） */
const SPACE = 7.75;
const HALF = SPACE / 2;
const LINE_WIDTH = 0.8;
const STEM_LENGTH = SPACE * 3.5;
const STEM_WIDTH = 1;
/** 描画時の拡大率（px / 単位） */
const SCALE = 3;

const CLEF_X = 4;
const SLOT_WIDTH = 30;
const ACCIDENTAL_WIDTH = 11;
const LEDGER_OVERHANG = 3;
const PADDING = 4;

const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];

interface ClefInfo {
  glyph: Glyph;
  /** glyph の基準線の位置 */
  linePos: number;
  /** 第1線の音の高さ（octave * 7 + 音名の index） */
  bottomStep: number;
}

const CLEFS: Record<Clef, ClefInfo> = {
  // ト音記号: 第1線 = E4、記号の基準は第2線 (G4)
  treble: { glyph: glyphs.trebleClef, linePos: 2, bottomStep: 4 * 7 + 2 },
  // ヘ音記号: 第1線 = G2、記号の基準は第4線 (F3)
  bass: { glyph: glyphs.bassClef, linePos: 6, bottomStep: 2 * 7 + 4 },
};

interface ParsedNote {
  /** 第1線を 0 とし、線と間を1つずつ数えた位置 */
  pos: number;
  accidental: Glyph | null;
}

function parseNote(note: string, clef: Clef): ParsedNote | null {
  const m = /^([A-G])([#b]?)(\d)$/.exec(note.trim());
  if (!m) return null;
  const step = Number(m[3]) * 7 + LETTERS.indexOf(m[1]);
  return {
    pos: step - CLEFS[clef].bottomStep,
    accidental: m[2] === "#" ? glyphs.sharp : m[2] === "b" ? glyphs.flat : null,
  };
}

/** 五線上の位置から y 座標へ（第1線が y=0、上がマイナス） */
const posToY = (pos: number) => -pos * HALF;

interface Props {
  clef: Clef;
  notes: string[];
}

const MusicStaff: FC<Props> = ({ clef, notes }) => {
  const clefInfo = CLEFS[clef];
  const clefY = posToY(clefInfo.linePos);
  const head = glyphs.quarterNote;
  const firstNoteX = CLEF_X + clefInfo.glyph.w + 10;

  const parsed = notes.flatMap((note) => {
    const p = parseNote(note, clef);
    if (!p) console.error(`Invalid note: ${note}`);
    return p ? [p] : [];
  });

  const layout = parsed.map(({ pos, accidental }, i) => {
    const slotX = firstNoteX + i * SLOT_WIDTH;
    const ledgerPositions: number[] = [];
    for (let p = -2; p >= pos; p -= 2) ledgerPositions.push(p);
    for (let p = 10; p <= pos; p += 2) ledgerPositions.push(p);
    return {
      accidental,
      slotX,
      headX: slotX + ACCIDENTAL_WIDTH,
      y: posToY(pos),
      stemUp: pos < 4,
      ledgerPositions,
    };
  });
  const staffEnd = firstNoteX + layout.length * SLOT_WIDTH + PADDING;

  // 描画範囲（clef・音符・符幹・加線がすべて収まるように計算）
  const glyphExtents = (glyph: Glyph, y: number) => [y + glyph.top, y + glyph.top + glyph.h];
  const ys = [posToY(0), posToY(8), ...glyphExtents(clefInfo.glyph, clefY)];
  for (const { accidental, y, stemUp } of layout) {
    ys.push(...glyphExtents(head, y), stemUp ? y - STEM_LENGTH : y + STEM_LENGTH);
    if (accidental) ys.push(...glyphExtents(accidental, y));
  }
  const top = Math.min(...ys) - PADDING;
  const height = Math.max(...ys) + PADDING - top;
  const width = staffEnd + 2;

  const label = `${clef === "treble" ? "ト音記号" : "ヘ音記号"}の五線譜: ${notes.join(", ")}`;

  return (
    <svg
      viewBox={`0 ${top} ${width} ${height}`}
      style={{ width: "100%", maxWidth: width * SCALE, height: "auto" }}
      role="img"
      aria-label={label}
      fill="currentColor"
    >
      {[0, 2, 4, 6, 8].map((pos) => (
        <rect
          key={pos}
          x={0}
          y={posToY(pos) - LINE_WIDTH / 2}
          width={staffEnd}
          height={LINE_WIDTH}
        />
      ))}
      <path d={clefInfo.glyph.d} transform={`translate(${CLEF_X} ${clefY})`} />
      {layout.map(({ accidental, slotX, headX, y, stemUp, ledgerPositions }, i) => (
        <g key={i}>
          {ledgerPositions.map((p) => (
            <rect
              key={p}
              x={headX - LEDGER_OVERHANG}
              y={posToY(p) - LINE_WIDTH / 2}
              width={head.w + LEDGER_OVERHANG * 2}
              height={LINE_WIDTH}
            />
          ))}
          {accidental && <path d={accidental.d} transform={`translate(${slotX} ${y})`} />}
          <path d={head.d} transform={`translate(${headX} ${y})`} />
          <rect
            x={stemUp ? headX + head.w - STEM_WIDTH : headX}
            y={stemUp ? y - STEM_LENGTH : y}
            width={STEM_WIDTH}
            height={STEM_LENGTH}
          />
        </g>
      ))}
    </svg>
  );
};

export default MusicStaff;
