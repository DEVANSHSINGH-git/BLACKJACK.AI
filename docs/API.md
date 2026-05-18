# API Documentation

## Base URL
- **Development:** `http://localhost:8000`
- **Production:** `https://api.yourdomain.com`

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### Token Lifecycle
- **Access Token:** 15-minute expiry
- **Refresh Token:** 7-day expiry
- **Rotation:** New refresh token issued on each refresh call

---

## Endpoints

### Authentication

#### Register
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "username": "string (3-32 chars, alphanumeric)",
  "email": "string (valid email)",
  "password": "string (min 8 chars, 1 uppercase, 1 digit)"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "username": "string",
  "email": "string",
  "created_at": "ISO 8601"
}
```

#### Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "string",
  "password": "string"
}
```

**Response (200):**
```json
{
  "access_token": "string",
  "refresh_token": "string",
  "token_type": "bearer",
  "expires_in": 900
}
```

#### Refresh Token
```http
POST /api/v1/auth/refresh
Content-Type: application/json

{
  "refresh_token": "string"
}
```

---

### Game

#### Create Table
```http
POST /api/v1/game/tables
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "string",
  "min_bet": 10,
  "max_bet": 10000,
  "max_players": 7,
  "rules": {
    "deck_count": 6,
    "dealer_stand_rule": "stand_17",
    "blackjack_payout": 1.5
  }
}
```

#### List Tables
```http
GET /api/v1/game/tables
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "tables": [
    {
      "id": "uuid",
      "name": "string",
      "player_count": 3,
      "max_players": 7,
      "min_bet": 10,
      "status": "waiting | in_progress"
    }
  ]
}
```

---

## WebSocket Protocol

### Connection
```javascript
const socket = io("http://localhost:8000", {
  auth: { token: "<access_token>" }
});
```

### Client → Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `join_table` | `{ table_id: string }` | Join a game room |
| `leave_table` | `{}` | Leave current table |
| `place_bet` | `{ amount: number }` | Submit bet for round |
| `player_action` | `{ action: "hit" \| "stand" \| "double" \| "split" \| "surrender" }` | Player decision |

### Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `connected` | `{ message: string }` | Connection confirmed |
| `game_state` | `GameState` | Full table state update |
| `hand_result` | `{ result: string, payout: number }` | Round outcome |
| `player_joined` | `{ user_id: string, username: string }` | New player at table |
| `player_disconnected` | `{ user_id: string }` | Player lost connection |
| `error` | `{ code: string, message: string }` | Error notification |

---

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `AUTH_REQUIRED` | 401 | Missing or invalid token |
| `AUTH_EXPIRED` | 401 | Token has expired |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 422 | Request body validation failed |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

---

## Rate Limits

| Endpoint Category | Limit |
|-------------------|-------|
| Authentication | 5 requests/minute |
| Game Actions | 60 requests/minute |
| General API | 100 requests/minute |
