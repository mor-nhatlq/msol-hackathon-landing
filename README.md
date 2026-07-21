# MSOL Agentic Innovation Hackathon — Landing page

Trang landing page quảng bá cuộc thi **MSOL Agentic Innovation Hackathon** (23/7 – 14/8).
Trang tĩnh thuần (HTML/CSS/JS), không cần build, mở trực tiếp hoặc host trên GitHub Pages.

🔗 **Live:** https://mor-nhatlq.github.io/msol-hackathon-landing/

## Cấu trúc

```
index.html          # Toàn bộ nội dung trang
styles.css          # Style + bộ nhận diện (màu/typography lấy từ asset gốc)
script.js           # Countdown, nav, reveal, form đăng ký
assets/             # GIF/ảnh bộ nhận diện
google-form/
  create-registration-form.gs   # Apps Script tạo Google Form đăng ký (chạy 1 lần)
```

## Đăng ký

Form trên trang gửi thẳng vào **Google Form** (BTC quản lý trả lời trong Google Forms/Sheet).
Cấu hình ở `FORM_CONFIG` đầu `script.js`, ưu tiên theo thứ tự:

1. `googleForm` — POST vào endpoint `formResponse` (đang dùng).
2. `endpoint` — POST JSON tới Apps Script Web App / Formspree.
3. `btcEmail` — mở email soạn sẵn.
4. Rỗng — tạo bản tóm tắt để copy gửi Msol Home.

Tạo lại Google Form: mở [script.google.com](https://script.google.com), dán
`google-form/create-registration-form.gs`, chạy `createRegistrationForm`, copy block
CONFIG trong log dán vào `script.js`. Hướng dẫn chi tiết ở đầu file `.gs`.

## Phát triển

Không có bước build. Sửa file rồi mở `index.html` bằng trình duyệt, hoặc:

```bash
python3 -m http.server 8000   # rồi mở http://localhost:8000
```

## Nội dung nguồn

Nội dung thể lệ, timeline, giải thưởng lấy từ bộ tài liệu chính thức của BTC cuộc thi.
