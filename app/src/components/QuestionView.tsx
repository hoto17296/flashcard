import type { FC } from "react";

import type { Question } from "../types";
import MusicStaff from "./MusicStaff";

interface Props {
  question: Question;
}

const QuestionView: FC<Props> = ({ question }) => {
  if (typeof question === "string") return question;
  switch (question.type) {
    case "music_note":
      return <MusicStaff notes={question.note} />;
  }
};

export default QuestionView;
