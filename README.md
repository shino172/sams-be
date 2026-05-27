# SAMS Backend (sams-be)

API-only Next.js + Prisma + PostgreSQL. Frontend tách riêng tại `sams-fe/`.

## Chạy dev

```bash
cp .env.example .env   # nếu có; chỉnh DATABASE_URL
npm install
npx prisma migrate deploy   # hoặc migrate dev khi DB sẵn sàng
npm run dev                 # http://localhost:5000
```

## API chính

| Method | Path | Mô tả |
|--------|------|--------|
| POST | `/api/auth/register` | Đăng ký |
| POST | `/api/auth/login` | Đăng nhập (JWT) |
| GET | `/api/auth/me` | Thông tin user + profile |
| POST | `/api/cooperative/setup` | Thiết lập HTX (admin) |
| GET | `/api/dashboard` | Dashboard theo role |
| CRUD | `/api/cooperative/farmers` | Nông dân |
| CRUD | `/api/cooperative/fields` | Lô đất |
| CRUD | `/api/crop-seasons` | Vụ mùa |
| CRUD | `/api/logs` | Nhật ký |
| CRUD | `/api/schedule` | Lịch |
| GET | `/api/reports` | Báo cáo tổng hợp |

Gửi header `Authorization: Bearer <token>` hoặc dùng cookie `sams_token` (từ login).

CORS: `FRONTEND_URL=http://localhost:5173`
