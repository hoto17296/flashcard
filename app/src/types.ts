export type Clef = "treble" | "bass";

/** 五線譜に音符を表示する問題 */
export interface MusicNoteQuestion {
  type: "music_note";
  clef: Clef;
  /** 音名の配列。音名 + 変化記号（省略可）+ オクターブ。例: "C4", "F#5", "Bb3" */
  note: string[];
}

/** 文字列の場合はテキストの問題 */
export type Question = string | MusicNoteQuestion;

export interface Card {
  question: Question;
  answer: string;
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
