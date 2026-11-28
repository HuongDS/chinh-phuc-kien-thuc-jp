import glob, io, json, re, unicodedata, collections
import openpyxl

db = json.load(io.open('src/data/database.json', encoding='utf-8'))
K, Q = db['knowledge'], db['questions']
issues = []

def n(s):
    return unicodedata.normalize('NFC', str(s or '')).strip()

# 1. count rows in Excel
src = collections.Counter()
rows = {'k': [], 'tf': [], 'mc': [], 'sa': []}
for f in sorted(glob.glob('*.xlsx')):
    wb = openpyxl.load_workbook(f, data_only=True)
    for name in wb.sheetnames:
        nm = unicodedata.normalize('NFC', name).lower().replace('\u2013', '-')
        key = {'kiến thức': 'k', 'đúng - sai': 'tf', '4 đáp án': 'mc', 'trả lời ngắn': 'sa'}.get(nm)
        if not key:
            continue
        sh = wb[name]
        for r in range(2, sh.max_row + 1):
            vals = [sh.cell(r, c).value for c in range(1, 11)]
            if any(v is not None for v in vals):
                rows[key].append((f, r, vals))
print('Excel non-empty rows: knowledge', len(rows['k']), 'tf', len(rows['tf']), 'mc', len(rows['mc']), 'sa', len(rows['sa']),
      'total Q', len(rows['tf']) + len(rows['mc']) + len(rows['sa']))
print('DB: knowledge', len(K), 'questions', len(Q), collections.Counter(q['type'] for q in Q))

# rows skipped due to missing required fields
def skipped(key, need):
    out = []
    for f, r, v in rows[key]:
        if any(not n(v[i]) for i in need):
            out.append((f[:25], r, [n(x)[:30] for x in v[:6]]))
    return out
print('skipped K (no fact):', skipped('k', [2]))
print('skipped TF (no prompt/answer):', skipped('tf', [2, 3]))
print('skipped MC (no prompt/answer):', skipped('mc', [2, 7]))
print('skipped SA (no prompt/answer):', skipped('sa', [2, 3]))

# 2. DB integrity
ids = set()
for q in Q:
    if q['id'] in ids: issues.append(('dup id', q['id']))
    ids.add(q['id'])
    if not q.get('stageId') or not q.get('chapterId'): issues.append(('no stage', q['id']))
    if q['type'] == 'multiple-choice':
        if q['answer'] not in 'ABCD' or len(q['answer']) != 1: issues.append(('bad MC answer', q['id'], q['answer']))
        if any(not o for o in q['options']): issues.append(('empty option', q['id'], q['prompt'][:40]))
        if len(set(q['options'])) < 4: issues.append(('duplicate options', q['id'], q['prompt'][:40]))
    if q['type'] == 'true-false' and q['answer'] not in ('Đúng', 'Sai'): issues.append(('bad TF', q['id']))
    if not q['explanation']: issues.append(('no explanation', q['id']))
for k in K:
    if not k.get('stageId'): issues.append(('K no stage', k['id']))
    if k['keyword'] and k['keyword'].split('(')[0].strip() not in k['fact']:
        pass

# 3. duplicates of same prompt
c = collections.Counter((q['type'], n(q['prompt'])) for q in Q)
dups = [(t, p[:60], v) for (t, p), v in c.items() if v > 1]
print('duplicate prompts:', len(dups), dups[:5])
ck = collections.Counter(n(k['fact']) for k in K)
print('duplicate knowledge facts:', sum(1 for v in ck.values() if v > 1))

# 4. suspicious wording from the pop-culture file
sus = [q for q in Q if 'đã thay tên/đáp án' in q['explanation'] or 'đáp án nên không đúng' in q['explanation']]
print('questions whose explanation says "đã thay tên/đáp án nên không đúng":', len(sus))
for q in sus[:4]:
    print('  -', q['prompt'][:70], '|', q['answer'], '|', q['explanation'][:80])
tmpl = [q for q in Q if q['type'] == 'short-answer' and 'hãy nêu đáp án cho câu sau' in q['prompt']]
print('short-answer prompts with auto template "hãy nêu đáp án cho câu sau":', len(tmpl))
print('sample:', tmpl[0]['prompt'][:110] if tmpl else '-')

# 5. contradictions between TF pairs about same subject / MC vs SA answers differ
print('other issues:', len(issues)); print(issues[:15])

# 6. answers that would be impossible to match in short answer (contain only Japanese/long)
sa = [q for q in Q if q['type'] == 'short-answer']
long = [q for q in sa if len(q['answer']) > 40]
print('short answers longer than 40 chars (hard to type exactly):', len(long))
print('short answers with no accepted alternatives:', sum(1 for q in sa if not q['acceptedAnswers']), '/', len(sa))
sources = [k for k in K + Q if 'Nguồn' in k.get('note', '')]
print('items with source note (pop culture file):', len(sources))
