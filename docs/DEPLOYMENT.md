# Deployment Guide

## Environment Requirements

| Service | Minimum Version | Recommended |
|---------|----------------|-------------|
| Python | 3.11 | 3.12 |
| Node.js | 20.x | 20 LTS |
| PostgreSQL | 15 | 16 |
| Redis | 6 | 7+ |

---

## Production Deployment

### 1. Environment Configuration

```bash
# Generate secure JWT secret (minimum 256-bit)
python -c "import secrets; print(secrets.token_urlsafe(64))"
```

Set the following production environment variables:
```env
ENVIRONMENT=production
DEBUG=false
LOG_LEVEL=WARNING
DATABASE_URL=postgresql+asyncpg://user:password@db-host:5432/blackjack_prod
REDIS_URL=redis://redis-host:6379/0
JWT_SECRET_KEY=<generated-secret>
CORS_ORIGINS=["https://yourdomain.com"]
```

### 2. Backend Deployment

```bash
cd backend
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:application --host 0.0.0.0 --port 8000 --workers 4
```

### 3. Frontend Deployment

```bash
cd frontend
npm ci --production
npm run build
npm start
```

### 4. Reverse Proxy (Nginx)

```nginx
upstream backend {
    server 127.0.0.1:8000;
}

upstream frontend {
    server 127.0.0.1:3002;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;

    # Frontend
    location / {
        proxy_pass http://frontend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # API
    location /api/ {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # WebSocket
    location /socket.io/ {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_read_timeout 86400;
    }
}
```

---

## Docker Deployment (Future)

```yaml
# docker-compose.yml structure (planned)
services:
  backend:
    build: ./backend
    ports: ["8000:8000"]
    depends_on: [postgres, redis]
    env_file: .env

  frontend:
    build: ./frontend
    ports: ["3002:3002"]

  postgres:
    image: postgres:16-alpine
    volumes: [pgdata:/var/lib/postgresql/data]

  redis:
    image: redis:7-alpine
```

---

## Health Checks

| Endpoint | Expected Response |
|----------|-------------------|
| `GET /health` | `{"status": "healthy"}` |
| `GET /api/docs` | Swagger UI (dev only) |

---

## Monitoring Recommendations

- **APM:** Sentry for error tracking
- **Metrics:** Prometheus + Grafana
- **Logging:** Structured JSON logging → ELK stack
- **Uptime:** External health check monitoring
