# -*- coding: utf-8 -*-
"""Build src/data/database.json: 13 topics, each a mountain-climbing route.
Each topic is split into peaks (ngon nui). One peak = one book (knowledge cards) + one gatekeeper exam."""
import glob, io, json, math, os, re, unicodedata
import openpyxl


def norm(s):
    s = unicodedata.normalize('NFC', str(s or '')).strip().lower()
    s = s.replace('\u2014', '\u2013').replace('-', '\u2013')
    return re.sub(r'\s*\u2013\s*', '\u2013', s)


# id, name, kanji, color, source topic names in the Excel files
TOPICS = [
    ('dia-ly', 'Địa lý', '地理', '#5BA3D9', ['Địa lý']),
    ('xa-hoi', 'Xã hội', '社会', '#E0A030', ['Xã hội']),
    ('anime', 'Anime – Manga', '漫画', '#D4609F', ['Anime – Manga']),
    ('am-nhac', 'Âm nhạc', '音楽', '#9B7FBF', ['Âm nhạc']),
    ('the-thao', 'Thể thao', '運動', '#4A9A5A', ['Thể thao']),
    ('phim-game', 'Phim – Game – Văn hóa đại chúng khác', '娯楽', '#A02878',
     ['Phim – Truyền hình', 'Game – Công nghệ', 'Văn hóa mạng']),
    ('truyen-thong', 'Văn hóa truyền thống', '伝統', '#CC3333', ['Văn hóa truyền thống']),
    ('tieng-nhat', 'Tiếng Nhật', '日本語', '#4455CC', ['Tiếng Nhật']),
    ('van-hoc', 'Văn học', '文学', '#A0663A', ['Văn học']),
    ('lich-su', 'Lịch sử', '歴史', '#8A7A68', ['Lịch sử']),
    ('kinh-te', 'Kinh tế – Doanh nghiệp', '経済', '#5AABAA', ['Kinh tế – Doanh nghiệp']),
    ('chinh-tri', 'Chính trị', '政治', '#7BC96F', ['Chính trị']),
    ('viet-nhat', 'Quan hệ Việt–Nhật', '越日', '#C8A838', ['Quan hệ Việt–Nhật']),
]
SRC2TOPIC = {norm(src): t[0] for t in TOPICS for src in t[4]}

# (romaji, kanji, height in m) real Japanese mountains, all below Mt. Fuji (3,776 m)
MOUNTAINS = [
    ('Takao', '高尾山', 599), ('Hiei', '比叡山', 848), ('Tsukuba', '筑波山', 877),
    ('Rokkō', '六甲山', 931), ('Ibuki', '伊吹山', 1377), ('Amagi', '天城山', 1405),
    ('Arashima', '荒島岳', 1523), ('Hakkōda', '八甲田山', 1584), ('Aso', '阿蘇山', 1592),
    ('Rausu', '羅臼岳', 1661), ('Rishiri', '利尻山', 1721), ('Daisen', '大山', 1729),
    ('Kujū', '九重山', 1791), ('Zaō', '蔵王山', 1841), ('Yakushima', '宮之浦岳', 1936),
    ('Tsurugi', '剣山', 1955), ('Tanigawa', '谷川岳', 1977), ('Ishizuchi', '石鎚山', 1982),
    ('Gassan', '月山', 1984), ('Iwate', '岩手山', 2038), ('Aizu-Komagatake', '会津駒ヶ岳', 2133),
    ('Chōkai', '鳥海山', 2236), ('Asahidake', '旭岳', 2291), ('Asama', '浅間山', 2568),
    ('Nikkō-Shirane', '日光白根山', 2578), ('Kinpu', '金峰山', 2599), ('Hakusan', '白山', 2702),
    ('Akadake', '赤岳', 2899), ('Norikura', '乗鞍岳', 3026), ('Tateyama', '立山', 3015),
    ('Ontake', '御嶽山', 3067), ('Akaishi', '赤石岳', 3121), ('Yari', '槍ヶ岳', 3180),
    ('Okuhotaka', '奥穂高岳', 3190), ('Kita', '北岳', 3193),
]
MOUNTAINS.sort(key=lambda m: m[2])

AVATARS = ['samurai', 'shaman', 'scholar', 'priest', 'poet', 'professor', 'manager', 'official',
           'otaku', 'dj', 'gamer', 'athlete', 'teamaster', 'artisan', 'monk', 'captain']
ATMOS = ['dawn', 'sakura', 'castle', 'snow', 'fuji', 'moon', 'bamboo', 'festival']
DIFFS = {'dễ': 'Dễ', 'trung bình': 'Trung bình', 'khó': 'Khó'}
CARDS_PER_PEAK = 8
Q_PER_PEAK = 10


def s(v):
    return '' if v is None else str(v).strip()


def split_even(items, n):
    k, m = divmod(len(items), n)
    out, i = [], 0
    for c in range(n):
        size = k + (1 if c < m else 0)
        out.append(items[i:i + size])
        i += size
    return out


def pick_mountains(n):
    N = len(MOUNTAINS)
    if n == 1:
        return [MOUNTAINS[N // 2]]
    idxs = [round(i * (N - 1) / (n - 1)) for i in range(n)]
    seen = []
    for ix in idxs:
        while ix in seen:
            ix += 1
        seen.append(ix)
    return [MOUNTAINS[min(i, N - 1)] for i in seen]


def diff(v):
    return DIFFS.get(s(v).lower(), 'Trung bình')


def main():
    cards = {t[0]: [] for t in TOPICS}
    qs = {t[0]: [] for t in TOPICS}
    kc = qc = 0
    for f in sorted(glob.glob('*.xlsx')):
        pop = 'đại chúng' in unicodedata.normalize('NFC', f).lower()
        wb = openpyxl.load_workbook(f, data_only=True)
        sheets = {norm(n): wb[n] for n in wb.sheetnames}

        def tid(raw):
            t = norm(raw)
            if pop and t == norm('Địa lý'):
                t = norm('Anime – Manga')
            return SRC2TOPIC.get(t)

        sh = sheets.get(norm('Kiến thức'))
        if sh:
            for r in range(2, sh.max_row + 1):
                fact = s(sh.cell(r, 3).value)
                t = tid(sh.cell(r, 1).value)
                if not fact or not t:
                    continue
                kc += 1
                cards[t].append(dict(id=f'k-{kc}', chapterId=t, topic=s(sh.cell(r, 1).value),
                                     difficulty=diff(sh.cell(r, 2).value), fact=fact,
                                     keyword=s(sh.cell(r, 4).value), explanation=s(sh.cell(r, 5).value),
                                     note=s(sh.cell(r, 6).value)))
        for sheet_name, typ in (('Đúng – Sai', 'true-false'), ('4 đáp án', 'multiple-choice'),
                                ('Trả lời ngắn', 'short-answer')):
            sh = sheets.get(norm(sheet_name))
            if not sh:
                continue
            for r in range(2, sh.max_row + 1):
                prompt = s(sh.cell(r, 3).value)
                t = tid(sh.cell(r, 1).value)
                if not prompt or not t:
                    continue
                base = dict(chapterId=t, type=typ, topic=s(sh.cell(r, 1).value),
                            difficulty=diff(sh.cell(r, 2).value), prompt=prompt)
                if typ == 'true-false':
                    ans = s(sh.cell(r, 4).value)
                    if not ans:
                        continue
                    q = dict(base, options=['Đúng', 'Sai'], answer='Đúng' if ans.lower().startswith('đ') else 'Sai',
                             acceptedAnswers=[], explanation=s(sh.cell(r, 5).value), note=s(sh.cell(r, 6).value))
                elif typ == 'multiple-choice':
                    ans = s(sh.cell(r, 8).value).upper()
                    if not ans:
                        continue
                    q = dict(base, options=[s(sh.cell(r, c).value) for c in range(4, 8)], answer=ans[0],
                             acceptedAnswers=[], explanation=s(sh.cell(r, 9).value), note=s(sh.cell(r, 10).value))
                else:
                    ans = s(sh.cell(r, 4).value)
                    if not ans:
                        continue
                    alt = s(sh.cell(r, 5).value)
                    q = dict(base, options=[], answer=ans,
                             acceptedAnswers=[a.strip() for a in alt.split('/') if a.strip()] if alt else [],
                             explanation=s(sh.cell(r, 6).value), note=s(sh.cell(r, 7).value))
                qc += 1
                q['id'] = f'q-{qc}'
                qs[t].append(q)

    chapters, all_k, all_q = [], [], []
    for num, (tid_, name, kanji, color, _src) in enumerate(TOPICS, 1):
        ck, cq = cards[tid_], qs[tid_]
        n = max(1, min(max(math.ceil(len(ck) / CARDS_PER_PEAK), math.ceil(len(cq) / Q_PER_PEAK)), len(ck), len(cq)))
        k_chunks = split_even(ck, n)
        q_chunks = [[] for _ in range(n)]
        for typ in ('true-false', 'multiple-choice', 'short-answer'):
            typed = [q for q in cq if q['type'] == typ]
            for i, chunk in enumerate(split_even(typed, n)):
                q_chunks[i].extend(chunk)
        peaks = pick_mountains(n)
        stages = []
        for i in range(n):
            mt, kj, h = peaks[i]
            pid = f'{tid_}-{i + 1}'
            for it in k_chunks[i]:
                it['stageId'] = pid
            for it in q_chunks[i]:
                it['stageId'] = pid
            assert k_chunks[i] and q_chunks[i], (name, i)
            hs = f'{h:,}'.replace(',', '.')
            stages.append(dict(
                id=pid, stageNumber=i + 1, name=f'{mt} {kj}', era=f'{hs} m', location=f'Sườn núi {mt} · {name}',
                atmosphere=ATMOS[(num + i) % len(ATMOS)],
                storyIntro=f'Bạn dừng chân ở {mt} ({kj}), cao {hs} m. Cuốn sổ tay {len(k_chunks[i])} trang về “{name}” '
                           f'đang chờ bạn mở ra. Học xong, người gác ngọn sẽ ra đề kiểm tra.',
                gatekeeper=dict(
                    name=f'Thần núi {mt}', title=f'Người gác ngọn {mt} · {name}',
                    avatar=AVATARS[(num * 3 + i) % len(AVATARS)],
                    greeting=f'Ngươi đã lên tới {mt} ({hs} m). Muốn leo tiếp về phía Phú Sĩ, hãy trả lời hết các câu hỏi về “{name}” của ta!',
                    victoryQuote=f'Giỏi lắm! Con đường lên ngọn kế tiếp đã mở. Phú Sĩ vẫn đang chờ ngươi.'),
                knowledgeCount=len(k_chunks[i]), questionCount=len(q_chunks[i]),
                mountain=mt, mountainJp=kj, heightM=h))
        chapters.append(dict(
            id=tid_, number=num, title=name, subtitle=name, kanji=kanji, heroTitle='Người chinh phục',
            color=color, bgGradient='',
            introStory=f'Chọn chủ đề “{name}” rồi leo qua {n} ngọn núi. Mỗi ngọn là một cuốn sổ kiến thức và một người gác ngọn.',
            knowledgeCount=len(ck), questionCount=len(cq), stages=stages))
        all_k.extend(ck)
        all_q.extend(cq)

    os.makedirs('src/data', exist_ok=True)
    with io.open('src/data/database.json', 'w', encoding='utf-8') as fh:
        json.dump(dict(chapters=chapters, knowledge=all_k, questions=all_q), fh, ensure_ascii=False)
    print('topics', len(chapters), 'peaks', sum(len(c['stages']) for c in chapters),
          'cards', len(all_k), 'questions', len(all_q))
    for c in chapters:
        print(f"  {c['number']:>2}. {c['title']}: {len(c['stages'])} peaks, {c['knowledgeCount']}K/{c['questionCount']}Q")


if __name__ == '__main__':
    main()
