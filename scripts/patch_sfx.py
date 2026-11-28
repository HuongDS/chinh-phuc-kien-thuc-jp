import io

def sub(path, pairs):
    p = 'src/' + path
    s = io.open(p, encoding='utf-8').read()
    for a, b in pairs:
        if a not in s:
            print('MISSING in', path, ':', a[:60])
        s = s.replace(a, b, 1)
    io.open(p, 'w', encoding='utf-8').write(s)

sub('components/FirstPersonStage.tsx', [
    ("import { Chapter, KnowledgeCard, Question, StoryStage } from '../types/quiz';",
     "import { Chapter, KnowledgeCard, Question, StoryStage } from '../types/quiz';\nimport { sfx } from '../utils/sfx';"),
    ("const openBook = () => {\n    setPhase('opening');", "const openBook = () => {\n    sfx.bookOpen();\n    setPhase('opening');"),
    ("setFlip({ dir, active: false });", "sfx.flip();\n    setFlip({ dir, active: false });"),
    ("setPhase('closed');\n    later(() => setPhase('shelved'), 800);\n    later(() => setPhase('enter'), 2000);",
     "sfx.bookClose();\n    setPhase('closed');\n    later(() => { sfx.slide(); setPhase('shelved'); }, 800);\n    later(() => { sfx.footsteps(); setPhase('enter'); }, 2000);"),
    ("later(() => setPhase('enter'), 400);", "later(() => { sfx.footsteps(); setPhase('enter'); }, 400);"),
    ("setPhase('quiz');", "sfx.paper();\n    setPhase('quiz');"),
    ("setFb({ ok, answer: a });", "if (ok) sfx.correct(); else sfx.wrong();\n    setFb({ ok, answer: a });"),
    ("onCleared(stage.id);", "onCleared(stage.id);\n      sfx.clear();"),
    ("setPhase('standing');", "sfx.chair();\n      setPhase('standing');"),
])
sub('components/FlashcardView.tsx', [
    ("import { Chapter, KnowledgeCard, UserProgress } from '../types/quiz';",
     "import { Chapter, KnowledgeCard, UserProgress } from '../types/quiz';\nimport { sfx } from '../utils/sfx';"),
    ("onClick={() => setIsFlipped((f) => !f)}", "onClick={() => { sfx.flip(); setIsFlipped((f) => !f); }}"),
])
sub('components/ExamView.tsx', [
    ("import { checkUserAnswer } from '../utils/answerMatcher';",
     "import { checkUserAnswer } from '../utils/answerMatcher';\nimport { sfx } from '../utils/sfx';"),
    ("    onAddExamHistory({\n      mode:", "    sfx.paper();\n    onAddExamHistory({\n      mode:"),
])
sub('App.tsx', [
    ("import { ToriiGateSvg } from './components/JapaneseArt2D';",
     "import { ToriiGateSvg } from './components/JapaneseArt2D';\nimport { sfx } from './utils/sfx';"),
    ("  RotateCcw,\n} from 'lucide-react';", "  RotateCcw,\n  Volume2,\n  VolumeX,\n} from 'lucide-react';"),
    ("  const [darkMode, setDarkMode]", "  const [muted, setMuted] = useState<boolean>(() => sfx.isMuted());\n  const [darkMode, setDarkMode]"),
    ("  useEffect(() => {\n    const root = document.documentElement;",
     "  useEffect(() => {\n    const onClick = (e: MouseEvent) => {\n      if ((e.target as HTMLElement)?.closest('button')) sfx.click();\n    };\n    document.addEventListener('click', onClick);\n    return () => document.removeEventListener('click', onClick);\n  }, []);\n\n  useEffect(() => {\n    const root = document.documentElement;"),
    ("          <div className=\"flex items-center gap-2\">\n            <button\n              onClick={() => setDarkMode",
     "          <div className=\"flex items-center gap-2\">\n            <button\n              onClick={() => { const m = !muted; sfx.setMuted(m); setMuted(m); if (!m) sfx.correct(); }}\n              className=\"p-2 rounded-xl border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition cursor-pointer\"\n              title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}\n            >\n              {muted ? <VolumeX className=\"w-4 h-4 text-stone-400\" /> : <Volume2 className=\"w-4 h-4 text-[#D9381E]\" />}\n            </button>\n            <button\n              onClick={() => setDarkMode"),
])
print('done')
