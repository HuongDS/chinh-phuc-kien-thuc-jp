import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  Clock,
  Trophy,
  Play,
  CheckCircle2,
  XCircle,
  Flag,
  RotateCcw,
  Award,
  Swords,
} from 'lucide-react';
import { Chapter, Question, UserProgress } from '../types/quiz';
import { checkUserAnswer } from '../utils/answerMatcher';
import { sfx } from '../utils/sfx';

interface ExamViewProps {
  chapters: Chapter[];
  questions: Question[];
  progress: UserProgress;
  onRecordQuestion: (questionId: string, isCorrect: boolean) => void;
  onAddExamHistory: (entry: {
    mode: string;
    score: number;
    total: number;
    timeSpentSec: number;
  }) => void;
}

export const ExamView: React.FC<ExamViewProps> = ({
  chapters,
  questions,
  progress,
  onRecordQuestion,
  onAddExamHistory,
}) => {
  const [examConfig, setExamConfig] = useState<{
    count: number;
    durationMinutes: number;
    chapterId: string;
  }>({
    count: 30,
    durationMinutes: 15,
    chapterId: 'all',
  });

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [totalDurationSec, setTotalDurationSec] = useState<number>(0);

  const startExam = () => {
    let pool =
      examConfig.chapterId === 'all'
        ? [...questions]
        : questions.filter((q) => q.chapterId === examConfig.chapterId);

    // Shuffle pool
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    const picked = pool.slice(0, Math.min(examConfig.count, pool.length));
    const durSec = examConfig.durationMinutes * 60;

    setExamQuestions(picked);
    setUserAnswers({});
    setFlaggedIds({});
    setCurrentIdx(0);
    setSecondsLeft(durSec);
    setTotalDurationSec(durSec);
    setIsSubmitted(false);
    setIsRunning(true);
  };

  const submitExam = () => {
    if (isSubmitted) return;
    setIsSubmitted(true);
    setIsRunning(false);

    let correctCount = 0;
    examQuestions.forEach((q) => {
      const ans = userAnswers[q.id] || '';
      const ok = checkUserAnswer(q, ans);
      if (ok) correctCount++;
      onRecordQuestion(q.id, ok);
    });

    const chName =
      examConfig.chapterId === 'all'
        ? 'Tổng hợp 8 Chương'
        : chapters.find((c) => c.id === examConfig.chapterId)?.subtitle || 'Tùy chọn';

    sfx.paper();
    onAddExamHistory({
      mode: `${chName} (${examQuestions.length} câu)`,
      score: correctCount,
      total: examQuestions.length,
      timeSpentSec: Math.max(1, totalDurationSec - secondsLeft),
    });

    if (correctCount / Math.max(1, examQuestions.length) >= 0.7) {
      try {
        confetti({ particleCount: 100, spread: 80, origin: { y: 0.6 } });
      } catch {}
    }
  };

  // Timer tick
  useEffect(() => {
    if (!isRunning || isSubmitted) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning, isSubmitted]);

  useEffect(() => {
    if (isRunning && secondsLeft === 0 && !isSubmitted) {
      submitExam();
    }
  }, [secondsLeft, isRunning, isSubmitted]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const scoreSummary = useMemo(() => {
    if (!isSubmitted) return { correct: 0, pct: 0 };
    let correct = 0;
    examQuestions.forEach((q) => {
      if (checkUserAnswer(q, userAnswers[q.id] || '')) correct++;
    });
    return {
      correct,
      pct: Math.round((correct / Math.max(1, examQuestions.length)) * 100),
    };
  }, [isSubmitted, examQuestions, userAnswers]);

  // ============================================================================
  // SETUP SCREEN
  // ============================================================================
  if (!isRunning && !isSubmitted) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="rounded-3xl bg-gradient-to-br from-stone-900 via-red-950 to-stone-950 text-white p-8 shadow-xl border border-red-500/20 space-y-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase">
              <Trophy className="w-3.5 h-3.5" /> Đấu Trường Thi Thử FPTU
            </span>
            <h1 className="text-2xl sm:text-3xl font-black">
              Mô Phỏng Kỳ Thi Tìm Hiểu Văn Hóa Nhật Bản
            </h1>
            <p className="text-sm text-stone-300 max-w-2xl">
              Đề thi kết hợp ngẫu nhiên cả 3 dạng bài: Đúng – Sai, Trắc nghiệm 4 đáp án và Trả lời
              ngắn. Các câu làm sai sẽ tự động được đưa vào Sổ Tay Câu Sai để bạn ôn lại!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-black/40 p-4 rounded-2xl border border-white/10 space-y-2">
              <label className="text-xs font-bold text-stone-300 uppercase">Phạm vi đề thi</label>
              <select
                value={examConfig.chapterId}
                onChange={(e) => setExamConfig((c) => ({ ...c, chapterId: e.target.value }))}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-sm font-bold text-white"
              >
                <option value="all">Tổng hợp toàn bộ 13 chủ đề (967 câu)</option>
                {chapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.subtitle} ({ch.questionCount} câu)
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-black/40 p-4 rounded-2xl border border-white/10 space-y-2">
              <label className="text-xs font-bold text-stone-300 uppercase">Số lượng câu hỏi</label>
              <select
                value={examConfig.count}
                onChange={(e) => {
                  const count = Number(e.target.value);
                  setExamConfig((c) => ({
                    ...c,
                    count,
                    durationMinutes: Math.max(5, Math.round(count * 0.5)),
                  }));
                }}
                className="w-full px-3 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-sm font-bold text-white"
              >
                <option value={15}>Đề Khởi Động (15 câu)</option>
                <option value={30}>Đề Tiêu Chuẩn (30 câu)</option>
                <option value={50}>Đề Tăng Tốc (50 câu)</option>
                <option value={100}>Đề Đại Chiến (100 câu)</option>
              </select>
            </div>

            <div className="bg-black/40 p-4 rounded-2xl border border-white/10 space-y-2">
              <label className="text-xs font-bold text-stone-300 uppercase">Thời gian làm bài</label>
              <select
                value={examConfig.durationMinutes}
                onChange={(e) =>
                  setExamConfig((c) => ({ ...c, durationMinutes: Number(e.target.value) }))
                }
                className="w-full px-3 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-sm font-bold text-white"
              >
                <option value={10}>10 Phút</option>
                <option value={15}>15 Phút</option>
                <option value={25}>25 Phút</option>
                <option value={45}>45 Phút</option>
              </select>
            </div>
          </div>

          <button
            onClick={startExam}
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#D9381E] to-orange-500 hover:opacity-95 text-white font-black text-base shadow-xl transition cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            Bắt Đầu Làm Bài Thi Ngay
          </button>
        </div>

        {/* Recent Exam History */}
        {progress.examHistory.length > 0 && (
          <div className="bg-white dark:bg-[#161D27] p-6 rounded-3xl border border-stone-200 dark:border-stone-800 space-y-4">
            <h3 className="text-base font-extrabold flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              Lịch Sử Các Lần Thi Thử Gần Nhất
            </h3>
            <div className="divide-y divide-stone-100 dark:divide-stone-800">
              {progress.examHistory.map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <span className="font-bold">{item.mode}</span>
                    <span className="text-xs text-stone-400 ml-2">{item.date}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xs text-stone-500">
                      Thời gian: {formatTime(item.timeSpentSec)}
                    </span>
                    <span className="px-3 py-1 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-black">
                      {item.score}/{item.total} ({Math.round((item.score / item.total) * 100)}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============================================================================
  // ACTIVE EXAM OR REVIEW SCREEN
  // ============================================================================
  const currentQ = examQuestions[currentIdx];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Question Area */}
      <div className="lg:col-span-2 space-y-5">
        {isSubmitted && (
          <div className="p-6 rounded-3xl bg-gradient-to-r from-stone-900 via-red-950 to-stone-900 text-white border border-amber-500/40 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold uppercase text-amber-300">Kết Quả Bài Thi Thử</div>
              <div className="text-2xl sm:text-3xl font-black mt-1">
                Đạt {scoreSummary.correct} / {examQuestions.length} câu ({scoreSummary.pct}%)
              </div>
              <p className="text-xs text-stone-300 mt-1">
                Hãy bấm vào từng ô câu hỏi bên phải để xem giải thích chi tiết.
              </p>
            </div>
            <button
              onClick={() => {
                setIsSubmitted(false);
                setIsRunning(false);
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 text-stone-950 font-black text-xs sm:text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Tạo Đề Thi Mới
            </button>
          </div>
        )}

        {currentQ && (
          <div className="bg-white dark:bg-[#161D27] p-6 sm:p-8 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-lg bg-stone-900 text-white dark:bg-white dark:text-stone-900 text-xs font-black">
                  Câu {currentIdx + 1} / {examQuestions.length}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-red-500/10 text-[#D9381E] dark:text-amber-300 text-xs font-bold">
                  {currentQ.topic}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-stone-800 text-xs font-semibold">
                  {currentQ.difficulty}
                </span>
              </div>

              {!isSubmitted && (
                <button
                  onClick={() =>
                    setFlaggedIds((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }))
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer ${
                    flaggedIds[currentQ.id]
                      ? 'bg-amber-500/20 border-amber-500 text-amber-600 dark:text-amber-300'
                      : 'border-stone-200 dark:border-stone-700 text-stone-500'
                  }`}
                >
                  <Flag className="w-3.5 h-3.5" />
                  {flaggedIds[currentQ.id] ? 'Đã cắm cờ' : 'Đánh dấu phân vân'}
                </button>
              )}
            </div>

            <div className="text-lg sm:text-xl font-bold leading-relaxed">{currentQ.prompt}</div>

            {/* Answer Controls */}
            {currentQ.type === 'true-false' && (
              <div className="grid grid-cols-2 gap-4">
                {['Đúng', 'Sai'].map((opt) => {
                  const chosen = userAnswers[currentQ.id] === opt;
                  return (
                    <button
                      key={opt}
                      disabled={isSubmitted}
                      onClick={() => setUserAnswers((p) => ({ ...p, [currentQ.id]: opt }))}
                      className={`p-4 rounded-2xl border-2 font-extrabold text-base transition cursor-pointer ${
                        chosen
                          ? 'bg-[#D9381E] text-white border-[#D9381E]'
                          : 'bg-stone-50 dark:bg-stone-800/70 border-stone-200 dark:border-stone-700'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            )}

            {currentQ.type === 'multiple-choice' && (
              <div className="grid grid-cols-1 gap-3">
                {currentQ.options.map((optText, i) => {
                  const letter = ['A', 'B', 'C', 'D'][i];
                  const chosen = userAnswers[currentQ.id] === letter;
                  return (
                    <button
                      key={letter}
                      disabled={isSubmitted}
                      onClick={() => setUserAnswers((p) => ({ ...p, [currentQ.id]: letter }))}
                      className={`p-4 rounded-2xl border-2 text-left flex items-start gap-3 transition cursor-pointer ${
                        chosen
                          ? 'bg-[#D9381E]/15 border-[#D9381E] text-[#D9381E] dark:text-amber-300'
                          : 'bg-stone-50 dark:bg-stone-800/70 border-stone-200 dark:border-stone-700'
                      }`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg font-black text-xs flex items-center justify-center shrink-0 ${
                          chosen
                            ? 'bg-[#D9381E] text-white'
                            : 'bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-200'
                        }`}
                      >
                        {letter}
                      </span>
                      <span className="font-semibold text-sm sm:text-base">{optText}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {currentQ.type === 'short-answer' && (
              <input
                type="text"
                disabled={isSubmitted}
                value={userAnswers[currentQ.id] || ''}
                onChange={(e) => setUserAnswers((p) => ({ ...p, [currentQ.id]: e.target.value }))}
                placeholder="Nhập câu trả lời ngắn của bạn..."
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 font-semibold"
              />
            )}

            {/* Post-Submission Explanation */}
            {isSubmitted && (
              <div
                className={`p-5 rounded-2xl border space-y-2 ${
                  checkUserAnswer(currentQ, userAnswers[currentQ.id] || '')
                    ? 'bg-emerald-500/10 border-emerald-500/40'
                    : 'bg-red-500/10 border-red-500/40'
                }`}
              >
                <div className="flex items-center gap-2 font-black text-sm">
                  {checkUserAnswer(currentQ, userAnswers[currentQ.id] || '') ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      <span className="text-emerald-700 dark:text-emerald-300">
                        Bạn trả lời ĐÚNG
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-red-500" />
                      <span className="text-red-700 dark:text-red-300">
                        Bạn trả lời: "{userAnswers[currentQ.id] || '(Bỏ trống)'}"
                      </span>
                    </>
                  )}
                </div>
                <div className="text-sm font-bold">Đáp án đúng: {currentQ.answer}</div>
                {currentQ.explanation && (
                  <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                    <strong>Giải thích:</strong> {currentQ.explanation}
                  </p>
                )}
              </div>
            )}

            {/* Prev / Next Navigation */}
            <div className="flex items-center justify-between pt-3 border-t border-stone-100 dark:border-stone-800">
              <button
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 font-bold text-xs sm:text-sm disabled:opacity-40 cursor-pointer"
              >
                ← Câu trước
              </button>
              <button
                disabled={currentIdx + 1 >= examQuestions.length}
                onClick={() => setCurrentIdx((i) => Math.min(examQuestions.length - 1, i + 1))}
                className="px-4 py-2.5 rounded-xl bg-stone-900 text-white dark:bg-white dark:text-stone-900 font-bold text-xs sm:text-sm disabled:opacity-40 cursor-pointer"
              >
                Câu tiếp theo →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Right Column: Timer & Question Palette */}
      <div className="space-y-4">
        <div className="sticky top-24 bg-white dark:bg-[#161D27] p-6 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-sm space-y-5">
          {!isSubmitted && (
            <div className="flex items-center justify-between p-4 rounded-2xl bg-stone-900 text-white">
              <div className="flex items-center gap-2 text-xs font-bold text-stone-300">
                <Clock className="w-4 h-4 text-amber-400" />
                <span>Thời gian còn lại</span>
              </div>
              <div
                className={`text-2xl font-black font-mono ${
                  secondsLeft < 60 ? 'text-red-400 animate-pulse' : 'text-amber-400'
                }`}
              >
                {formatTime(secondsLeft)}
              </div>
            </div>
          )}

          <div>
            <div className="text-xs font-bold uppercase text-stone-400 mb-3">
              Bảng Điều Hướng Câu Hỏi
            </div>
            <div className="grid grid-cols-5 sm:grid-cols-6 gap-2">
              {examQuestions.map((q, idx) => {
                const answered = !!(userAnswers[q.id] && userAnswers[q.id].trim());
                const flagged = !!flaggedIds[q.id];
                const isCurrent = idx === currentIdx;

                let cellClass =
                  'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border-transparent';
                if (isSubmitted) {
                  const ok = checkUserAnswer(q, userAnswers[q.id] || '');
                  cellClass = ok
                    ? 'bg-emerald-500 text-white'
                    : 'bg-red-500 text-white';
                } else if (flagged) {
                  cellClass = 'bg-amber-500 text-stone-950';
                } else if (answered) {
                  cellClass = 'bg-stone-900 text-white dark:bg-amber-400 dark:text-stone-950';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-10 rounded-xl font-bold text-xs border-2 transition cursor-pointer ${cellClass} ${
                      isCurrent ? 'ring-2 ring-[#D9381E]' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {!isSubmitted && (
            <button
              onClick={submitExam}
              className="w-full py-3.5 rounded-2xl bg-[#D9381E] hover:bg-red-700 text-white font-black text-sm shadow-lg transition cursor-pointer"
            >
              Nộp Bài & Chấm Điểm ({Object.keys(userAnswers).length}/{examQuestions.length})
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
