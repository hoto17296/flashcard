export interface Card {
  question: string;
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
