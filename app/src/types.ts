export type Clef = "treble" | "bass";

/** 各段の音名の配列（音がない段は空配列）。音名 + 変化記号（省略可）+ オクターブ。例: "C4", "F#5", "Bb3" */
export type StaffNotes = Record<Clef, string[]>;

/** 大譜表（ト音記号とヘ音記号の2段の五線譜）に音符を表示する問題 */
export interface MusicNoteQuestion {
  type: "music_note";
  note: StaffNotes;
}

/** 文字列の場合はテキストの問題 */
export type Question = string | MusicNoteQuestion;

/** 鍵盤を表示し、正解の音に色を付ける答え */
export interface PianoKeyboardAnswer {
  type: "piano_keyboard";
  /** 鍵盤の上に表示するテキスト */
  text?: string;
  note: StaffNotes;
}

/** 文字列の場合はテキストの答え */
export type Answer = string | PianoKeyboardAnswer;

export interface Card {
  question: Question;
  answer: Answer;
}

export interface CardSet {
  id: string;
  title: string;
  order: number;
  tags?: string[];
  description?: string;
  cards: Card[];
  /** 指定されている場合、「ランダムN問」モードを選択できる。N=このカード集からランダムに出題する枚数 */
  randomCount?: number;
}

export type OrderMode = "sequential" | "shuffle" | "random";
