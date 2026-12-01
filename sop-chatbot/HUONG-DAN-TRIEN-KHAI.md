# SOP Chatbot – Hướng dẫn đưa lên Vercel

Thư mục này chạy được ngay trên Vercel, không cần build. Anh cần làm 4 việc: tạo Firebase, điền `config.js`, chép PDF gốc, khai báo khóa Claude API trên Vercel.

## Thư mục gồm những gì

| File | Dùng để |
| --- | --- |
| `index.html` | Toàn bộ giao diện chatbot (cùng mã với bản Artifact) |
| `config.js` | Cấu hình Firebase. Có file này thì trang chạy chế độ Vercel |
| `corpus.json` | Kho 8 SOP gốc đã tách đoạn |
| `sop/` | Chép 8 file PDF gốc vào đây để link "Mở SOP trang x" hoạt động |
| `api/ask.js` | Hàm gọi Claude API. Khóa API nằm trên server, không xuống trình duyệt |
| `manifest.json`, `sw.js`, `icon-*.png` | Cho phép cài như app trên điện thoại và máy tính |
| `vercel.json` | Cho hàm AI chạy tối đa 60 giây |
| `firebase-rules.json` | Quy tắc bảo mật dán vào Firebase |

## Bước 1 – Firebase (project mới)

1. Vào console.firebase.google.com, tạo project mới, ví dụ `sop-chatbot`.
2. **Build > Realtime Database > Create database**, chọn vùng Singapore (asia-southeast1), chế độ locked.
3. Tab **Rules**: dán nội dung `firebase-rules.json`, bấm Publish.
4. **Build > Authentication > Get started > Sign-in method**: bật **Anonymous**.
5. **Project settings > Your apps**: thêm Web app, chép khối `firebaseConfig` vào `config.js`. Nhớ chép đúng `databaseURL`.

## Bước 2 – PDF gốc

Chép 8 file PDF vào thư mục `sop/`, giữ đúng tên:

`P.CO-QD06.pdf`, `P.CO-QD17.pdf`, `P.CO-QD21.pdf`, `P.FB-QT04.1.pdf`, `P.FB-QT04.2.pdf`, `P.FB-QT04.3.pdf`, `P.QA-QT09.pdf`, `P.SALE-QT04.pdf`

Thiếu file thì chatbot vẫn trả lời bình thường, chỉ có link mở PDF là không hoạt động.

## Bước 3 – Khóa Claude API

1. Vào console.anthropic.com > API Keys, tạo key mới và nạp credit.
2. Không gửi key qua chat, email hay ghi vào file.

## Bước 4 – Deploy lên Vercel

1. Đưa thư mục `sop-chatbot` lên một repo GitHub (hoặc kéo thả thư mục khi tạo project trên vercel.com).
2. Vercel > Add New Project > chọn repo. Framework Preset: **Other**. Không cần Build Command.
3. **Settings > Environment Variables**, thêm:
   - `ANTHROPIC_API_KEY` = key vừa tạo
   - `ANTHROPIC_MODEL` = `claude-sonnet-5-5` (không bắt buộc, để trống thì dùng mặc định này)
4. Bấm Deploy. Sau khi đổi biến môi trường thì phải Redeploy.

## Cài như app

- **Android / Chrome:** mở link, menu ⋮ > *Cài đặt ứng dụng* (Install app).
- **iPhone / Safari:** nút Chia sẻ > *Thêm vào MH chính*.
- **Máy tính / Chrome, Edge:** biểu tượng cài đặt ở cuối thanh địa chỉ.

## Kiểm tra sau khi deploy

1. Đăng nhập `duynh`: thấy đủ 4 tab Hỏi đáp, Kho SOP, Thống kê, Quản trị.
2. Đăng nhập 1 tài khoản rạp: chỉ thấy Hỏi đáp và Kho SOP.
3. Hỏi 1 câu, tải lại trang: hội thoại vẫn còn ở cột trái.
4. Gửi 1 ảnh kèm câu hỏi: bot đọc được nội dung ảnh.
5. Update 1 SOP PDF, sau đó update lại đúng file đó: lần thứ hai phải báo trùng.

## Giới hạn cần biết

- **Đăng nhập** chỉ kiểm tra trên trình duyệt. Ai có link vẫn mở được trang đăng nhập, người rành kỹ thuật có thể vượt qua và gọi được hàm AI. Trước khi mở rộng ra ngoài 6 rạp, nên chuyển sang đăng nhập Microsoft Entra ID như thiết kế production và đổi bộ mật khẩu hiện tại.
- **Lịch sử hội thoại** lưu theo tài khoản và theo từng thiết bị/trình duyệt. Đổi máy thì không thấy hội thoại cũ.
- **SOP update trên bản Vercel** không lưu file PDF gốc, nên với các SOP này chưa có link mở đúng trang. Muốn có thì cần bật Firebase Storage (gói Blaze).
- **Chi phí** Claude API tính theo số câu hỏi, mỗi câu khoảng 13.000 ký tự ngữ cảnh. Anh nên đặt giới hạn chi tiêu hằng tháng trong console.anthropic.com.
- **Dữ liệu Artifact không chuyển sang Vercel:** hội thoại và SOP đã update trên bản Artifact nằm ở nơi lưu riêng của Claude. Bản Vercel bắt đầu với 8 SOP gốc.
