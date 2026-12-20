import type { FC } from "react";

import type { Answer } from "../types";
import PianoKeyboard from "./PianoKeyboard";

interface Props {
  answer: Answer;
}

const AnswerView: FC<Props> = ({ answer }) => {
  if (typeof answer === "string") return answer;
  switch (answer.type) {
    case "piano_keyboard": {
      const { text, note } = answer;
      return (
        <>
          {text}
          {note.treble.length > 0 && <PianoKeyboard clef="treble" notes={note.treble} />}
          {note.bass.length > 0 && <PianoKeyboard clef="bass" notes={note.bass} />}
        </>
      );
    }
  }
};

export default AnswerView;
