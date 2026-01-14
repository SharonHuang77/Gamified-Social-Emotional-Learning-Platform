import { useMemo, useState } from "react";
import type {
  DialogueSpec,
  DialogueQuestion,
  QuestionResult,
  HealthLevel,
} from "./types";

type UseDialogueReturn = {
  question: DialogueQuestion;
  index: number;
  isComplete: boolean;
  answers: QuestionResult[];
  selectOption: (choiceId: string) => void;
  reset: () => void;
  goBack: () => void;
};

export function useDialogue(spec: DialogueSpec): UseDialogueReturn {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<QuestionResult[]>([]);
  const total = spec.questions.length;

  const question: DialogueQuestion = useMemo(
    () => spec.questions[index],
    [spec, index]
  );

  const selectOption = (choiceId: string) => {
    const choice = question.options.find((c) => c.id === choiceId);
    if (!choice) return;

    const result: QuestionResult = {
      questionNumber: index + 1,
      topic: question.topic,
      level: choice.level as HealthLevel,
      choiceId: choice.id,
    };

    setAnswers((prev) => {
      const others = prev.filter(
        (r) => r.questionNumber !== result.questionNumber
      );
      return [...others, result].sort(
        (a, b) => a.questionNumber - b.questionNumber
      );
    });

    if (index < total - 1) {
      setIndex(index + 1);
    }
  };

  const reset = () => {
    setIndex(0);
    setAnswers([]);
  };

  const goBack = () => {
    if (index > 0) {
      setIndex(index - 1);
    }
  };

  const isComplete = answers.length === total;

  return { question, index, isComplete, answers, selectOption, reset, goBack };
}
