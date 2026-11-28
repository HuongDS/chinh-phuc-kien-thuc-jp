import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Chapter, KnowledgeCard, Question, UserProgress } from '../types/quiz';
import { ClimbMap } from './ClimbMap';
import { FirstPersonStage } from './FirstPersonStage';

interface StoryJourneyViewProps {
  chapters: Chapter[];
  knowledge: KnowledgeCard[];
  questions: Question[];
  progress: UserProgress;
  onToggleScroll: (cardId: string, forceState?: boolean) => void;
  onCollectAllStageScrolls: (cardIds: string[]) => void;
  onRecordQuestion: (questionId: string, isCorrect: boolean) => void;
  onRemoveWrongQuestion: (questionId: string) => void;
  onMarkStageCleared: (stageId: string) => void;
  onToggleBookmark: (itemId: string) => void;
  selectedChapterId: string | null;
  onSelectChapter: (chapterId: string | null) => void;
}

export const StoryJourneyView: React.FC<StoryJourneyViewProps> = ({
  chapters, knowledge, questions, progress, onToggleScroll, onRecordQuestion,
  onRemoveWrongQuestion, onMarkStageCleared, selectedChapterId, onSelectChapter,
}) => {
  const [peakId, setPeakId] = useState<string | null>(null);
  const chapter = chapters.find((c) => c.id === selectedChapterId) || null;

  useEffect(() => setPeakId(null), [selectedChapterId]);

  const chapterCards = useMemo(() => {
    const m: Record<string, KnowledgeCard[]> = {};
    knowledge.forEach((k) => (m[k.chapterId] ||= []).push(k));
    return m;
  }, [knowledge]);

  // ---- 1. choose a topic
  if (!chapter) {
    const totalPeaks = chapters.reduce((a, c) => a + c.stages.length, 0);
    const clearedPeaks = progress.clearedStages.length;
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-gradient-to-br from-stone-900 via-red-950 to-amber-950 text-white p-6 sm:p-8 shadow-xl">
          <div className="text-xs font-bold uppercase tracking-wider text-amber-300">Chinh phục Phú Sĩ · 3.776 m</div>
          <h1 className="text-2xl sm:text-4xl font-extrabold mt-1">Chọn một chủ đề để bắt đầu leo</h1>
          <p className="text-stone-300 text-sm sm:text-base mt-2 max-w-2xl">
            Mỗi chủ đề là một lộ trình nhiều ngọn núi. Ở mỗi ngọn bạn đọc cuốn sổ kiến thức, rồi trả lời hết đề của người gác ngọn để đi tiếp.
          </p>
          <div className="mt-4 text-sm font-bold text-emerald-300">Đã chinh phục {clearedPeaks}/{totalPeaks} ngọn · {progress.collectedScrolls.length}/{knowledge.length} bài đã đọc</div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {chapters.map((c) => {
            const done = c.stages.filter((s) => progress.clearedStages.includes(s.id)).length;
            const seen = (chapterCards[c.id] || []).filter((k) => progress.collectedScrolls.includes(k.id)).length;
            const pct = Math.round((done / c.stages.length) * 100);
            return (
              <button key={c.id} onClick={() => onSelectChapter(c.id)}
                className="text-left p-5 rounded-2xl bg-white dark:bg-[#161D27] border border-stone-200 dark:border-stone-800 hover:shadow-lg hover:-translate-y-0.5 transition cursor-pointer">
                <div className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded-full border-[3px] flex items-center justify-center font-black text-sm shrink-0 text-stone-900 dark:text-white"
                    style={{ borderColor: c.color }}>{c.number}</span>
                  <div className="min-w-0 flex-1">
                    <div className="text-base font-extrabold text-stone-900 dark:text-white leading-snug">{c.title}</div>
                    <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                      {c.stages.length} ngọn · {c.knowledgeCount} bài · {c.questionCount} câu hỏi
                    </div>
                  </div>
                  <span className="text-2xl font-black opacity-25 select-none" style={{ color: c.color }}>{c.kanji}</span>
                </div>
                <div className="mt-4 h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
                  <div className="h-full transition-all" style={{ width: `${pct}%`, background: c.color }} />
                </div>
                <div className="mt-1.5 flex justify-between text-[11px] font-semibold text-stone-500 dark:text-stone-400">
                  <span>{done}/{c.stages.length} ngọn đã leo</span>
                  <span>{seen}/{c.knowledgeCount} bài đã đọc</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const backToTopics = (
    <button onClick={() => onSelectChapter(null)}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-sm font-semibold cursor-pointer">
      <ChevronLeft className="w-4 h-4" /> Chọn chủ đề khác
    </button>
  );

  // ---- 3. a peak: book -> gatekeeper -> stand up
  const stageIdx = chapter.stages.findIndex((s) => s.id === peakId);
  if (peakId && stageIdx >= 0) {
    const stage = chapter.stages[stageIdx];
    return (
      <FirstPersonStage
        key={stage.id}
        chapter={chapter}
        stage={stage}
        stageIndex={stageIdx}
        hasNext={stageIdx + 1 < chapter.stages.length}
        knowledge={(chapterCards[chapter.id] || []).filter((k) => k.stageId === stage.id)}
        questions={questions.filter((q) => q.stageId === stage.id)}
        alreadyCleared={progress.clearedStages.includes(stage.id)}
        onSeenCard={(id) => onToggleScroll(id, true)}
        onRecordQuestion={onRecordQuestion}
        onRemoveWrong={onRemoveWrongQuestion}
        onCleared={onMarkStageCleared}
        onNextStage={() => setPeakId(chapter.stages[stageIdx + 1].id)}
        onExit={() => setPeakId(null)}
      />
    );
  }

  // ---- 2. climbing map of the chosen topic
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {backToTopics}
        <div className="flex items-center gap-2 font-extrabold text-stone-900 dark:text-white">
          <span className="w-8 h-8 rounded-full border-[3px] flex items-center justify-center text-xs" style={{ borderColor: chapter.color }}>{chapter.number}</span>
          {chapter.title}
        </div>
      </div>
      <ClimbMap
        key={chapter.id + progress.clearedStages.length}
        chapter={chapter}
        knowledge={chapterCards[chapter.id] || []}
        collected={progress.collectedScrolls}
        cleared={progress.clearedStages}
        onOpenPeak={setPeakId}
      />
    </div>
  );
};
