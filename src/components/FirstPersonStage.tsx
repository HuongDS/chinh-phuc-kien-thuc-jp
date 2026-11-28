import React, { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { ChevronLeft, ChevronRight, BookOpen, CheckCircle2, ShieldAlert, Trophy, SkipForward } from 'lucide-react';
import { Chapter, KnowledgeCard, Question, StoryStage } from '../types/quiz';
import { sfx } from '../utils/sfx';
import { checkUserAnswer, getAcceptedVariants } from '../utils/answerMatcher';
import { GatekeeperAvatarSvg, StageBackdropSvg } from './JapaneseArt2D';

type Phase =
  | 'cover'      // closed book on the desk
  | 'opening'    // cover swings open
  | 'reading'    // open book, flipping pages
  | 'closed'     // book closed in the middle
  | 'shelved'    // book pushed to the side
  | 'enter'      // gatekeeper walks in
  | 'quiz'       // exam paper on the desk
  | 'standing'   // player stands up
  | 'done';

interface Props {
  chapter: Chapter;
  stage: StoryStage;
  stageIndex: number;
  hasNext: boolean;
  knowledge: KnowledgeCard[];
  questions: Question[];
  alreadyCleared: boolean;
  onSeenCard: (id: string) => void;
  onRecordQuestion: (id: string, ok: boolean) => void;
  onRemoveWrong: (id: string) => void;
  onCleared: (stageId: string) => void;
  onNextStage: () => void;
  onExit: () => void;
}

const FLIP_MS = 700;

const LeftPage: React.FC<{ card: KnowledgeCard; n: number; total: number }> = ({ card, n, total }) => (
  <div className="h-full p-5 sm:p-7 flex flex-col justify-between text-stone-800">
    <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-800/80">
      <span>{card.topic}</span>
      <span>{card.difficulty}</span>
    </div>
    <div className="text-center space-y-3">
      <div className="text-[11px] font-bold uppercase tracking-[0.25em] text-red-800/70">Từ khóa bài học</div>
      <div className="text-2xl sm:text-3xl font-black text-[#9b1c0c] leading-snug break-words">
        {card.keyword || 'Kiến thức trọng tâm'}
      </div>
      <div className="mx-auto w-16 h-0.5 bg-red-800/40" />
    </div>
    <div className="text-center text-xs font-semibold text-stone-500">— Trang {n} / {total} —</div>
  </div>
);

const RightPage: React.FC<{ card: KnowledgeCard }> = ({ card }) => (
  <div className="h-full p-5 sm:p-7 overflow-y-auto text-stone-800 space-y-3">
    <p className="text-base sm:text-lg font-bold leading-relaxed">{card.fact}</p>
    {card.explanation && (
      <p className="text-xs sm:text-sm leading-relaxed text-stone-700 border-t border-amber-900/20 pt-3">
        <strong className="text-amber-900">Giải thích: </strong>
        {card.explanation}
      </p>
    )}
  </div>
);

const PAGE_BG = 'bg-gradient-to-br from-[#f8efd6] to-[#efe0b9]';

const Hands: React.FC = () => (
  <svg viewBox="0 0 800 140" className="absolute bottom-0 left-0 w-full h-24 sm:h-32 pointer-events-none z-30" preserveAspectRatio="xMidYMax slice">
    {/* left sleeve + hand */}
    <path d="M40 140C60 90 120 70 190 78L205 140Z" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="3" />
    <ellipse cx="205" cy="96" rx="34" ry="20" fill="#f3cf9c" stroke="#8a5a2b" strokeWidth="2.5" />
    {/* right sleeve + hand */}
    <path d="M760 140C740 90 680 70 610 78L595 140Z" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="3" />
    <ellipse cx="595" cy="96" rx="34" ry="20" fill="#f3cf9c" stroke="#8a5a2b" strokeWidth="2.5" />
  </svg>
);

const Sheet: React.FC<{ card: KnowledgeCard; n: number; total: number }> = ({ card, n, total }) => (
  <div className={`absolute inset-0 ${PAGE_BG} rounded-md border border-amber-900/25 shadow-[0_12px_26px_rgba(0,0,0,0.55)] overflow-y-auto p-4 text-stone-800`}>
    <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-amber-800/80">
      <span>{card.topic}</span>
      <span>{card.difficulty}</span>
    </div>
    <div className="mt-3 text-center space-y-2">
      <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-red-800/70">Từ khóa bài học</div>
      <div className="text-xl font-black text-[#9b1c0c] leading-snug break-words">{card.keyword || 'Kiến thức trọng tâm'}</div>
      <div className="mx-auto w-14 h-0.5 bg-red-800/40" />
    </div>
    <p className="mt-3 text-base font-bold leading-relaxed">{card.fact}</p>
    {card.explanation && (
      <p className="mt-3 text-sm leading-relaxed text-stone-700 border-t border-amber-900/20 pt-3">
        <strong className="text-amber-900">Giải thích: </strong>
        {card.explanation}
      </p>
    )}
    <div className="mt-4 text-center text-xs font-semibold text-stone-500">— Tờ {n} / {total} —</div>
  </div>
);

const Arm: React.FC<{ transform: string; opacity: number; transition: string }> = ({ transform, opacity, transition }) => (
  <div className="absolute z-20 pointer-events-none" style={{ left: 'calc(100% - 30px)', top: '40%', width: 210, transform, opacity, transition }}>
    <svg viewBox="0 0 210 76" className="w-full h-auto overflow-visible">
      <path d="M210 8L78 22C56 24 44 31 44 40C44 49 56 56 78 58L210 70Z" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="3" strokeLinejoin="round" />
      <path d="M96 24C92 36 92 46 96 57" stroke="#7f1d1d" strokeWidth="3" fill="none" />
      <ellipse cx="38" cy="40" rx="34" ry="22" fill="#f3cf9c" stroke="#8a5a2b" strokeWidth="2.5" />
      <ellipse cx="26" cy="22" rx="18" ry="8" fill="#f3cf9c" stroke="#8a5a2b" strokeWidth="2.5" transform="rotate(-18 26 22)" />
    </svg>
  </div>
);

function useIsMobile() {
  const q = '(max-width: 639px)';
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const h = () => setM(mq.matches);
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, []);
  return m;
}

export const FirstPersonStage: React.FC<Props> = ({
  chapter, stage, stageIndex, hasNext, knowledge, questions, alreadyCleared,
  onSeenCard, onRecordQuestion, onRemoveWrong, onCleared, onNextStage, onExit,
}) => {
  const [phase, setPhase] = useState<Phase>('cover');
  const [idx, setIdx] = useState(0);
  const [flip, setFlip] = useState<{ dir: 'next' | 'prev'; active: boolean } | null>(null);
  const [pull, setPull] = useState<{ dir: 'next' | 'prev'; stage: number } | null>(null);
  const mobile = useIsMobile();


  // quiz state
  const [queue, setQueue] = useState<Question[]>([]);
  const [total, setTotal] = useState(0);
  const [current, setCurrent] = useState<Question | null>(null);
  const [input, setInput] = useState('');
  const [fb, setFb] = useState<{ ok: boolean; answer: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [paperIn, setPaperIn] = useState(false);

  const cards = knowledge;
  const card = cards[idx];
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // mark the viewed page as collected
  useEffect(() => {
    if (phase === 'reading' && card) onSeenCard(card.id);
  }, [phase, idx]);

  const openBook = () => {
    sfx.bookOpen();
    setPhase('opening');
    later(() => setPhase('reading'), 850);
  };

  const startPull = (dir: 'next' | 'prev') => {
    sfx.paper();
    setPull({ dir, stage: 0 });
    if (dir === 'next') {
      later(() => setPull({ dir, stage: 1 }), 40);
      later(() => setPull({ dir, stage: 2 }), 340);
      later(() => { setIdx((i) => i + 1); setPull(null); }, 1010);
    } else {
      later(() => setPull({ dir, stage: 1 }), 40);
      later(() => { setIdx((i) => i - 1); setPull(null); }, 720);
    }
  };

  const flipTo = (dir: 'next' | 'prev') => {
    if (flip || pull || phase !== 'reading') return;
    if (dir === 'next' && idx >= cards.length - 1) return;
    if (dir === 'prev' && idx <= 0) return;
    if (mobile) { startPull(dir); return; }
    sfx.flip();
    setFlip({ dir, active: false });
    later(() => setFlip({ dir, active: true }), 30);
    later(() => {
      setIdx((i) => (dir === 'next' ? i + 1 : i - 1));
      setFlip(null);
    }, FLIP_MS + 60);
  };

  const closeBook = () => {
    sfx.bookClose();
    setPhase('closed');
    later(() => { sfx.slide(); setPhase('shelved'); }, 800);
    later(() => { sfx.footsteps(); setPhase('enter'); }, 2000);
  };

  const skipToGate = () => {
    timers.current.forEach(clearTimeout);
    setFlip(null);
    setPhase('shelved');
    later(() => { sfx.footsteps(); setPhase('enter'); }, 400);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (phase !== 'reading') return;
      if (e.key === 'ArrowRight') flipTo('next');
      if (e.key === 'ArrowLeft') flipTo('prev');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const startQuiz = () => {
    const order: Record<string, number> = { 'Dễ': 1, 'Trung bình': 2, 'Khó': 3 };
    const pool = [...questions].sort((a, b) => (order[a.difficulty] || 2) - (order[b.difficulty] || 2));
    setTotal(pool.length);
    setCurrent(pool[0] || null);
    setQueue(pool.slice(1));
    setInput('');
    setFb(null);
    setMistakes(0);
    sfx.paper();
    setPhase('quiz');
    setPaperIn(false);
    later(() => setPaperIn(true), 50);
  };

  const submit = (answer?: string) => {
    if (!current || fb) return;
    const a = answer !== undefined ? answer : input;
    if (!a.trim()) return;
    const ok = checkUserAnswer(current, a);
    onRecordQuestion(current.id, ok);
    if (ok) onRemoveWrong(current.id);
    else setMistakes((m) => m + 1);
    if (ok) sfx.correct(); else sfx.wrong();
    setFb({ ok, answer: a });
  };

  const nextQuestion = () => {
    if (!current || !fb) return;
    const q = fb.ok ? [...queue] : [...queue, current];
    if (q.length === 0) {
      onCleared(stage.id);
      sfx.clear();
      try { confetti({ particleCount: 90, spread: 75, origin: { y: 0.7 } }); } catch {}
      setCurrent(null);
      sfx.chair();
      setPhase('standing');
      later(() => setPhase('done'), 2600);
      return;
    }
    setCurrent(q[0]);
    setQueue(q.slice(1));
    setInput('');
    setFb(null);
  };

  const gk = stage.gatekeeper;
  const reading = phase === 'reading';
  const standing = phase === 'standing' || phase === 'done';
  const bookShelved = ['shelved', 'enter', 'quiz', 'standing', 'done'].includes(phase);

  const leftIdx = flip?.dir === 'prev' ? idx - 1 : idx;
  const rightIdx = flip?.dir === 'next' ? idx + 1 : idx;
  const leafFront = flip?.dir === 'next' ? cards[idx] : cards[idx];
  const leafBack = flip?.dir === 'next' ? cards[idx + 1] : cards[idx - 1];

  const closedBook = useMemo(
    () => (
      <div className="relative w-52 h-72 sm:w-64 sm:h-80 rounded-r-xl rounded-l-md bg-gradient-to-br from-[#8f1d12] via-[#b3261a] to-[#6e150d] border-2 border-[#4a0d07] shadow-[0_18px_30px_rgba(0,0,0,0.55)] flex flex-col items-center justify-center text-center p-5 text-amber-100">
        <div className="absolute left-0 top-0 bottom-0 w-4 bg-black/30 rounded-l-md" />
        <div className="absolute inset-3 border border-amber-300/50 rounded-md pointer-events-none" />
        <div className="text-5xl font-black font-serif text-amber-300/90">{chapter.kanji}</div>
        <div className="mt-3 text-xs font-bold uppercase tracking-widest text-amber-200/80">Ngọn {stage.stageNumber}</div>
        <div className="mt-1 text-sm sm:text-base font-extrabold leading-snug">{stage.name}</div>
      </div>
    ),
    [chapter.kanji, stage.name, stage.stageNumber]
  );

  // ---------------------------------------------------------------- render
  return (
    <div className="relative w-full rounded-3xl overflow-hidden border-2 border-stone-900 shadow-2xl bg-stone-950 select-none" style={{ height: mobile ? 'min(88dvh, 780px)' : 'min(82vh, 760px)', minHeight: mobile ? 520 : 560 }}>
      {/* WALL + WINDOW (era scenery) */}
      <div
        className="absolute inset-0 transition-transform duration-[2400ms] ease-in-out origin-top"
        style={{ transform: standing ? 'scale(1.18) translateY(4%)' : 'scale(1)', filter: standing ? 'brightness(1.15)' : 'none' }}
      >
        <div className="absolute inset-x-0 top-0 h-[58%]">
          <StageBackdropSvg atmosphere={stage.atmosphere} className="w-full h-full" />
          {/* window frame (shoji) */}
          <div className="absolute inset-0 pointer-events-none border-[10px] border-[#2b1a10]" />
          <div className="absolute inset-y-0 left-1/3 w-1.5 bg-[#2b1a10]/90 pointer-events-none" />
          <div className="absolute inset-y-0 left-2/3 w-1.5 bg-[#2b1a10]/90 pointer-events-none" />
          <div className="absolute inset-x-0 top-1/2 h-1.5 bg-[#2b1a10]/90 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/50" />
        </div>
        <div className="absolute inset-x-0 top-[58%] bottom-0 bg-[#1a0f0a]" />

        {/* GATEKEEPER, standing behind the desk */}
        {(phase === 'enter' || phase === 'quiz') && (
          <div className="absolute left-1/2 top-[8%] -translate-x-1/2 z-10" style={{ animation: 'gateWalkIn 1.8s ease-out both' }}>
            <div style={{ animation: 'bob 0.6s ease-in-out 3' }}>
              <GatekeeperAvatarSvg avatar={gk.avatar} className="w-40 h-40 sm:w-56 sm:h-56 drop-shadow-[0_10px_20px_rgba(0,0,0,0.6)]" />
            </div>
          </div>
        )}
      </div>

      {/* DESK (first-person) */}
      <div
        className="absolute inset-x-0 bottom-0 h-[52%] z-20 transition-transform duration-[2400ms] ease-in-out"
        style={{
          transform: standing ? 'translateY(110%)' : 'none',
          background: 'linear-gradient(180deg,#5b3a21 0%,#3f2615 55%,#2a190d 100%)',
          boxShadow: '0 -14px 30px rgba(0,0,0,0.6)',
        }}
      >
        <div className="absolute inset-0 opacity-25" style={{ backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 46px, rgba(0,0,0,.35) 46px 48px)' }} />
        <div className="absolute -top-px inset-x-0 h-2 bg-gradient-to-b from-amber-200/30 to-transparent" />
      </div>

      {/* TOP BAR */}
      <div className="absolute top-3 left-3 right-3 z-40 flex items-start justify-between gap-3">
        <div className="px-3.5 py-2 rounded-2xl bg-black/55 backdrop-blur text-white">
          <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">{chapter.subtitle} · Ngọn {stage.stageNumber}/{chapter.stages.length}</div>
          <div className="text-sm sm:text-base font-extrabold">{stage.name}</div>
          <div className="text-[11px] text-stone-300">{stage.era} · {stage.location}</div>
        </div>
        <button onClick={onExit} className="px-3.5 py-2 rounded-xl bg-black/55 backdrop-blur text-white text-xs font-bold hover:bg-black/70 cursor-pointer">
          Về bản đồ
        </button>
      </div>

      {/* BOOK AREA */}
      <div className="absolute inset-x-0 bottom-[8%] top-[20%] z-30 flex items-center justify-center" style={{ perspective: 1700 }}>
        {/* closed book (cover / closed / shelved) */}
        {!reading && phase !== 'standing' && phase !== 'done' && (
          <div
            className="transition-all duration-[900ms] ease-in-out"
            style={{
              transform: bookShelved
                ? 'translate(-46vw, 18vh) rotateX(50deg) rotateZ(-14deg) scale(0.42)'
                : phase === 'opening'
                ? 'rotateX(20deg) scale(1.08)'
                : 'rotateX(24deg)',
              opacity: phase === 'opening' ? 0 : 1,
              transitionProperty: 'transform, opacity',
              transitionDuration: phase === 'opening' ? '700ms' : '900ms',
            }}
          >
            {closedBook}
          </div>
        )}

        {/* shelved book stays visible in the corner */}
        {phase === 'cover' && (
          <div className="absolute z-40 bottom-0 flex flex-col items-center gap-3 translate-y-2">
            <div className="max-w-md text-center px-4 py-2.5 rounded-2xl bg-black/65 backdrop-blur text-stone-100 text-xs sm:text-sm italic">
              {stage.storyIntro}
            </div>
            <button onClick={openBook} className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-[#D9381E] to-orange-500 text-white font-black text-sm shadow-xl hover:opacity-95 cursor-pointer">
              <BookOpen className="w-4 h-4" /> Mở sách ({cards.length} trang)
            </button>
          </div>
        )}

        {/* open book */}
        {reading && card && !mobile && (
          <div
            className="relative w-[min(94%,880px)]"
            style={{ transform: 'rotateX(16deg)', transformStyle: 'preserve-3d', animation: 'bookOpen 0.6s ease-out both' }}
          >
            <div className="relative grid grid-cols-2 rounded-lg shadow-[0_26px_40px_rgba(0,0,0,0.65)] border-y-4 border-[#5a1810] bg-[#7a1f14]" style={{ height: 'clamp(300px, 46vh, 420px)', transformStyle: 'preserve-3d' }}>
              <div className={`relative ${PAGE_BG} rounded-l-md border-r border-amber-900/30 overflow-hidden`}>
                <LeftPage card={cards[Math.max(0, leftIdx)]} n={Math.max(0, leftIdx) + 1} total={cards.length} />
                <div className="absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-black/20 to-transparent pointer-events-none" />
              </div>
              <div className={`relative ${PAGE_BG} rounded-r-md overflow-hidden`}>
                <RightPage card={cards[Math.min(cards.length - 1, rightIdx)]} />
                <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black/20 to-transparent pointer-events-none" />
              </div>

              {/* turning leaf */}
              {flip && (
                <div
                  className="absolute top-0 h-full w-1/2 z-10"
                  style={{
                    [flip.dir === 'next' ? 'right' : 'left']: 0,
                    transformOrigin: flip.dir === 'next' ? 'left center' : 'right center',
                    transformStyle: 'preserve-3d',
                    transition: `transform ${FLIP_MS}ms cubic-bezier(.45,.05,.3,1)`,
                    transform: flip.active ? `rotateY(${flip.dir === 'next' ? -180 : 180}deg)` : 'rotateY(0deg)',
                  } as React.CSSProperties}
                >
                  <div className={`absolute inset-0 ${PAGE_BG} overflow-hidden`} style={{ backfaceVisibility: 'hidden' }}>
                    {flip.dir === 'next' ? <RightPage card={leafFront} /> : <LeftPage card={leafFront} n={idx + 1} total={cards.length} />}
                  </div>
                  <div className={`absolute inset-0 ${PAGE_BG} overflow-hidden`} style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
                    {leafBack && (flip.dir === 'next'
                      ? <LeftPage card={leafBack} n={idx + 2} total={cards.length} />
                      : <RightPage card={leafBack} />)}
                  </div>
                </div>
              )}
              <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-3 bg-gradient-to-r from-transparent via-black/35 to-transparent pointer-events-none z-20" />
            </div>

            {/* page controls */}
            <div className="mt-4 flex items-center justify-center gap-3" style={{ transform: 'rotateX(-16deg)' }}>
              <button onClick={() => flipTo('prev')} disabled={idx === 0 || !!flip} className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-black/60 text-white text-xs sm:text-sm font-bold disabled:opacity-35 cursor-pointer">
                <ChevronLeft className="w-4 h-4" /> Trang trước
              </button>
              <span className="px-3 py-1.5 rounded-lg bg-black/60 text-amber-200 text-xs font-bold">{idx + 1} / {cards.length}</span>
              {idx < cards.length - 1 ? (
                <button onClick={() => flipTo('next')} disabled={!!flip} className="inline-flex items-center gap-1 px-5 py-2.5 rounded-xl bg-amber-500 text-stone-950 text-xs sm:text-sm font-black cursor-pointer disabled:opacity-60">
                  Lật trang <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button onClick={closeBook} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-500 text-stone-950 text-xs sm:text-sm font-black cursor-pointer">
                  <CheckCircle2 className="w-4 h-4" /> Gấp sách lại
                </button>
              )}
            </div>
          </div>
        )}

        {/* gatekeeper dialogue */}
        {phase === 'enter' && (
          <div className="absolute z-40 bottom-2 w-[min(94%,640px)] p-5 rounded-2xl bg-black/80 backdrop-blur text-white space-y-3" style={{ animation: 'fadeUp .6s 1.4s both' }}>
            <div className="text-xs font-bold uppercase tracking-wider text-red-300">{gk.title} · {gk.name}</div>
            <p className="text-sm sm:text-base italic leading-relaxed">“{gk.greeting}”</p>
            <div className="text-xs text-stone-300">{gk.name} đặt một tờ đề lên bàn trước mặt bạn ({questions.length} câu).</div>
            <button onClick={startQuiz} className="px-5 py-2.5 rounded-xl bg-[#D9381E] hover:bg-red-700 text-white font-black text-sm cursor-pointer">
              Cầm bút làm bài
            </button>
          </div>
        )}

        {/* exam paper */}
        {phase === 'quiz' && current && (
          <div
            className="absolute z-40 bottom-0 w-[min(96%,720px)] max-h-full overflow-y-auto rounded-xl bg-gradient-to-br from-[#fbf5e6] to-[#f1e6c8] text-stone-900 shadow-[0_20px_40px_rgba(0,0,0,0.6)] p-5 sm:p-6 space-y-3 transition-all duration-700"
            style={{ transform: paperIn ? 'rotateX(8deg) translateY(0)' : 'rotateX(8deg) translateY(120%)' }}
          >
            <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-red-800">
              <span>
                {current.type === 'true-false' ? 'Đúng – Sai' : current.type === 'multiple-choice' ? 'Trắc nghiệm' : 'Trả lời ngắn'}
                {current.note?.includes('【JP】') ? ' · 【JP】 trả lời bằng tiếng Nhật' : ''}
              </span>
              <span>Còn {queue.length + 1} câu · {current.difficulty}</span>
            </div>
            <div className="h-1.5 rounded-full bg-amber-900/15 overflow-hidden">
              <div className="h-full bg-emerald-600 transition-all" style={{ width: `${Math.round(((total - queue.length - 1) / Math.max(1, total)) * 100)}%` }} />
            </div>
            <p className="text-base sm:text-lg font-bold leading-relaxed">{current.prompt}</p>

            {current.type === 'true-false' && (
              <div className="grid grid-cols-2 gap-3">
                {['Đúng', 'Sai'].map((o) => (
                  <button key={o} disabled={!!fb} onClick={() => submit(o)}
                    className={`py-3 rounded-xl border-2 font-extrabold cursor-pointer ${fb ? (current.answer === o ? 'bg-emerald-200 border-emerald-600' : fb.answer === o ? 'bg-red-200 border-red-600' : 'border-amber-900/20') : 'border-amber-900/30 hover:border-[#D9381E] bg-white/60'}`}>
                    {o === 'Đúng' ? '⭕ ĐÚNG' : '❌ SAI'}
                  </button>
                ))}
              </div>
            )}

            {current.type === 'multiple-choice' && (
              <div className="grid gap-2">
                {current.options.map((t, i) => {
                  const L = ['A', 'B', 'C', 'D'][i];
                  return (
                    <button key={L} disabled={!!fb} onClick={() => submit(L)}
                      className={`text-left p-3 rounded-xl border-2 flex gap-3 text-sm font-semibold cursor-pointer ${fb ? (current.answer === L ? 'bg-emerald-200 border-emerald-600' : fb.answer === L ? 'bg-red-200 border-red-600' : 'border-amber-900/20') : 'border-amber-900/30 hover:border-[#D9381E] bg-white/60'}`}>
                      <span className="w-6 h-6 rounded-md bg-stone-800 text-white text-xs font-black flex items-center justify-center shrink-0">{L}</span>
                      <span>{t}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {current.type === 'short-answer' && !fb && (
              <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex gap-2">
                <input autoFocus value={input} onChange={(e) => setInput(e.target.value)} placeholder="Viết câu trả lời..."
                  className="flex-1 px-3 py-2.5 rounded-xl border-2 border-amber-900/30 bg-white/70 font-semibold focus:outline-none focus:border-[#D9381E]" />
                <button type="submit" className="px-4 py-2.5 rounded-xl bg-[#D9381E] text-white font-black text-sm cursor-pointer">Nộp</button>
              </form>
            )}

            {fb && (
              <div className={`p-3.5 rounded-xl border-2 space-y-2 ${fb.ok ? 'bg-emerald-100 border-emerald-500' : 'bg-red-100 border-red-500'}`}>
                <div className="flex items-center gap-2 font-black text-sm">
                  {fb.ok ? <><CheckCircle2 className="w-5 h-5 text-emerald-600" /> Chính xác!</> : <><ShieldAlert className="w-5 h-5 text-red-600" /> Chưa đúng — câu này sẽ quay lại ở cuối đề.</>}
                </div>
                <div className="text-sm font-bold">
                  Đáp án: {current.type === 'multiple-choice' ? `${current.answer}. ${current.options[['A', 'B', 'C', 'D'].indexOf(current.answer)] || ''}` : current.answer}
                  {current.type === 'short-answer' && current.acceptedAnswers.length > 0 && (
                    <span className="block text-xs font-normal opacity-75">Chấp nhận: {getAcceptedVariants(current).join(' · ')}</span>
                  )}
                </div>
                {current.explanation && <p className="text-xs sm:text-sm leading-relaxed">{current.explanation}</p>}
                <div className="flex justify-end">
                  <button autoFocus onClick={nextQuestion} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-stone-900 text-white font-black text-sm cursor-pointer">
                    {queue.length === 0 && fb.ok ? 'Nộp bài' : 'Câu tiếp'} <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MOBILE: one sheet at a time, the character's arm pulls it off the stack */}
      {reading && card && mobile && (() => {
        const moved = 'translateX(140%) rotate(10deg)';
        const hidden = 'translate(0,36px)';
        let sheetT = 'none', armT = hidden, armO = 0, sheetTr = 'none', armTr = 'transform 260ms ease-out, opacity 260ms';
        if (pull?.dir === 'next') {
          if (pull.stage === 1) { armT = 'translate(0,0)'; armO = 1; }
          if (pull.stage === 2) { sheetT = moved; armT = moved; armO = 1; sheetTr = armTr = 'transform 620ms cubic-bezier(.5,0,.9,.6)'; }
        } else if (pull?.dir === 'prev') {
          if (pull.stage === 0) { sheetT = moved; armT = moved; armO = 1; armTr = 'none'; }
          if (pull.stage === 1) { sheetT = 'none'; armT = 'translate(0,0)'; armO = 1; sheetTr = armTr = 'transform 620ms ease-out'; }
        }
        const topIdx = pull?.dir === 'prev' ? idx - 1 : idx;
        const underIdx = pull?.dir === 'next' ? idx + 1 : pull?.dir === 'prev' ? idx : -1;
        return (
          <>
            <div className="absolute inset-x-[4%] top-[14%] bottom-[17%] z-30">
              <div className="absolute inset-0 rounded-md bg-[#e6d4a8] border border-amber-900/25" style={{ transform: 'rotate(-1.8deg) translateY(5px)' }} />
              <div className="absolute inset-0 rounded-md bg-[#ecdcb3] border border-amber-900/25" style={{ transform: 'rotate(1.3deg) translateY(2px)' }} />
              {underIdx >= 0 && cards[underIdx] && <Sheet card={cards[underIdx]} n={underIdx + 1} total={cards.length} />}
              {cards[topIdx] && (
                <div className="absolute inset-0" style={{ transform: sheetT, transition: sheetTr, transformOrigin: 'bottom right' }}>
                  <Sheet card={cards[topIdx]} n={topIdx + 1} total={cards.length} />
                </div>
              )}
              <Arm transform={armT} opacity={armO} transition={armTr} />
            </div>
            <div className="absolute inset-x-0 bottom-3 z-40 flex items-center justify-center gap-2 px-3">
              <button onClick={() => flipTo('prev')} disabled={idx === 0 || !!pull} className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-xl bg-black/65 text-white text-sm font-bold disabled:opacity-35 cursor-pointer">
                <ChevronLeft className="w-4 h-4" /> Trước
              </button>
              <span className="px-3 py-2 rounded-lg bg-black/65 text-amber-200 text-xs font-bold">{idx + 1} / {cards.length}</span>
              {idx < cards.length - 1 ? (
                <button onClick={() => flipTo('next')} disabled={!!pull} className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-amber-500 text-stone-950 text-sm font-black cursor-pointer disabled:opacity-60">
                  Rút tờ tiếp <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button onClick={closeBook} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-500 text-stone-950 text-sm font-black cursor-pointer">
                  <CheckCircle2 className="w-4 h-4" /> Xong, gấp lại
                </button>
              )}
            </div>
          </>
        );
      })()}

      {/* skip link for revisits */}
      {(phase === 'cover' || (reading && !mobile)) && (
        <button onClick={skipToGate} className="absolute bottom-3 right-3 max-sm:right-auto max-sm:left-1/2 max-sm:-translate-x-1/2 z-40 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-black/55 text-stone-200 text-[11px] font-bold hover:bg-black/75 cursor-pointer">
          <SkipForward className="w-3.5 h-3.5" /> {alreadyCleared ? 'Bỏ qua sách, gặp người gác cổng' : 'Đã thuộc? Gặp người gác cổng'}
        </button>
      )}

      {/* standing up subtitle + hands */}
      {phase === 'standing' && (
        <div className="absolute inset-x-0 bottom-[16%] z-40 text-center px-6" style={{ animation: 'fadeUp .8s both' }}>
          <div className="inline-block max-w-xl px-5 py-3 rounded-2xl bg-black/65 backdrop-blur text-stone-100 italic text-sm sm:text-base">
            “{gk.victoryQuote}” <br />
            <span className="not-italic text-xs text-amber-300">Bạn đứng dậy, buộc lại dây giày và leo tiếp…</span>
          </div>
        </div>
      )}
      {!standing && !mobile && phase !== 'quiz' && <Hands />}

      {/* done */}
      {phase === 'done' && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" style={{ animation: 'fadeUp .6s both' }}>
          <div className="max-w-md w-full text-center p-7 rounded-3xl bg-gradient-to-b from-stone-900 to-stone-950 border-2 border-amber-400/50 text-white space-y-4">
            <Trophy className="w-12 h-12 text-amber-400 mx-auto" />
            <h2 className="text-2xl font-black text-amber-300">Đã chinh phục ngọn {stage.stageNumber}!</h2>
            <p className="text-sm text-stone-300">{total} câu hỏi hoàn tất · sửa {mistakes} lần sai.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
              <button onClick={() => { setIdx(0); setPhase('cover'); }} className="px-5 py-3 rounded-xl bg-stone-800 hover:bg-stone-700 font-bold text-sm cursor-pointer">Đọc lại sách</button>
              {hasNext ? (
                <button onClick={onNextStage} className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-stone-950 font-black text-sm cursor-pointer">Leo tiếp ngọn {stage.stageNumber + 1} →</button>
              ) : (
                <button onClick={onExit} className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-stone-950 font-black text-sm cursor-pointer">Về bản đồ leo núi</button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
