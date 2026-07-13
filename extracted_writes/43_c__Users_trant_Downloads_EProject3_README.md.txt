=== Write tool call #43 ===
Line: 85
Path: c:\Users\trant\Downloads\EProject3\README.md
Content length: 5056
=== CONTENT START ===
# 🌱 Green Survey - Hệ thống Khảo sát Môi trường

Dự án full-stack hoàn chỉnh về website khảo sát môi trường với 3 vai trò người dùng (Admin / Giảng viên / Sinh viên).

## 📋 Mô tả dự án

Hệ thống cho phép:
- **Sinh viên / Giảng viên**: Đăng ký tài khoản (chờ Admin duyệt), tham gia khảo sát, ghi nhận các buổi seminar đã tổ chức (Effective Participation).
- **Admin**: Quản lý người dùng (duyệt/xóa), tạo và xóa khảo sát, công bố cuộc thi và người thắng giải, quản lý FAQ.
- Tất cả người dùng: Xem trang chủ, FAQ, chỉnh sửa hồ sơ.

## 🏗️ Kiến trúc hệ thống

```
EProject3/
├── backend/          # Node.js + Express + SQLite (sql.js)
│   ├── src/
│   │   ├── server.js              # Entry point
│   │   ├── db.js                  # Database setup & helpers
│   │   ├── routes/index.js        # All API routes
│   │   ├── middleware/auth.js     # JWT auth & role guard
│   │   └── controllers/          # Business logic
│   └── data/survey.db            # SQLite database file
└── frontend/         # React + Vite + TailwindCSS
    ├── src/
    │   ├── App.jsx               # Main app + routes
    │   ├── main.jsx              # Entry point
    │   ├── context/AuthContext.jsx
    │   ├── services/api.js       # API client
    │   ├── components/           # Navbar, Footer, UI, admin/*
    │   └── pages/                # HomePage, LoginPage, ...
    └── vite.config.js            # Vite + proxy to backend
```

## 🚀 Cài đặt & Chạy

### Yêu cầu
- Node.js 18+
- npm

### Backend (port 5000)

```bash
cd backend
npm install
npm start
```

Lần đầu chạy sẽ tự tạo database SQLite tại `backend/data/survey.db` và seed dữ liệu mẫu.

### Frontend (port 5173)

```bash
cd frontend
npm install
npm run dev
```

Mở trình duyệt: **http://localhost:5173**

## 👤 Tài khoản mặc định (seed sẵn)

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | admin@survey.edu.vn | admin123 |
| Giảng viên | lecturer@survey.edu.vn | lecturer123 |
| Sinh viên | student@survey.edu.vn | student123 |

Có nút điền nhanh tài khoản demo ngay tại trang đăng nhập.

## 🎯 Chức năng chính

### Phân quyền 3 vai trò
- **Admin**: Toàn quyền quản lý
- **Lecturer/Student**: Tham gia khảo sát, ghi nhận seminar
- Tài khoản đăng ký mới ở trạng thái `pending` → cần Admin duyệt

### Trang chủ
- Hero section gradient xanh lá
- Hiển thị các cuộc thi sắp diễn ra
- Khảo sát mới nhất (chỉ người đã đăng nhập mới tham gia được)
- Số liệu thống kê cá nhân (số khảo sát đã làm, seminar đã tổ chức)

### Khảo sát
- 3 loại câu hỏi: trắc nghiệm 1 đáp án, đánh giá 1-5, tự luận
- Thống kê kết quả (biểu đồ thanh, trung bình rating, danh sách text)
- Mỗi user chỉ tham gia 1 lần/survey

### Cuộc thi
- Trạng thái: Sắp diễn ra / Đang diễn ra / Đã kết thúc
- Công bố người thắng (winner + announcement)
- Hiển thị giải thưởng

### Effective Participation
- Ghi lại buổi seminar: tiêu đề, địa điểm, số người tham gia, ngày, mô tả
- Hiển thị trên trang cá nhân

### FAQ
- Có sẵn 8 câu hỏi mẫu theo 3 danh mục (Tài khoản / Khảo sát / Lỗi)
- Admin có thể thêm/sửa/xóa

### Admin Dashboard (`/admin`)
- **Tổng quan**: Thống kê hệ thống + danh sách chờ duyệt
- **Người dùng**: Duyệt / Từ chối / Xóa; lọc theo role và status
- **Khảo sát**: Tạo khảo sát mới (multi-question), xóa
- **Cuộc thi**: CRUD + công bố winner
- **FAQ**: CRUD
- **Seminar**: Xem tất cả

## 🔌 API Endpoints (Backend)

### Auth
- `POST /api/auth/register` — Đăng ký (sinh viên/GV)
- `POST /api/auth/login` — Đăng nhập
- `GET /api/auth/me` — Lấy thông tin user hiện tại
- `PUT /api/auth/profile` — Cập nhật hồ sơ

### Admin only
- `GET /api/users` — Danh sách người dùng
- `GET /api/users/stats` — Thống kê
- `POST /api/users/:id/approve` — Duyệt user
- `POST /api/users/:id/reject` — Từ chối
- `DELETE /api/users/:id` — Xóa user
- `POST /api/surveys` — Tạo khảo sát
- `DELETE /api/surveys/:id` — Xóa khảo sát
- `POST /api/contests` — Tạo cuộc thi
- `PUT /api/contests/:id` — Sửa (bao gồm công bố winner)
- `DELETE /api/contests/:id`
- `POST /api/faqs` / `PUT /api/faqs/:id` / `DELETE /api/faqs/:id`

### Authenticated
- `POST /api/surveys/:id/submit` — Nộp bài khảo sát
- `GET /api/surveys/:id/results` — Xem thống kê
- `GET /api/surveys/my-stats` — Thống kê cá nhân
- `POST /api/participations` — Ghi nhận seminar
- `GET /api/participations` — Seminar của tôi
- `DELETE /api/participations/:id`

### Public
- `GET /api/surveys` — Danh sách khảo sát
- `GET /api/surveys/:id` — Chi tiết khảo sát
- `GET /api/contests` — Danh sách cuộc thi
- `GET /api/faqs` — Danh sách FAQ

## 🛠️ Công nghệ sử dụng

**Backend:**
- Node.js + Express
- sql.js (SQLite pure-JS, không cần build native)
- JWT (jsonwebtoken)
- bcryptjs

**Frontend:**
- React 18 + Vite
- React Router v6
- TailwindCSS 3
- Fetch API

## 📝 Luồng sử dụng

1. **Sinh viên mới**: Đăng ký → chờ Admin duyệt → đăng nhập → tham gia khảo sát → ghi nhận seminar.
2. **Admin**: Đăng nhập → vào `/admin` → duyệt user mới → tạo khảo sát mới → tạo cuộc thi + công bố winner.
3. **Tất cả**: Xem FAQ trước khi hỏi; chỉnh sửa hồ sơ cá nhân.

## 📄 License

Đồ án môn học - EProject3 (2026)
=== CONTENT END ===
