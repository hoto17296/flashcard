import { useState, type FC } from "react";

import type { CardSet, OrderMode } from "../types";

import styles from "./CardSetTopScreen.module.css";

interface Props {
  cardSet: CardSet;
  soundEnabled: boolean;
  onChangeSoundEnabled: (enabled: boolean) => void;
  onStart: (orderMode: OrderMode) => void;
  onBack: () => void;
}

const CardSetTopScreen: FC<Props> = ({
  cardSet,
  soundEnabled,
  onChangeSoundEnabled,
  onStart,
  onBack,
}) => {
  const [orderMode, setOrderMode] = useState<OrderMode>("sequential");
  const hasRandomMode = cardSet.randomCount != null;
  const hasSound = cardSet.cards.some(
    ({ answer }) => typeof answer !== "string" && answer.type === "piano_keyboard",
  );

  return (
    <div className="screen">
      <button type="button" className={styles.backButton} onClick={onBack}>
        ← 一覧へ
      </button>
      <div className={styles.content}>
        <h2 className={styles.title}>{cardSet.title}</h2>
        {cardSet.description && <p className={styles.description}>{cardSet.description}</p>}
        <p className={styles.count}>{cardSet.cards.length}枚のカード</p>
        {hasRandomMode ? (
          <p className={styles.optionLabel}>ランダム{cardSet.randomCount}問が出題されます</p>
        ) : (
          <div className={styles.optionSelector}>
            <p className={styles.optionLabel}>表示順</p>
            <div className={styles.optionButtons}>
              <button
                type="button"
                className={`${styles.optionButton} ${orderMode === "sequential" ? styles.active : ""}`}
                onClick={() => setOrderMode("sequential")}
              >
                順番通り
              </button>
              <button
                type="button"
                className={`${styles.optionButton} ${orderMode === "shuffle" ? styles.active : ""}`}
                onClick={() => setOrderMode("shuffle")}
              >
                シャッフル
              </button>
            </div>
          </div>
        )}
        {hasSound && (
          <div className={styles.optionSelector}>
            <p className={styles.optionLabel}>音を鳴らす</p>
            <div className={styles.optionButtons}>
              <button
                type="button"
                className={`${styles.optionButton} ${soundEnabled ? styles.active : ""}`}
                onClick={() => onChangeSoundEnabled(true)}
              >
                オン
              </button>
              <button
                type="button"
                className={`${styles.optionButton} ${soundEnabled ? "" : styles.active}`}
                onClick={() => onChangeSoundEnabled(false)}
              >
                オフ
              </button>
            </div>
          </div>
        )}
        <button
          type="button"
          className={styles.startButton}
          onClick={() => onStart(hasRandomMode ? "random" : orderMode)}
        >
          スタート
        </button>
      </div>
    </div>
  );
};

export default CardSetTopScreen;
