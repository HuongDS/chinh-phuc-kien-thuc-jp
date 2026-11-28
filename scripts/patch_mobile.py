import io

def sub(path, pairs):
    p = 'src/' + path
    s = io.open(p, encoding='utf-8').read()
    for a, b in pairs:
        if a not in s:
            print('MISSING in', path, ':', a[:70])
        s = s.replace(a, b)
    io.open(p, 'w', encoding='utf-8').write(s)

# ---------------------------------------------------------------- sfx: distinct card flip
sub('utils/sfx.ts', [(
"  paper() {",
"""  // flashcard flip: crisp plastic "tak-ting", clearly different from the soft paper rustle
  cardFlip() {
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    burst(c, t, 0.05, 'highpass', 5000, 3500, 0.22, 0.8);
    tone(c, t, 420, 900, 0.07, 'square', 0.07);
    tone(c, t + 0.075, 1320, 1320, 0.16, 'triangle', 0.12);
    tone(c, t + 0.075, 1980, 1980, 0.1, 'sine', 0.05);
  },
  paper() {""")])

sub('components/FlashcardView.tsx', [
    ("onClick={() => { sfx.flip(); setIsFlipped((f) => !f); }}", "onClick={() => { sfx.cardFlip(); setIsFlipped((f) => !f); }}"),
    ("e.preventDefault();\n        setIsFlipped((f) => !f);", "e.preventDefault();\n        sfx.cardFlip();\n        setIsFlipped((f) => !f);"),
])

# ---------------------------------------------------------------- header responsive
sub('App.tsx', [
    ('px-4 sm:px-6 h-16 flex items-center justify-between gap-4', 'px-2 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-1 sm:gap-4'),
    ('className="flex items-center gap-3 cursor-pointer group"', 'className="flex items-center gap-1.5 sm:gap-3 cursor-pointer group"'),
    ('w-10 h-10 shrink-0 group-hover:scale-105', 'w-8 h-8 sm:w-10 sm:h-10 shrink-0 group-hover:scale-105'),
    ('font-black text-base sm:text-lg tracking-tight', 'hidden sm:inline font-black text-base sm:text-lg tracking-tight'),
    ('px-3.5 py-2 rounded-xl', 'px-2.5 sm:px-3.5 py-2 rounded-xl'),
    ('<span>Chinh Phục</span>', '<span className="hidden md:inline">Chinh Phục</span>'),
    ('<div className="flex items-center gap-2">\n            <button\n              onClick={() => { const m', '<div className="flex items-center gap-1 sm:gap-2">\n            <button\n              onClick={() => { const m'),
    ('className="p-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-400 hover:text-red-500', 'className="hidden sm:inline-flex p-2 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-400 hover:text-red-500'),
])

# ---------------------------------------------------------------- mobile: single sheet pulled out of a stack
HELPERS = '''const Sheet: React.FC<{ card: KnowledgeCard; n: number; total: number }> = ({ card, n, total }) => (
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

export const FirstPersonStage'''

MOBILE_BLOCK = '''      {/* MOBILE: one sheet at a time, the character's arm pulls it off the stack */}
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

      {/* skip link for revisits */}'''

START_PULL = '''  const [pull, setPull] = useState<{ dir: 'next' | 'prev'; stage: number } | null>(null);
  const mobile = useIsMobile();

'''

PULL_FN = '''  const startPull = (dir: 'next' | 'prev') => {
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

  const flipTo = (dir'''

sub('components/FirstPersonStage.tsx', [
    ("export const FirstPersonStage", HELPERS),
    ("  const [flip, setFlip] = useState<{ dir: 'next' | 'prev'; active: boolean } | null>(null);\n",
     "  const [flip, setFlip] = useState<{ dir: 'next' | 'prev'; active: boolean } | null>(null);\n" + START_PULL),
    ("  const flipTo = (dir", PULL_FN),
    ("if (flip || phase !== 'reading') return;", "if (flip || pull || phase !== 'reading') return;"),
    ("    sfx.flip();\n    setFlip({ dir, active: false });", "    if (mobile) { startPull(dir); return; }\n    sfx.flip();\n    setFlip({ dir, active: false });"),
    ("style={{ height: 'min(82vh, 760px)', minHeight: 560 }}", "style={{ height: mobile ? 'min(88dvh, 780px)' : 'min(82vh, 760px)', minHeight: mobile ? 520 : 560 }}"),
    ("{reading && card && (\n          <div\n            className=\"relative w-[min(94%,880px)]\"", "{reading && card && !mobile && (\n          <div\n            className=\"relative w-[min(94%,880px)]\""),
    ("      {/* skip link for revisits */}", MOBILE_BLOCK),
    ("{(phase === 'cover' || reading) && (", "{(phase === 'cover' || (reading && !mobile)) && ("),
    ('className="absolute bottom-3 right-3 z-40 inline-flex', 'className="absolute bottom-3 right-3 max-sm:right-auto max-sm:left-1/2 max-sm:-translate-x-1/2 z-40 inline-flex'),
    ("{!standing && phase !== 'quiz' && <Hands />}", "{!standing && !mobile && phase !== 'quiz' && <Hands />}"),
])
print('done')
