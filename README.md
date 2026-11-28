# Chinh Phục Kiến Thức Nhật Bản

Web-app ôn thi tìm hiểu văn hóa Nhật Bản cho sinh viên FPT: chọn 1 trong 13 chủ đề, leo từng ngọn núi (đọc sách, gặp người gác ngọn), có flashcard, thi thử bấm giờ và sổ tay câu sai.

## Chạy local

```bash
npm install
npm run dev      # phát triển
npm run build    # build production vào dist/
```

## Cập nhật dữ liệu

Đặt các file `.xlsx` nguồn vào thư mục gốc rồi chạy `python scripts/build_data.py` (cần `openpyxl`) để tạo lại `src/data/database.json`. Các file Excel không được đưa lên repo.

## Deploy

Mỗi lần push lên nhánh `main`, GitHub Actions (`.github/workflows/deploy.yml`) tự build và đăng lên GitHub Pages.
Lần đầu: vào **Settings → Pages → Source: GitHub Actions**.
