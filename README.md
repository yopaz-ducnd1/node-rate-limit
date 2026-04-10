# Express + Nginx Rate Limit Demo

Demo nhỏ: Nginx (tầng edge) và Express (`express-rate-limit`) cùng giới hạn **60 request/phút** mỗi IP.

## Kiến trúc

- **Nginx**: `limit_req_zone` với `rate=1r/s` (60/phút), `burst=10 nodelay`, trả **429** khi vượt.
- **Express**: cửa sổ 60 giây, tối đa 60 request, trả JSON `{ "error": "Too many requests" }` với **429**.

Luồng: `Client → :8080 (Nginx) → app:3000 (Express)`.

## Chạy

```bash
docker compose up --build
```

- Qua Nginx: [http://localhost:8080](http://localhost:8080)
- Endpoint demo: `GET http://localhost:8080/`, `GET http://localhost:8080/api/data`

## Test rate limit

Gửi nhanh 70 request; kỳ vọng một phần cuối nhận **429**:

```bash
for i in $(seq 1 70); do
  echo "Request $i: $(curl -s -o /dev/null -w '%{http_code}' http://localhost:8080/api/data)"
done
```

Trên Windows (PowerShell):

```powershell
1..70 | ForEach-Object {
  $code = (Invoke-WebRequest -Uri http://localhost:8080/api/data -UseBasicParsing -SkipHttpErrorCheck).StatusCode
  Write-Host "Request $_`: $code"
}
```

## Headers Express

Với `standardHeaders: true`, các response thành công có thể gồm `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` (Chi RFC draft / express-rate-limit).

## Ghi chú

- Hai tầng limit **độc lập**: có thể bị 429 từ Nginx trước khi tới Express.
- Chạy trực tiếp Express (không qua Nginx) chỉ áp dụng lớp Express — trong setup này port 3000 chỉ nội bộ trong Docker.
