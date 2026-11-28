import React, { useState, useEffect } from "react";
import { Map, Layers, Trophy, Search, Moon, Sun, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { sfx } from "./utils/sfx";
import rawDb from "./data/database.json";
import { Database } from "./types/quiz";
import { useProgress } from "./hooks/useProgress";
import { StoryJourneyView } from "./components/StoryJourneyView";
import { FlashcardView } from "./components/FlashcardView";
import { ExamView } from "./components/ExamView";
import { ExplorerView } from "./components/ExplorerView";
import { ToriiGateSvg } from "./components/JapaneseArt2D";

const db = rawDb as unknown as Database;

type NavTab = "story" | "flashcards" | "exam" | "explorer";

export function App() {
  const [activeTab, setActiveTab] = useState<NavTab>("story");
  const [selectedChapterId, setSelectedChapterId] = useState<string | null>(null);
  const [muted, setMuted] = useState<boolean>(() => sfx.isMuted());
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("fptu_jp_theme") === "dark";
  });

  const {
    progress,
    toggleScrollCollected,
    collectMultipleScrolls,
    recordQuestionAttempt,
    removeWrongQuestion,
    markStageCleared,
    toggleBookmark,
    addExamHistory,
    resetAllProgress,
  } = useProgress();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if ((e.target as HTMLElement)?.closest('button')) sfx.click();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
      localStorage.setItem("fptu_jp_theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("fptu_jp_theme", "light");
    }
  }, [darkMode]);

  return (
    <div className="min-h-screen flex flex-col washi-pattern">
      {/* Sticky Japanese + FPTU Top Navigation */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[#FAF8F5]/90 dark:bg-[#0F141C]/90 border-b border-stone-200/80 dark:border-stone-800">
        <div className="max-w-7xl mx-auto px-2 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-4">
          {/* Brand Logo */}
          <div
            onClick={() => {
              setActiveTab("story");
              setSelectedChapterId(null);
            }}
            className="flex items-center gap-1.5 sm:gap-3 cursor-pointer group"
          >
            <ToriiGateSvg className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 group-hover:scale-105 transition-transform" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="hidden sm:inline font-black text-base sm:text-lg tracking-tight text-stone-900 dark:text-white">
                  CHINH PHỤC NHẬT BẢN
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#F27024] text-white font-black text-[10px] uppercase">
                  FPTU
                </span>
              </div>
            </div>
          </div>

          {/* Center Navigation Pills */}
          <nav className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setActiveTab("story")}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeTab === "story"
                  ? "bg-[#D9381E] text-white shadow-sm"
                  : "text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800"
              }`}
            >
              <Map className="w-4 h-4" />
              <span className="hidden md:inline">Chinh Phục</span>
            </button>

            <button
              onClick={() => setActiveTab("flashcards")}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeTab === "flashcards"
                  ? "bg-[#D9381E] text-white shadow-sm"
                  : "text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800"
              }`}
            >
              <Layers className="w-4 h-4" />
              <span className="hidden md:inline">Flashcard 3D</span>
            </button>

            <button
              onClick={() => setActiveTab("exam")}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeTab === "exam"
                  ? "bg-[#D9381E] text-white shadow-sm"
                  : "text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800"
              }`}
            >
              <Trophy className="w-4 h-4" />
              <span className="hidden md:inline">Thi Thử Bấm Giờ</span>
            </button>

            <button
              onClick={() => setActiveTab("explorer")}
              className={`relative inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
                activeTab === "explorer"
                  ? "bg-[#D9381E] text-white shadow-sm"
                  : "text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800"
              }`}
            >
              <Search className="w-4 h-4" />
              <span className="hidden md:inline">Tra Cứu & Câu Sai</span>
              {progress.wrongQuestions.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-stone-950 font-black text-[10px]">
                  {progress.wrongQuestions.length}
                </span>
              )}
            </button>
          </nav>

          {/* Theme & Reset Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => { const m = !muted; sfx.setMuted(m); setMuted(m); if (!m) sfx.correct(); }}
              className="p-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
              title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            >
              {muted ? <VolumeX className="w-4 h-4 text-stone-400" /> : <Volume2 className="w-4 h-4 text-[#D9381E]" />}
            </button>
            <button
              onClick={() => setDarkMode((d) => !d)}
              className="p-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer"
              title="Chuyển giao diện Sáng / Tối"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-stone-700" />}
            </button>

            <button
              onClick={() => {
                if (window.confirm("Bạn có chắc muốn đặt lại toàn bộ tiến độ hành trình không?")) {
                  resetAllProgress();
                }
              }}
              className="hidden sm:inline-flex p-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-400 hover:text-red-500 transition cursor-pointer"
              title="Đặt lại tiến độ"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === "story" && (
          <StoryJourneyView
            chapters={db.chapters}
            knowledge={db.knowledge}
            questions={db.questions}
            progress={progress}
            onToggleScroll={toggleScrollCollected}
            onCollectAllStageScrolls={collectMultipleScrolls}
            onRecordQuestion={recordQuestionAttempt}
            onRemoveWrongQuestion={removeWrongQuestion}
            onMarkStageCleared={markStageCleared}
            onToggleBookmark={toggleBookmark}
            selectedChapterId={selectedChapterId}
            onSelectChapter={setSelectedChapterId}
          />
        )}

        {activeTab === "flashcards" && (
          <FlashcardView
            chapters={db.chapters}
            knowledge={db.knowledge}
            progress={progress}
            onToggleScroll={toggleScrollCollected}
            onToggleBookmark={toggleBookmark}
          />
        )}

        {activeTab === "exam" && (
          <ExamView
            chapters={db.chapters}
            questions={db.questions}
            progress={progress}
            onRecordQuestion={recordQuestionAttempt}
            onAddExamHistory={addExamHistory}
          />
        )}

        {activeTab === "explorer" && (
          <ExplorerView
            chapters={db.chapters}
            knowledge={db.knowledge}
            questions={db.questions}
            progress={progress}
            onRemoveWrongQuestion={removeWrongQuestion}
            onToggleBookmark={toggleBookmark}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-stone-200/70 dark:border-stone-800/80 py-5 px-4 text-center text-xs text-stone-500 dark:text-stone-400">
        Chinh Phục Kiến Thức Nhật Bản · Thiết kế dành riêng cho sinh viên Đại học FPT · 616 Cuộn Kiến Thức & 967 Câu Hỏi
        Khảo Nghiệm
      </footer>
    </div>
  );
}
export default App;
