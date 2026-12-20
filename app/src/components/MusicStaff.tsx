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
const SCALE = 2.5;

/** 上段の第1線と下段の第5線の間隔 */
const STAFF_GAP = SPACE * 6;
const BRACE_WIDTH = 10;
/** 五線の左端 */
const STAFF_X = BRACE_WIDTH + 2;
const CLEF_X = STAFF_X + 4;
const SLOT_WIDTH = 30;
const ACCIDENTAL_WIDTH = 11;
const LEDGER_OVERHANG = 3;
const PADDING = 4;

/** 音符の開始位置（幅の広いヘ音記号に合わせ、上下の段でそろえる） */
const FIRST_NOTE_X = CLEF_X + Math.max(glyphs.trebleClef.w, glyphs.bassClef.w) + 10;

const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];

interface ClefInfo {
  /** 段の第1線の y 座標 */
  staffY: number;
  glyph: Glyph;
  /** glyph の基準線の位置 */
  linePos: number;
  /** 第1線の音の高さ（octave * 7 + 音名の index） */
  bottomStep: number;
}

const CLEFS: Record<Clef, ClefInfo> = {
  // ト音記号: 第1線 = E4、記号の基準は第2線 (G4)
  treble: { staffY: 0, glyph: glyphs.trebleClef, linePos: 2, bottomStep: 4 * 7 + 2 },
  // ヘ音記号: 第1線 = G2、記号の基準は第4線 (F3)
  bass: {
    staffY: STAFF_GAP + SPACE * 4,
    glyph: glyphs.bassClef,
    linePos: 6,
    bottomStep: 2 * 7 + 4,
  },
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

/** 段の中の位置から y 座標へ（その段の第1線が y=0、上がマイナス） */
const posToY = (pos: number) => -pos * HALF;

function layoutNotes(notes: string[], clef: Clef) {
  return notes.flatMap((note, i) => {
    const parsed = parseNote(note, clef);
    if (!parsed) {
      console.error(`Invalid note: ${note}`);
      return [];
    }
    const { pos, accidental } = parsed;
    const slotX = FIRST_NOTE_X + i * SLOT_WIDTH;
    const ledgerPositions: number[] = [];
    for (let p = -2; p >= pos; p -= 2) ledgerPositions.push(p);
    for (let p = 10; p <= pos; p += 2) ledgerPositions.push(p);
    return [
      {
        accidental,
        slotX,
        headX: slotX + ACCIDENTAL_WIDTH,
        y: posToY(pos),
        stemUp: pos < 4,
        ledgerPositions,
      },
    ];
  });
}

type NoteLayout = ReturnType<typeof layoutNotes>[number];

const glyphExtents = (glyph: Glyph, y: number) => [y + glyph.top, y + glyph.top + glyph.h];

/** 1段分の描画範囲に含まれる y 座標（その段の第1線が y=0） */
function staffExtents(clef: Clef, layout: NoteLayout[]): number[] {
  const { glyph, linePos } = CLEFS[clef];
  // 五線のすぐ外側の音までは常に範囲に含め、カードごとに五線の位置がずれないようにする
  const ys = [posToY(-3), posToY(11), ...glyphExtents(glyph, posToY(linePos))];
  for (const { accidental, y, stemUp } of layout) {
    ys.push(...glyphExtents(glyphs.quarterNote, y), stemUp ? y - STEM_LENGTH : y + STEM_LENGTH);
    if (accidental) ys.push(...glyphExtents(accidental, y));
  }
  return ys;
}

/** 2段をつなぐ波括弧のパス（中央の先端が x=0） */
function bracePath(top: number, bottom: number): string {
  const w = BRACE_WIDTH;
  const mid = (top + bottom) / 2;
  const at = (end: number, t: number) => end + (mid - end) * t;
  const half = (end: number) =>
    `M${w} ${end}C${-w * 0.2} ${at(end, 0.3)} ${w} ${at(end, 0.7)} 0 ${mid}` +
    `C${w * 1.4} ${at(end, 0.75)} ${w * 0.2} ${at(end, 0.35)} ${w} ${end}Z`;
  return half(top) + half(bottom);
}

interface StaffProps {
  clef: Clef;
  layout: NoteLayout[];
  /** 五線の右端 */
  endX: number;
}

/** 1段分の五線・音部記号・音符 */
const Staff: FC<StaffProps> = ({ clef, layout, endX }) => {
  const { staffY, glyph, linePos } = CLEFS[clef];
  const head = glyphs.quarterNote;
  return (
    <g transform={`translate(0 ${staffY})`}>
      {[0, 2, 4, 6, 8].map((pos) => (
        <rect
          key={pos}
          x={STAFF_X}
          y={posToY(pos) - LINE_WIDTH / 2}
          width={endX - STAFF_X}
          height={LINE_WIDTH}
        />
      ))}
      <path d={glyph.d} transform={`translate(${CLEF_X} ${posToY(linePos)})`} />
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
    </g>
  );
};

interface Props {
  notes: Record<Clef, string[]>;
}

/** 大譜表（ト音記号とヘ音記号の2段の五線譜） */
const MusicStaff: FC<Props> = ({ notes }) => {
  const treble = layoutNotes(notes.treble, "treble");
  const bass = layoutNotes(notes.bass, "bass");
  const columns = Math.max(notes.treble.length, notes.bass.length);
  const endX = FIRST_NOTE_X + columns * SLOT_WIDTH + PADDING;

  // 描画範囲（音部記号・音符・符幹・加線がすべて収まるように計算）
  const ys = [
    ...staffExtents("treble", treble).map((y) => y + CLEFS.treble.staffY),
    ...staffExtents("bass", bass).map((y) => y + CLEFS.bass.staffY),
  ];
  const top = Math.min(...ys) - PADDING;
  const height = Math.max(...ys) + PADDING - top;
  const width = endX + 2;

  const systemTop = CLEFS.treble.staffY + posToY(8) - LINE_WIDTH / 2;
  const systemBottom = CLEFS.bass.staffY + LINE_WIDTH / 2;

  const label = [
    notes.treble.length > 0 && `ト音記号: ${notes.treble.join(", ")}`,
    notes.bass.length > 0 && `ヘ音記号: ${notes.bass.join(", ")}`,
  ]
    .filter(Boolean)
    .join(" / ");

  return (
    <svg
      viewBox={`0 ${top} ${width} ${height}`}
      style={{ width: "100%", maxWidth: width * SCALE, height: "auto" }}
      role="img"
      aria-label={`大譜表 ${label}`}
      fill="currentColor"
    >
      <path d={bracePath(systemTop, systemBottom)} />
      <rect x={STAFF_X} y={systemTop} width={LINE_WIDTH} height={systemBottom - systemTop} />
      <Staff clef="treble" layout={treble} endX={endX} />
      <Staff clef="bass" layout={bass} endX={endX} />
    </svg>
  );
};

export default MusicStaff;
