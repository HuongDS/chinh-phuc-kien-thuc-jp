import io

css = r'''
@keyframes gateWalkIn { 0% { opacity:0; transform: translateY(-14px) scale(.3);} 100% { opacity:1; transform: translateY(0) scale(1);} }
@keyframes bob { 0%,100% { transform: translateY(0);} 50% { transform: translateY(-9px);} }
@keyframes fadeUp { 0% { opacity:0; transform: translateY(14px);} 100% { opacity:1; transform: translateY(0);} }
@keyframes bookOpen { 0% { opacity:0; transform: rotateX(16deg) scale(.75);} 100% { opacity:1; transform: rotateX(16deg) scale(1);} }
'''
cp = 'src/index.css'
c = io.open(cp, encoding='utf-8').read()
if 'gateWalkIn' not in c:
    io.open(cp, 'a', encoding='utf-8').write(css)

p = 'src/components/StoryJourneyView.tsx'
s = io.open(p, encoding='utf-8').read()
m = s.index('  // VIEW 2:')
cut = s.rindex('  // ====', 0, m)
new = '''  // VIEW 2: FIRST-PERSON STAGE (book -> gatekeeper -> stand up)
  if (!activeStage) return null;
  const stageIdx = activeChapter.stages.findIndex((s) => s.id === activeStage.id);
  const hasNextStage = stageIdx + 1 < activeChapter.stages.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => onSelectChapter(null)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-sm font-semibold cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" /> Bản đồ
        </button>
        {activeChapter.stages.map((st, i) => {
          const unlocked = isStageUnlocked(st, i);
          const cleared = progress.clearedStages.includes(st.id);
          return (
            <button
              key={st.id}
              disabled={!unlocked}
              onClick={() => setActiveStageId(st.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                st.id === activeStage.id
                  ? 'bg-[#D9381E] text-white border-[#D9381E]'
                  : unlocked
                  ? 'bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700'
                  : 'opacity-45 cursor-not-allowed border-stone-200 dark:border-stone-700'
              }`}
            >
              {cleared ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> : !unlocked ? <Lock className="w-3.5 h-3.5" /> : null}
              Chặng {st.stageNumber}
            </button>
          );
        })}
      </div>
      <FirstPersonStage
        key={activeStage.id}
        chapter={activeChapter}
        stage={activeStage}
        stageIndex={stageIdx}
        hasNext={hasNextStage}
        knowledge={stageKnowledge}
        questions={stageQuestions}
        alreadyCleared={progress.clearedStages.includes(activeStage.id)}
        onSeenCard={(id) => onToggleScroll(id, true)}
        onRecordQuestion={onRecordQuestion}
        onRemoveWrong={onRemoveWrongQuestion}
        onCleared={onMarkStageCleared}
        onNextStage={() => setActiveStageId(activeChapter.stages[stageIdx + 1].id)}
        onExit={() => onSelectChapter(null)}
      />
    </div>
  );
};
'''
s = s[:cut] + new
if 'FirstPersonStage }' not in s:
    s = s.replace("} from './JapaneseArt2D';", "} from './JapaneseArt2D';\nimport { FirstPersonStage } from './FirstPersonStage';", 1)
io.open(p, 'w', encoding='utf-8').write(s)
print('patched')
