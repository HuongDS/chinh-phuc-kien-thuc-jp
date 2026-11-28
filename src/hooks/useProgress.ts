import { useState, useEffect, useCallback } from 'react';
import { UserProgress, ExamHistoryItem } from '../types/quiz';

const STORAGE_KEY = 'fptu_japan_quest_progress_v1';

const DEFAULT_PROGRESS: UserProgress = {
  collectedScrolls: [],
  clearedStages: [],
  solvedQuestions: [],
  wrongQuestions: [],
  bookmarkedItems: [],
  examHistory: [],
};

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_PROGRESS, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.error('Failed to read localStorage:', e);
    }
    return DEFAULT_PROGRESS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (e) {
      console.error('Failed to save localStorage:', e);
    }
  }, [progress]);

  const toggleScrollCollected = useCallback((cardId: string, forceState?: boolean) => {
    setProgress((prev) => {
      const exists = prev.collectedScrolls.includes(cardId);
      const shouldAdd = forceState !== undefined ? forceState : !exists;
      if (shouldAdd && !exists) {
        return { ...prev, collectedScrolls: [...prev.collectedScrolls, cardId] };
      }
      if (!shouldAdd && exists) {
        return { ...prev, collectedScrolls: prev.collectedScrolls.filter((id) => id !== cardId) };
      }
      return prev;
    });
  }, []);

  const collectMultipleScrolls = useCallback((cardIds: string[]) => {
    setProgress((prev) => {
      const next = new Set(prev.collectedScrolls);
      cardIds.forEach((id) => next.add(id));
      return { ...prev, collectedScrolls: Array.from(next) };
    });
  }, []);

  const recordQuestionAttempt = useCallback((questionId: string, isCorrect: boolean) => {
    setProgress((prev) => {
      const solved = new Set(prev.solvedQuestions);
      const wrong = new Set(prev.wrongQuestions);

      if (isCorrect) {
        solved.add(questionId);
      } else {
        wrong.add(questionId);
      }

      return {
        ...prev,
        solvedQuestions: Array.from(solved),
        wrongQuestions: Array.from(wrong),
      };
    });
  }, []);

  const removeWrongQuestion = useCallback((questionId: string) => {
    setProgress((prev) => ({
      ...prev,
      wrongQuestions: prev.wrongQuestions.filter((id) => id !== questionId),
    }));
  }, []);

  const markStageCleared = useCallback((stageId: string) => {
    setProgress((prev) => {
      if (prev.clearedStages.includes(stageId)) return prev;
      return { ...prev, clearedStages: [...prev.clearedStages, stageId] };
    });
  }, []);

  const toggleBookmark = useCallback((itemId: string) => {
    setProgress((prev) => {
      const exists = prev.bookmarkedItems.includes(itemId);
      return {
        ...prev,
        bookmarkedItems: exists
          ? prev.bookmarkedItems.filter((id) => id !== itemId)
          : [...prev.bookmarkedItems, itemId],
      };
    });
  }, []);

  const addExamHistory = useCallback((entry: Omit<ExamHistoryItem, 'id' | 'date'>) => {
    setProgress((prev) => {
      const newItem: ExamHistoryItem = {
        ...entry,
        id: `exam-${Date.now()}`,
        date: new Date().toLocaleString('vi-VN'),
      };
      return {
        ...prev,
        examHistory: [newItem, ...prev.examHistory].slice(0, 20),
      };
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return {
    progress,
    toggleScrollCollected,
    collectMultipleScrolls,
    recordQuestionAttempt,
    removeWrongQuestion,
    markStageCleared,
    toggleBookmark,
    addExamHistory,
    resetAllProgress,
  };
}
