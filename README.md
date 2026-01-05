# Ambient Auto Chat Bot

Bot tự động chat với AI trên Ambient.xyz để sử dụng credits.

## Tính năng

- ✅ Tự động gửi tin nhắn chat
- ✅ Hiển thị credits sau mỗi lần chat
- ✅ Tự động refresh token khi còn 30 phút trước khi hết hạn
- ✅ Lưu log hoạt động
- ✅ Dừng khi hết credits

## Cài đặt

```bash
cd Ambient
npm install
```

## Cấu hình

### Bước 1: Lấy token lần đầu

1. Đăng nhập vào https://app.ambient.xyz
2. Mở DevTools (F12) → Network tab
3. Gửi 1 tin nhắn chat bất kỳ
4. Tìm request `oauth/token` hoặc `responses`
5. Copy `access_token` và `refresh_token` từ response

### Bước 2: Tạo file .env

```bash
cp .env.example .env
```

Sửa file `.env`:

```env
AUTH_TOKEN=eyJhbGciOiJSUzI1NiIs...
REFRESH_TOKEN=v1.MQyxRaMB6UbESfoas7Us...
DELAY_MS=5000
```

## Sử dụng

### Chạy bot auto chat

```bash
npm start
# hoặc
node main.js
```

### Test refresh token riêng

```bash
node 1.js
```

## Quy trình hoạt động

```
┌─────────────────────────────────────────────────────────┐
│                      KHỞI ĐỘNG                          │
├─────────────────────────────────────────────────────────┤
│ 1. Load AUTH_TOKEN và REFRESH_TOKEN từ .env             │
│ 2. Kiểm tra token còn hạn không                         │
│    - Nếu còn < 30 phút → Refresh token                  │
│ 3. Lấy thông tin user và credits                        │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                     MAIN LOOP                           │
├─────────────────────────────────────────────────────────┤
│ WHILE (credits > 0):                                    │
│   1. Kiểm tra token, refresh nếu còn < 30 phút          │
│   2. Chọn random prompt từ danh sách                    │
│   3. Gửi chat request đến API                           │
│   4. Lấy credits mới từ API                             │
│   5. Hiển thị: "💰 Credits còn lại: X.XXXXXX"           │
│   6. Ghi log                                            │
│   7. Chờ DELAY_MS (mặc định 5 giây)                     │
└─────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                      KẾT THÚC                           │
├─────────────────────────────────────────────────────────┤
│ 1. Hiển thị tổng kết credits đã dùng                    │
│ 2. Lưu log ra file chat_log.txt                         │
└─────────────────────────────────────────────────────────┘
```

## API Endpoints

| Endpoint | Method | Mô tả |
|----------|--------|-------|
| `/user-info` | GET | Lấy thông tin user và credits |
| `/v1/responses` | POST | Gửi chat message |
| `/oauth/token` | POST | Refresh access token |

### Headers cần thiết

```
Authorization: Bearer <access_token>
x-ambient-team-id: <team_id>
Content-Type: application/json
Origin: https://app.ambient.xyz
```

### Chat Payload

```json
{
  "input": [{"role": "user", "content": "message"}],
  "instructions": "You are a helpful assistant.",
  "store": true,
  "stream": true,
  "emit_usage": true,
  "emit_verified": true,
  "emit_ambient_events": true,
  "wait_for_verification": true,
  "previous_response_id": null,
  "top_response_id": null,
  "thinking_budget": 0
}
```

### Refresh Token Payload

```
grant_type=refresh_token
client_id=8O5CHlxgoJmnEnJsK0zMKHRNNJEt5fpp
refresh_token=<refresh_token>
```

## Token Lifecycle

```
Token expire: 24 giờ (86400 seconds)
Auto refresh: Khi còn < 30 phút

Timeline:
├── 0h ────────────────────────────────────────── 24h
│   │                                        │    │
│   │<────────── Token valid ───────────────>│    │
│   │                                   23h30│    │
│   │                                        │    │
│   │                              Auto refresh   │
│   │                                   ↓         │
│   │                              New token ─────┤
```

## Cấu trúc files

```
Ambient/
├── main.js           # Entry point, main loop
├── apiClient.js      # HTTP client cho Ambient API
├── authManager.js    # Quản lý token và refresh
├── creditMonitor.js  # Theo dõi credits
├── messageGenerator.js # Tạo tin nhắn random
├── logger.js         # Ghi log
├── 1.js              # Test refresh token riêng
├── prompts.json      # Danh sách prompts
├── .env              # Config (token, delay)
├── .env.example      # Template config
└── package.json
```

## Troubleshooting

### Lỗi 401 Unauthorized
- Token hết hạn hoặc không hợp lệ
- Chạy `node 1.js` để refresh token mới

### Lỗi 402 Payment Required
- Thiếu header `x-ambient-team-id`
- Kiểm tra team_id có đúng không

### Lỗi refresh token
- Refresh token có thể đã bị revoke
- Đăng nhập lại trên browser để lấy token mới
