import React, { useState, useMemo, useEffect } from 'react';
import { Chapter, KnowledgeCard, UserProgress } from '../types/quiz';
import { sfx } from '../utils/sfx';

interface FlashcardViewProps {
  chapters: Chapter[];
  knowledge: KnowledgeCard[];
  progress: UserProgress;
  onToggleScroll: (cardId: string, forceState?: boolean) => void;
  onToggleBookmark: (itemId: string) => void;
}

export const FlashcardView: React.FC<FlashcardViewProps> = ({
  chapters,
  knowledge,
  progress,
  onToggleScroll,
  onToggleBookmark,
}) => {
  const [selectedChapter, setSelectedChapter] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlearned' | 'learned' | 'bookmarked'>('all');
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [shuffledIds, setShuffledIds] = useState<string[] | null>(null);

  const filteredCards = useMemo(() => {
    let list = knowledge.filter((k) => {
      if (selectedChapter !== 'all' && k.chapterId !== selectedChapter) return false;
      if (selectedDifficulty !== 'all' && k.difficulty !== selectedDifficulty) return false;
      if (statusFilter === 'unlearned' && progress.collectedScrolls.includes(k.id)) return false;
      if (statusFilter === 'learned' && !progress.collectedScrolls.includes(k.id)) return false;
      if (statusFilter === 'bookmarked' && !progress.bookmarkedItems.includes(k.id)) return false;
      return true;
    });

    if (shuffledIds) {
      const orderMap = new Map(shuffledIds.map((id, i) => [id, i]));
      list = [...list].sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0));
    }
    return list;
  }, [knowledge, selectedChapter, selectedDifficulty, statusFilter, progress.collectedScrolls, progress.bookmarkedItems, shuffledIds]);

  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [selectedChapter, selectedDifficulty, statusFilter]);

  const currentCard = filteredCards[currentIndex] || null;

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        sfx.cardFlip();
        setIsFlipped((f) => !f);
      } else if (e.code === 'ArrowRight') {
        setIsFlipped(false);
        setCurrentIndex((i) => (i + 1 < filteredCards.length ? i + 1 : 0));
      } else if (e.code === 'ArrowLeft') {
        setIsFlipped(false);
        setCurrentIndex((i) => (i - 1 >= 0 ? i - 1 : Math.max(0, filteredCards.length - 1)));
      } else if (e.key === '1' && currentCard) {
        onToggleScroll(currentCard.id, false);
      } else if (e.key === '2' && currentCard) {
        onToggleScroll(currentCard.id, true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredCards.length, currentCard, onToggleScroll]);

  const handleShuffle = () => {
    const ids = filteredCards.map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledIds(ids);
    setCurrentIndex(0);
    setIsFlipped(false);
  };

  // Create front prompt by blanking out the keyword in the fact
  const getFrontPrompt = (card: KnowledgeCard) => {
    if (!card.keyword) return card.fact;
    const baseKw = card.keyword.split('(')[0].trim();
    if (baseKw && card.fact.includes(baseKw)) {
      return card.fact.split(baseKw).join('【 ??? 】');
    }
    return card.fact;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Filter Controls */}
      <div className="bg-white dark:bg-[#161D27] p-5 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-extrabold text-stone-800 dark:text-stone-100">
            <span>Bộ Lọc Thẻ Kiến Thức 3D ({filteredCards.length} thẻ)</span>
          </div>

          <button
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-xs font-bold transition cursor-pointer"
          > Trộn Ngẫu Nhiên
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={selectedChapter}
            onChange={(e) => setSelectedChapter(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-xs sm:text-sm font-semibold"
          >
            <option value="all">Tất cả 13 chủ đề ({knowledge.length} thẻ)</option>
            {chapters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.subtitle} ({c.knowledgeCount} thẻ)
              </option>
            ))}
          </select>

          <select
            value={selectedDifficulty}
            onChange={(e) => setSelectedDifficulty(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-xs sm:text-sm font-semibold"
          >
            <option value="all">Mọi mức độ (Dễ · TB · Khó)</option>
            <option value="Dễ">Mức độ: Dễ</option>
            <option value="Trung bình">Mức độ: Trung bình</option>
            <option value="Khó">Mức độ: Khó</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3.5 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-xs sm:text-sm font-semibold"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="unlearned">Chưa thuộc / Cần ôn</option>
            <option value="learned">Đã thu thập / Đã thuộc</option>
            <option value="bookmarked">Đã đánh dấu sao</option>
          </select>
        </div>
      </div>

      {/* 3D Flip Card Area */}
      {!currentCard ? (
        <div className="p-12 text-center bg-white dark:bg-[#161D27] rounded-3xl border border-stone-200 dark:border-stone-800 space-y-2">
          <div className="text-lg font-bold">Không có thẻ nào khớp với bộ lọc hiện tại!</div>
          <p className="text-sm text-stone-500">Hãy thử đổi bộ lọc sang "Tất cả trạng thái".</p>
        </div>
      ) : (
        <div className="space-y-5">
          <div
            onClick={() => { sfx.cardFlip(); setIsFlipped((f) => !f); }}
            className="relative min-h-[340px] sm:min-h-[380px] rounded-3xl bg-white dark:bg-[#161D27] border-2 border-stone-200 dark:border-stone-800 hover:border-[#D9381E]/50 shadow-xl p-6 sm:p-10 flex flex-col justify-between cursor-pointer transition-all select-none"
          >
            {/* Card Top Bar */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-stone-100 dark:bg-stone-800 text-xs font-bold">
                  Thẻ {currentIndex + 1} / {filteredCards.length}
                </span>
                <span className="px-3 py-1 rounded-full bg-red-500/10 text-[#D9381E] dark:text-amber-300 text-xs font-bold">
                  {currentCard.topic}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-stone-100 dark:bg-stone-800 text-xs font-semibold">
                  {currentCard.difficulty}
                </span>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleBookmark(currentCard.id);
                }}
                className={`p-2 rounded-xl border transition cursor-pointer ${
                  progress.bookmarkedItems.includes(currentCard.id)
                    ? 'bg-amber-500/20 border-amber-500 text-amber-500'
                    : 'border-stone-200 dark:border-stone-700 text-stone-400'
                }`}
              >
              </button>
            </div>

            {/* Card Center Content */}
            {!isFlipped ? (
              <div className="my-auto py-6 text-center space-y-5">
                <div className="text-xs font-bold uppercase tracking-widest text-stone-400">
                  Mặt Trước · Đoán Từ Khóa Bí Mật
                </div>
                <p className="text-xl sm:text-2xl font-extrabold text-stone-900 dark:text-stone-100 leading-relaxed max-w-2xl mx-auto">
                  {getFrontPrompt(currentCard)}
                </p>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D9381E] dark:text-amber-400 pt-2"> Nhấn vào thẻ hoặc ấn phím [Space] để lật xem đáp án
                </div>
              </div>
            ) : (
              <div className="my-auto py-4 space-y-5">
                <div className="text-center space-y-2">
                  <div className="text-xs font-bold uppercase tracking-widest text-emerald-500">
                    Mặt Sau · Từ Khóa & Giải Thích Chi Tiết
                  </div>
                  <div className="text-2xl sm:text-3xl font-black text-[#D9381E] dark:text-amber-400">
                    {currentCard.keyword || 'Kiến thức trọng tâm'}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-900/90 border border-stone-200/80 dark:border-stone-800 text-sm sm:text-base font-bold text-stone-800 dark:text-stone-100 leading-relaxed">
                  {currentCard.fact}
                </div>

                {currentCard.explanation && (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs sm:text-sm text-stone-700 dark:text-stone-200 leading-relaxed">
                    <strong>Giải thích mở rộng: </strong>
                    {currentCard.explanation}
                  </div>
                )}
              </div>
            )}

            {/* Card Footer */}
            <div className="flex items-center justify-between text-xs text-stone-400 pt-2 border-t border-stone-100 dark:border-stone-800">
              <span>Phím tắt: [Space] Lật thẻ · [←/→] Chuyển thẻ · [1/2] Đánh dấu</span>
              <span>
                {progress.collectedScrolls.includes(currentCard.id)
                  ? 'Đã thuộc thẻ này'
                  : 'Chưa đánh dấu thuộc'}
              </span>
            </div>
          </div>

          {/* Bottom Navigation & Mastery Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => {
                setIsFlipped(false);
                setCurrentIndex((i) => (i - 1 >= 0 ? i - 1 : filteredCards.length - 1));
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white dark:bg-[#161D27] border border-stone-200 dark:border-stone-800 font-bold text-sm hover:bg-stone-50 dark:hover:bg-stone-800 transition cursor-pointer"
            > Thẻ Trước
            </button>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  onToggleScroll(currentCard.id, false);
                  setIsFlipped(false);
                  setCurrentIndex((i) => (i + 1 < filteredCards.length ? i + 1 : 0));
                }}
                className="px-5 py-3 rounded-2xl bg-amber-500/15 border border-amber-500/40 text-amber-800 dark:text-amber-300 font-bold text-sm hover:bg-amber-500/25 transition cursor-pointer"
              >
                [1] Cần Ôn Lại
              </button>

              <button
                onClick={() => {
                  onToggleScroll(currentCard.id, true);
                  setIsFlipped(false);
                  setCurrentIndex((i) => (i + 1 < filteredCards.length ? i + 1 : 0));
                }}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm shadow-md transition cursor-pointer"
              >
                [2] Đã Thuộc Lòng
              </button>
            </div>

            <button
              onClick={() => {
                setIsFlipped(false);
                setCurrentIndex((i) => (i + 1 < filteredCards.length ? i + 1 : 0));
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white dark:bg-[#161D27] border border-stone-200 dark:border-stone-800 font-bold text-sm hover:bg-stone-50 dark:hover:bg-stone-800 transition cursor-pointer"
            >
              Thẻ Tiếp
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
