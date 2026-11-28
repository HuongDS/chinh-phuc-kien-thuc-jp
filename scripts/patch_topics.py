import io, re

def sub(path, pairs):
    p = 'src/' + path
    s = io.open(p, encoding='utf-8').read()
    for a, b in pairs:
        s = s.replace(a, b)
    io.open(p, 'w', encoding='utf-8').write(s)

sub('types/quiz.ts', [
    ("export interface StoryStage {\n  id: string;", "export interface StoryStage {\n  id: string;\n  mountain?: string;\n  mountainJp?: string;\n  heightM?: number;"),
    ("export interface Chapter {\n  id: string;", "export interface Chapter {\n  id: string;\n  number: number;"),
])
sub('components/FirstPersonStage.tsx', [
    ('Chặng {stage.stageNumber}/{chapter.stages.length}', 'Ngọn {stage.stageNumber}/{chapter.stages.length}'),
    ('Chặng {stage.stageNumber}</div>', 'Ngọn {stage.stageNumber}</div>'),
    ('Vượt qua chặng {stage.stageNumber}!', 'Đã chinh phục ngọn {stage.stageNumber}!'),
    ('Đi tới chặng {stage.stageNumber + 1} →', 'Leo tiếp ngọn {stage.stageNumber + 1} →'),
    ('Hoàn tất chương · Về bản đồ', 'Về bản đồ leo núi'),
    ("onClick={onExit} className=\"px-3.5 py-2 rounded-xl bg-black/55", "onClick={onExit} className=\"px-3.5 py-2 rounded-xl bg-black/55"),
    ('Rời khỏi truyện', 'Về bản đồ'),
    ('Bạn đẩy ghế, đứng dậy và bước ra khỏi phòng…', 'Bạn đứng dậy, buộc lại dây giày và leo tiếp…'),
])
sub('App.tsx', [
    ('Hành Trình Nhập Vai 2D Vượt 28 Cổng Tri Thức Phù Tang', 'Chinh phục Phú Sĩ qua 13 chủ đề'),
    ('Hành Trình 2D', 'Chinh Phục'),
    ('Chinh Phục Kiến\n        Thức & 967', 'Chinh Phục Kiến\n        Thức & 967'),
])
for f in ['components/FlashcardView.tsx', 'components/ExamView.tsx', 'components/ExplorerView.tsx']:
    sub(f, [('Tất cả 8 Chương', 'Tất cả 13 chủ đề'), ('toàn bộ 8 Chương', 'toàn bộ 13 chủ đề')])
print('ok')
