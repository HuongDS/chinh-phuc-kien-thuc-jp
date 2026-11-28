export type Difficulty = 'Dễ' | 'Trung bình' | 'Khó';
export type QuestionType = 'true-false' | 'multiple-choice' | 'short-answer';

export interface Gatekeeper {
  name: string;
  title: string;
  avatar: string;
  greeting: string;
  victoryQuote: string;
}

export interface StoryStage {
  id: string;
  mountain?: string;
  mountainJp?: string;
  heightM?: number;
  stageNumber: number;
  name: string;
  era: string;
  location: string;
  atmosphere: string;
  storyIntro: string;
  gatekeeper: Gatekeeper;
  knowledgeCount: number;
  questionCount: number;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  kanji: string;
  heroTitle: string;
  color: string;
  bgGradient: string;
  introStory: string;
  knowledgeCount: number;
  questionCount: number;
  stages: StoryStage[];
}

export interface KnowledgeCard {
  id: string;
  chapterId: string;
  stageId: string;
  topic: string;
  difficulty: Difficulty;
  fact: string;
  keyword: string;
  explanation: string;
  note: string;
}

export interface Question {
  id: string;
  chapterId: string;
  stageId: string;
  type: QuestionType;
  topic: string;
  difficulty: Difficulty;
  prompt: string;
  options: string[];
  answer: string;
  acceptedAnswers: string[];
  explanation: string;
  note: string;
}

export interface Database {
  chapters: Chapter[];
  knowledge: KnowledgeCard[];
  questions: Question[];
}

export interface ExamHistoryItem {
  id: string;
  date: string;
  mode: string;
  score: number;
  total: number;
  timeSpentSec: number;
}

export interface UserProgress {
  collectedScrolls: string[]; // knowledge card IDs collected in 2D story or flashcards
  clearedStages: string[]; // stage IDs where gatekeeper was defeated
  solvedQuestions: string[]; // question IDs answered correctly at least once
  wrongQuestions: string[]; // question IDs currently in the mistake notebook
  bookmarkedItems: string[]; // bookmarked knowledge or question IDs
  examHistory: ExamHistoryItem[];
}
