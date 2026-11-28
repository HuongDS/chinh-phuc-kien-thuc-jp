import io, re
p = 'src/components/FlashcardView.tsx'
s = io.open(p, encoding='utf-8').read()

# remove lucide import
s = re.sub(r"import \{[^}]*\} from 'lucide-react';\n", '', s, count=1)
# remove JSX icon elements like <Filter className="..." />
s = re.sub(r"\s*<(RotateCw|ChevronLeft|ChevronRight|CheckCircle2|Bookmark|Shuffle|Filter|Sparkles)\b[^>]*/>", '', s)
# remove emoji
s = s.replace('【 ❓❓❓ 】', '【 ??? 】').replace('✅ ', '').replace('⏳ ', '')
io.open(p, 'w', encoding='utf-8').write(s)
left = re.findall(r'<(?:RotateCw|ChevronLeft|ChevronRight|CheckCircle2|Bookmark|Shuffle|Filter|Sparkles)\b', s)
print('remaining icons:', left)
