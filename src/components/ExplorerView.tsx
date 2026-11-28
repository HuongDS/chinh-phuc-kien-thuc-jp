import React, { useState, useMemo } from 'react';
import {
  Search,
  AlertTriangle,
  Bookmark,
  Scroll,
  HelpCircle,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { Chapter, KnowledgeCard, Question, UserProgress } from '../types/quiz';

interface ExplorerViewProps {
  chapters: Chapter[];
  knowledge: KnowledgeCard[];
  questions: Question[];
  progress: UserProgress;
  onRemoveWrongQuestion: (questionId: string) => void;
  onToggleBookmark: (itemId: string) => void;
}

export const ExplorerView: React.FC<ExplorerViewProps> = ({
  chapters,
  knowledge,
  questions,
  progress,
  onRemoveWrongQuestion,
  onToggleBookmark,
}) => {
  const [activeTab, setActiveTab] = useState<'mistakes' | 'bookmarks' | 'search'>('search');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [chapterFilter, setChapterFilter] = useState<string>('all');

  const wrongQuestionsList = useMemo(
    () => questions.filter((q) => progress.wrongQuestions.includes(q.id)),
    [questions, progress.wrongQuestions]
  );

  const bookmarkedKnowledge = useMemo(
    () => knowledge.filter((k) => progress.bookmarkedItems.includes(k.id)),
    [knowledge, progress.bookmarkedItems]
  );

  const bookmarkedQuestions = useMemo(
    () => questions.filter((q) => progress.bookmarkedItems.includes(q.id)),
    [questions, progress.bookmarkedItems]
  );

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filteredK = knowledge.filter((k) => {
      if (chapterFilter !== 'all' && k.chapterId !== chapterFilter) return false;
      if (!q) return true;
      return (
        k.fact.toLowerCase().includes(q) ||
        k.keyword.toLowerCase().includes(q) ||
        k.explanation.toLowerCase().includes(q) ||
        k.topic.toLowerCase().includes(q)
      );
    });

    const filteredQ = questions.filter((item) => {
      if (chapterFilter !== 'all' && item.chapterId !== chapterFilter) return false;
      if (!q) return true;
      return (
        item.prompt.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.explanation.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q)
      );
    });

    return {
      knowledge: filteredK.slice(0, 60),
      questions: filteredQ.slice(0, 60),
      totalK: filteredK.length,
      totalQ: filteredQ.length,
    };
  }, [searchQuery, chapterFilter, knowledge, questions]);

  return (
    <div className="space-y-6">
      {/* Mode Switcher Tabs */}
      <div className="flex flex-wrap items-center gap-3 bg-white dark:bg-[#161D27] p-3 rounded-2xl border border-stone-200 dark:border-stone-800">
        <button
          onClick={() => setActiveTab('search')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
            activeTab === 'search'
              ? 'bg-[#D9381E] text-white'
              : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
          }`}
        >
          <Search className="w-4 h-4" />
          Tra Cứu Ngân Hàng (1.583 Mục)
        </button>

        <button
          onClick={() => setActiveTab('mistakes')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
            activeTab === 'mistakes'
              ? 'bg-[#D9381E] text-white'
              : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
          }`}
        >
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          Sổ Tay Câu Hay Sai ({wrongQuestionsList.length})
        </button>

        <button
          onClick={() => setActiveTab('bookmarks')}
          className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
            activeTab === 'bookmarks'
              ? 'bg-[#D9381E] text-white'
              : 'text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
          }`}
        >
          <Bookmark className="w-4 h-4 text-sky-400" />
          Đã Lưu Dấu Sao ({bookmarkedKnowledge.length + bookmarkedQuestions.length})
        </button>
      </div>

      {/* TAB 1: INSTANT SEARCH */}
      {activeTab === 'search' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white dark:bg-[#161D27] p-4 rounded-2xl border border-stone-200 dark:border-stone-800">
            <div className="md:col-span-2 relative">
              <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Gõ từ khóa bất kỳ (VD: Nikkei, Shinkansen, Meiji, Frieren, Trà đạo, Hokkaido...)"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm font-semibold focus:outline-none focus:border-[#D9381E]"
              />
            </div>
            <select
              value={chapterFilter}
              onChange={(e) => setChapterFilter(e.target.value)}
              className="px-4 py-3 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-sm font-semibold"
            >
              <option value="all">Tất cả 13 chủ đề</option>
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.subtitle}
                </option>
              ))}
            </select>
          </div>

          <div className="text-xs font-bold text-stone-500">
            Tìm thấy {searchResults.totalK} Cuộn Kiến Thức và {searchResults.totalQ} Câu Hỏi (hiển
            thị tối đa 60 mục đầu tiên)
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Matching Knowledge Cards */}
            <div className="space-y-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-2">
                <Scroll className="w-4 h-4" /> Cuộn Kiến Thức ({searchResults.totalK})
              </h3>
              {searchResults.knowledge.map((k) => (
                <div
                  key={k.id}
                  className="p-4 rounded-2xl bg-white dark:bg-[#161D27] border border-stone-200 dark:border-stone-800 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#D9381E] dark:text-amber-300">{k.topic}</span>
                    <span className="text-stone-400">{k.difficulty}</span>
                  </div>
                  <p className="text-sm font-bold">{k.fact}</p>
                  {k.keyword && (
                    <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
                      Từ khóa: {k.keyword}
                    </div>
                  )}
                  {k.explanation && (
                    <p className="text-xs text-stone-500 dark:text-stone-400">{k.explanation}</p>
                  )}
                </div>
              ))}
            </div>

            {/* Matching Questions */}
            <div className="space-y-3">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-red-600 dark:text-red-400 flex items-center gap-2">
                <HelpCircle className="w-4 h-4" /> Câu Hỏi Khảo Nghiệm ({searchResults.totalQ})
              </h3>
              {searchResults.questions.map((q) => (
                <div
                  key={q.id}
                  className="p-4 rounded-2xl bg-white dark:bg-[#161D27] border border-stone-200 dark:border-stone-800 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-sky-600 dark:text-sky-400">
                      {q.topic} · {q.type}
                    </span>
                    <span className="text-stone-400">{q.difficulty}</span>
                  </div>
                  <p className="text-sm font-bold">{q.prompt}</p>
                  <div className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                    Đáp án: {q.answer}
                  </div>
                  {q.explanation && (
                    <p className="text-xs text-stone-500 dark:text-stone-400">{q.explanation}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MISTAKE NOTEBOOK */}
      {activeTab === 'mistakes' && (
        <div className="space-y-4">
          {wrongQuestionsList.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-[#161D27] rounded-3xl border border-stone-200 dark:border-stone-800 space-y-2">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <div className="text-lg font-bold">Sổ tay câu sai đang trống!</div>
              <p className="text-sm text-stone-500">
                Bạn chưa có câu hỏi nào làm sai hoặc đã khắc phục hết toàn bộ lỗi sai.
              </p>
            </div>
          ) : (
            wrongQuestionsList.map((q) => (
              <div
                key={q.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#161D27] border border-red-500/30 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#D9381E]">{q.topic}</span>
                  <button
                    onClick={() => onRemoveWrongQuestion(q.id)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Đánh dấu đã nắm vững
                  </button>
                </div>
                <p className="text-base font-bold">{q.prompt}</p>
                <div className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                  Đáp án chuẩn: {q.answer}
                </div>
                {q.explanation && (
                  <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300">
                    {q.explanation}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: BOOKMARKS */}
      {activeTab === 'bookmarks' && (
        <div className="space-y-4">
          {bookmarkedKnowledge.length === 0 && bookmarkedQuestions.length === 0 ? (
            <div className="p-12 text-center bg-white dark:bg-[#161D27] rounded-3xl border border-stone-200 dark:border-stone-800 space-y-2">
              <Bookmark className="w-10 h-10 text-amber-500 mx-auto" />
              <div className="text-lg font-bold">Chưa có mục nào được đánh dấu sao</div>
              <p className="text-sm text-stone-500">
                Hãy nhấn biểu tượng Bookmark trên các Cuộn Kiến Thức hoặc Câu Hỏi để lưu lại đây.
              </p>
            </div>
          ) : (
            <>
              {bookmarkedKnowledge.map((k) => (
                <div
                  key={k.id}
                  className="p-5 rounded-2xl bg-white dark:bg-[#161D27] border border-amber-500/30 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-500">
                      Cuộn Kiến Thức · {k.topic}
                    </span>
                    <button
                      onClick={() => onToggleBookmark(k.id)}
                      className="text-xs text-stone-400 hover:text-red-500 cursor-pointer"
                    >
                      Bỏ lưu
                    </button>
                  </div>
                  <p className="text-base font-bold">{k.fact}</p>
                  {k.explanation && <p className="text-xs text-stone-500">{k.explanation}</p>}
                </div>
              ))}
              {bookmarkedQuestions.map((q) => (
                <div
                  key={q.id}
                  className="p-5 rounded-2xl bg-white dark:bg-[#161D27] border border-sky-500/30 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-sky-500">Câu Hỏi · {q.topic}</span>
                    <button
                      onClick={() => onToggleBookmark(q.id)}
                      className="text-xs text-stone-400 hover:text-red-500 cursor-pointer"
                    >
                      Bỏ lưu
                    </button>
                  </div>
                  <p className="text-base font-bold">{q.prompt}</p>
                  <div className="text-sm font-bold text-emerald-500">Đáp án: {q.answer}</div>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
};
