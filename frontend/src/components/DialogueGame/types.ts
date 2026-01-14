// src/components/DialogueGame/types.ts

export type HealthLevel = "healthy" | "moderate" | "unhealthy";

export type DialogueChoice = {
  id: string;
  text: string;
  level: HealthLevel;
};

export type DialogueQuestion = {
  id: string;
  topic: string;
  line: string;
  subtitle?: string;
  options: DialogueChoice[];
};

export type DialogueSpec = {
  character: "suzy";
  questions: DialogueQuestion[];
};

export type QuestionResult = {
  questionNumber: number;
  topic: string;
  level: HealthLevel;
  choiceId: string;
};
