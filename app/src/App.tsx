import { useEffect, useState, type FC } from "react";

import CardSetListScreen from "./screens/CardSetListScreen";
import type { CardSet, Card, OrderMode } from "./types";

const modules = import.meta.glob("./data/*.json", { eager: true });
const cardSets: CardSet[] = Object.values(modules)
  .map((m) => (m as { default: CardSet }).default)
  .sort((a, b) => a.order - b.order);
import CardSetTopScreen from "./screens/CardSetTopScreen";
import CardViewScreen from "./screens/CardViewScreen";

type Screen =
  | { name: "list" }
  | { name: "top"; cardSet: CardSet }
  | { name: "view"; cardSet: CardSet; cards: Card[] };

/** URL の `?q={カード集ID}` から表示する画面を決める */
function screenFromUrl(): Screen {
  const id = new URLSearchParams(location.search).get("q");
  const cardSet = cardSets.find((s) => s.id === id);
  return cardSet ? { name: "top", cardSet } : { name: "list" };
}

/** 画面に対応する URL（カード集トップ・カード表示画面は `?q={カード集ID}`） */
function urlFor(screen: Screen): string {
  return screen.name === "list"
    ? location.pathname
    : `${location.pathname}?q=${encodeURIComponent(screen.cardSet.id)}`;
}

function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

const App: FC = () => {
  const [screen, setScreen] = useState<Screen>(screenFromUrl);
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    // 存在しない ID が指定された場合などに、URL を表示中の画面に合わせる
    history.replaceState(null, "", urlFor(screenFromUrl()));

    // ブラウザの戻る・進むで URL に対応する画面を表示する
    const handlePopState = () => setScreen(screenFromUrl());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  /** 画面を切り替え、URL が変わる場合は履歴に追加する */
  const navigate = (next: Screen) => {
    const url = urlFor(next);
    if (url !== location.pathname + location.search) history.pushState(null, "", url);
    setScreen(next);
  };

  const handleSelectCardSet = (cardSet: CardSet) => {
    navigate({ name: "top", cardSet });
  };

  const handleStart = (cardSet: CardSet, orderMode: OrderMode) => {
    let cards: Card[];
    if (orderMode === "random") {
      cards = shuffle(cardSet.cards).slice(0, cardSet.randomCount ?? cardSet.cards.length);
    } else if (orderMode === "shuffle") {
      cards = shuffle(cardSet.cards);
    } else {
      cards = [...cardSet.cards];
    }
    navigate({ name: "view", cardSet, cards });
  };

  const handleBackToList = () => {
    navigate({ name: "list" });
  };

  const handleBackToTop = (cardSet: CardSet) => {
    navigate({ name: "top", cardSet });
  };

  if (screen.name === "list") {
    return <CardSetListScreen cardSets={cardSets} onSelect={handleSelectCardSet} />;
  }

  if (screen.name === "top") {
    return (
      <CardSetTopScreen
        cardSet={screen.cardSet}
        soundEnabled={soundEnabled}
        onChangeSoundEnabled={setSoundEnabled}
        onStart={(orderMode) => handleStart(screen.cardSet, orderMode)}
        onBack={handleBackToList}
      />
    );
  }

  return (
    <CardViewScreen
      cards={screen.cards}
      soundEnabled={soundEnabled}
      onFinish={() => handleBackToTop(screen.cardSet)}
    />
  );
};

export default App;
