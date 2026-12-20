import { useState, type FC } from "react";

import AnswerView from "../components/AnswerView";
import QuestionView from "../components/QuestionView";
import { playNotes } from "../pianoSound";
import type { Card } from "../types";

import styles from "./CardViewScreen.module.css";

interface Props {
  cards: Card[];
  /** 鍵盤の答えを表示したときに音を鳴らすか */
  soundEnabled: boolean;
  onFinish: () => void;
}

const CardViewScreen: FC<Props> = ({ cards, soundEnabled, onFinish }) => {
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const card = cards[index];
  const isLast = index === cards.length - 1;

  const handleShowAnswer = () => {
    setShowAnswer(true);
    if (soundEnabled && typeof card.answer !== "string") playNotes(card.answer.note);
  };

  const handleNext = () => {
    if (isLast) {
      onFinish();
    } else {
      setIndex(index + 1);
      setShowAnswer(false);
    }
  };

  return (
    <div className={`screen ${styles.screen}`}>
      <div className={styles.header}>
        <button type="button" className={styles.backButton} onClick={onFinish}>
          ← 戻る
        </button>
        <div className={styles.progress}>
          {index + 1} / {cards.length}
        </div>
      </div>
      <div className={styles.card}>
        <div className={styles.question}>
          <QuestionView question={card.question} />
        </div>
        {showAnswer && (
          <div className={styles.answer}>
            <AnswerView answer={card.answer} />
          </div>
        )}
      </div>
      <div className={styles.actions}>
        {!showAnswer ? (
          <button type="button" className={styles.actionButton} onClick={handleShowAnswer}>
            答えを見る
          </button>
        ) : (
          <button type="button" className={styles.actionButton} onClick={handleNext}>
            {isLast ? "おわり" : "次のカードへ"}
          </button>
        )}
      </div>
    </div>
  );
};

export default CardViewScreen;
