import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Chapter, KnowledgeCard } from '../types/quiz';
import { TravelerSpriteSvg } from './JapaneseArt2D';

const PER_LEG = 5;
// badge centres (percent of the map box), zig-zag from bottom to top like the reference
const POS: [number, number][] = [[27, 86], [64, 70], [29, 54], [62, 38], [29, 22]];

const Tree: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 7 }) => (
  <g>
    <rect x={x - 1} y={y} width="2" height="6" fill="#6b6f5a" />
    <circle cx={x} cy={y - 1} r={r} fill="#7da16f" />
  </g>
);

const Mountain: React.FC<{ twin: boolean }> = ({ twin }) => (
  <svg viewBox="0 0 160 120" className="w-[150px] h-[112px] overflow-visible">
    <defs>
      <linearGradient id="mtL" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9bb98c" />
        <stop offset="1" stopColor="#6f9764" />
      </linearGradient>
    </defs>
    {twin ? (
      <>
        <path d="M6 116C30 80 40 40 54 26C66 40 76 52 82 60C94 34 106 18 116 10C130 40 146 90 156 116Z" fill="url(#mtL)" />
        <path d="M116 10C130 40 146 90 156 116H122C124 80 122 40 116 10Z" fill="#587f52" opacity=".85" />
        <path d="M54 26C66 40 76 52 82 60L66 116H46C56 80 56 50 54 26Z" fill="#587f52" opacity=".5" />
      </>
    ) : (
      <>
        <path d="M6 116C40 100 56 50 84 8C112 50 130 100 156 116Z" fill="url(#mtL)" />
        <path d="M84 8C112 50 130 100 156 116H110C108 70 98 36 84 8Z" fill="#587f52" opacity=".85" />
      </>
    )}
    <path d="M30 78C60 70 100 72 130 80" stroke="#fff" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" fill="none" />
    <Tree x={14} y={104} />
    <Tree x={146} y={106} r={6} />
    <Tree x={136} y={110} r={5} />
  </svg>
);

const Fuji: React.FC = () => (
  <svg viewBox="0 0 80 50" className="w-20 h-12">
    <path d="M2 48L32 8H48L78 48Z" fill="#b8c1d6" />
    <path d="M32 8H48L56 20L48 17L40 24L32 17L24 20Z" fill="#fff" />
  </svg>
);

const Torii: React.FC = () => (
  <svg viewBox="0 0 40 46" className="w-9 h-10">
    <rect x="2" y="4" width="36" height="5" rx="1.5" fill="#cc3333" />
    <rect x="6" y="13" width="28" height="4" fill="#cc3333" />
    <rect x="9" y="9" width="4" height="36" fill="#cc3333" />
    <rect x="27" y="9" width="4" height="36" fill="#cc3333" />
  </svg>
);

interface Props {
  chapter: Chapter;
  knowledge: KnowledgeCard[];
  collected: string[];
  cleared: string[];
  onOpenPeak: (peakId: string) => void;
}

export const ClimbMap: React.FC<Props> = ({ chapter, knowledge, collected, cleared, onOpenPeak }) => {
  const stages = chapter.stages;
  const legs = Math.ceil(stages.length / PER_LEG);
  const firstOpen = stages.findIndex((s) => !cleared.includes(s.id));
  const currentGlobal = firstOpen === -1 ? stages.length - 1 : firstOpen;
  const [leg, setLeg] = useState(Math.floor(currentGlobal / PER_LEG));

  const legStages = stages.slice(leg * PER_LEG, leg * PER_LEG + PER_LEG);
  const clearedInLeg = legStages.filter((s) => cleared.includes(s.id)).length;
  const topHeight = stages[stages.length - 1]?.heightM ?? 0;

  return (
    <div className="rounded-3xl bg-white dark:bg-[#161D27] border border-stone-200 dark:border-stone-800 p-4 sm:p-6 shadow-sm">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <div>
          <span className="font-black text-stone-900 dark:text-white">Chặng {leg + 1}/{legs}</span>
          <span className="text-stone-500 dark:text-stone-400"> · {clearedInLeg}/{legStages.length} ngọn</span>
        </div>
        <div className="text-stone-500 dark:text-stone-400 text-xs sm:text-sm">Đích: Phú Sĩ 3.776 m</div>
      </div>
      <div className="mt-2 h-2 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden">
        <div className="h-full bg-emerald-500 transition-all" style={{ width: `${(clearedInLeg / Math.max(1, legStages.length)) * 100}%` }} />
      </div>

      <div className="relative mt-2 mx-auto w-full max-w-3xl" style={{ height: 660 }}>
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
          {legStages.map((_, i) => {
            const [x1, y1] = POS[i];
            const next = i + 1 < legStages.length ? POS[i + 1] : leg + 1 < legs ? [50, 0] : null;
            if (!next) return null;
            const [x2, y2] = next;
            return (
              <path key={i} d={`M${x1} ${y1 - 3} Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 4} ${x2} ${y2 + 2}`}
                fill="none" stroke="#a3aabd" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="1 7"
                vectorEffect="non-scaling-stroke" />
            );
          })}
        </svg>

        <div className="absolute right-[6%] top-[8%] opacity-80"><Fuji /></div>
        <div className="absolute" style={{ left: '40%', top: '86%' }}><Torii /></div>

        {legStages.map((st, i) => {
          const g = leg * PER_LEG + i;
          const isCleared = cleared.includes(st.id);
          const unlocked = g === 0 || cleared.includes(stages[g - 1].id);
          const isCurrent = g === currentGlobal && !isCleared;
          const cards = knowledge.filter((k) => k.stageId === st.id);
          const seen = cards.filter((k) => collected.includes(k.id)).length;
          const [x, y] = POS[i];
          return (
            <button key={st.id} disabled={!unlocked} onClick={() => onOpenPeak(st.id)}
              className={`absolute w-0 h-0 group ${unlocked ? 'cursor-pointer' : 'cursor-not-allowed'}`}
              style={{ left: `${x}%`, top: `${y}%` }}>
              <div className={`absolute left-1/2 -translate-x-1/2 bottom-[-6px] transition ${unlocked ? 'group-hover:-translate-y-1' : 'opacity-45 grayscale'}`}>
                <Mountain twin={(g + chapter.number) % 2 === 0} />
              </div>
              {isCurrent && (
                <div className="absolute left-1/2 -translate-x-1/2 bottom-[22px] ml-[-26px] animate-float">
                  <TravelerSpriteSvg className="w-10 h-10" />
                </div>
              )}
              <div className={`absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center font-black text-sm border-2 shadow ${
                isCleared ? 'bg-emerald-500 border-white text-white'
                  : isCurrent ? 'bg-amber-400 border-white text-stone-900 ring-4 ring-amber-300/50'
                  : unlocked ? 'bg-white border-stone-200 text-stone-700'
                  : 'bg-stone-100 border-stone-200 text-stone-400'}`}>
                {isCleared ? '✓' : st.stageNumber}
              </div>
              <div className="absolute left-1/2 top-[24px] -translate-x-1/2 text-center whitespace-nowrap leading-tight">
                <div className="text-[13px] sm:text-sm font-extrabold text-stone-900 dark:text-white">{st.mountain} {st.mountainJp}</div>
                <div className="text-[11px] sm:text-xs text-stone-500 dark:text-stone-400">
                  {st.heightM?.toLocaleString('vi-VN')} m · {seen}/{cards.length} bài · {st.questionCount} câu
                </div>
              </div>
            </button>
          );
        })}

        {leg + 1 < legs && (
          <button onClick={() => setLeg(leg + 1)} className="absolute right-0 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 text-xs text-stone-500 dark:text-stone-400 cursor-pointer">
            <span className="w-11 h-11 rounded-full border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 flex items-center justify-center shadow"><ChevronRight className="w-5 h-5" /></span>
            Chặng {leg + 2}
          </button>
        )}
        {leg > 0 && (
          <button onClick={() => setLeg(leg - 1)} className="absolute left-0 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 text-xs text-stone-500 dark:text-stone-400 cursor-pointer">
            <span className="w-11 h-11 rounded-full border border-stone-300 dark:border-stone-600 bg-white dark:bg-stone-800 flex items-center justify-center shadow"><ChevronLeft className="w-5 h-5" /></span>
            Chặng {leg}
          </button>
        )}
      </div>
      <div className="text-center text-xs text-stone-400">
        Ngọn cao nhất của chủ đề này: {topHeight.toLocaleString('vi-VN')} m · Bấm vào ngọn để đọc sách và gặp người gác ngọn
      </div>
    </div>
  );
};
