<p align="center">
  <img src="https://img.shields.io/badge/BLACKJACK.AI-v1.0.0-gold?style=for-the-badge&labelColor=0D0D14" alt="Version" />
  <img src="https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Next.js-14-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/FastAPI-0.115-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/Socket.IO-Realtime-010101?style=for-the-badge&logo=socketdotio&logoColor=white" alt="Socket.IO" />
  <img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/TypeScript-5.5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License" />
</p>

<h1 align="center">♠️ BLACKJACK.AI</h1>

<p align="center">
  <strong>AI-Powered Real-Time Multiplayer Competitive Blackjack Platform</strong>
</p>

<p align="center">
  <em>A production-grade, cloud-native gaming ecosystem that fuses artificial intelligence probability engines, real-time multiplayer infrastructure, competitive ELO ranking systems, and adaptive AI coaching — delivering a casino-floor experience reimagined through modern distributed systems architecture.</em>
</p>

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          CLIENT LAYER                                    │
│  Next.js 14 (App Router) • TypeScript • Tailwind CSS • Framer Motion    │
│  Zustand State • React Query • Socket.IO Client                         │
└──────────────────────────────┬──────────────────────────────────────────┘
                               │ HTTPS + WSS
┌──────────────────────────────▼──────────────────────────────────────────┐
│                       REALTIME GATEWAY                                   │
│  Socket.IO Server • JWT Auth Handshake • Room Management                │
│  Game State Synchronization • Event Broadcasting                        │
└──────────────────────────────┬──────────────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────────────────┐
│                        API LAYER (FastAPI)                               │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐       │
│  │  Auth API  │  │  Game API  │  │ Rankings   │  │ Tournament │       │
│  │  /api/v1   │  │  /api/v1   │  │  /api/v1   │  │  /api/v1   │       │
│  └────────────┘  └────────────┘  └────────────┘  └────────────┘       │
└──────────────────────────────┬──────────────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────────────────┐
│                      CORE SERVICES                                       │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────┐                 │
│  │ Game Engine │  │ AI Services  │  │ Ranking Engine │                 │
│  │ (Rules/Deck │  │ (Probability │  │ (ELO/MMR/      │                 │
│  │  /Payout)   │  │  /Coaching)  │  │  Matchmaking)  │                 │
│  └─────────────┘  └──────────────┘  └────────────────┘                 │
└──────────────────────────────┬──────────────────────────────────────────┘
                               │
┌──────────────────────────────▼──────────────────────────────────────────┐
│                        DATA LAYER                                        │
│  PostgreSQL (Primary Store) • Redis (Session/Cache) • Alembic Migrations│
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🎯 Core Engineering Highlights

| Domain | Implementation |
|--------|---------------|
| **Real-Time Multiplayer** | Socket.IO with JWT-authenticated WebSocket connections, room-based game synchronization, and automatic reconnection handling |
| **AI Probability Engine** | Monte Carlo simulation + combinatorial analysis for real-time hand outcome probability computation with configurable confidence thresholds |
| **Competitive Ranking** | Dynamic ELO/MMR system with tier progression (Bronze → Grandmaster), seasonal resets, and anti-inflation K-factor calibration |
| **Server-Authoritative Game Engine** | Zero-trust architecture — all game logic validated server-side with cryptographic deck shuffling and tamper-proof state management |
| **Adaptive AI Coaching** | Pattern recognition across player decision history, behavioral analytics, and personalized strategy recommendations |
| **Enterprise Security** | JWT RS256 authentication, rate limiting, CORS hardening, Trusted Host middleware, and input validation via Pydantic schemas |
| **Database Architecture** | Async PostgreSQL via SQLAlchemy 2.0 with connection pooling, Alembic migrations, and optimistic concurrency control |

---

## 🧠 AI & Intelligence Systems

### Probability Calculator
Real-time computation of hand outcomes using dual-methodology approach:
- **Combinatorial Analysis** — Exact probability calculation for standard game states
- **Monte Carlo Simulation** — Statistical estimation for complex multi-split scenarios
- **Pre-computed Lookup Tables** — O(1) basic strategy decisions for <1ms response time

### Adaptive Coaching Engine
- Player decision pattern analysis across historical game sessions
- Deviation detection from mathematically optimal basic strategy
- Personalized coaching feedback with severity-weighted recommendations
- Progressive skill assessment with granular proficiency scoring

### Intelligent Dealer AI
- Configurable dealer personalities with distinct behavioral profiles
- Rule-adherent decision making (H17/S17 variants)
- Statistically fair dealing with verifiable randomness

---

## ⚡ Tech Stack

### Backend
| Technology | Purpose |
|-----------|---------|
| **FastAPI 0.115** | High-performance async API framework |
| **Python 3.11+** | Core runtime with type hints |
| **Socket.IO 5.11** | Bidirectional real-time communication |
| **SQLAlchemy 2.0** | Async ORM with advanced query patterns |
| **PostgreSQL 16** | ACID-compliant primary data store |
| **Redis** | Session management & pub/sub |
| **Alembic** | Database schema version control |
| **Pydantic 2.9** | Runtime data validation & serialization |
| **NumPy** | High-performance numerical computation |
| **PyTorch** | Neural network inference for AI systems |

### Frontend
| Technology | Purpose |
|-----------|---------|
| **Next.js 14** | React framework with App Router & SSR |
| **TypeScript 5.5** | Type-safe client architecture |
| **Tailwind CSS 3.4** | Utility-first responsive styling |
| **Framer Motion 11** | Physics-based UI animations |
| **Zustand** | Lightweight reactive state management |
| **React Query (TanStack)** | Server state synchronization |
| **Socket.IO Client** | Real-time event subscription |
| **Radix UI** | Accessible headless component primitives |
| **Recharts** | Data visualization for analytics |
| **Zod** | Client-side schema validation |

---

## 📁 Project Structure

```
BLACKJACK.AI/
├── backend/
│   ├── app/
│   │   ├── ai/                    # AI & Intelligence Services
│   │   │   ├── analytics/         # Behavioral analytics engine
│   │   │   ├── coaching/          # Adaptive strategy coaching
│   │   │   ├── dealer/            # AI dealer logic
│   │   │   ├── probability/       # Monte Carlo probability engine
│   │   │   └── simulation/        # Game simulation framework
│   │   ├── api/v1/               # RESTful API endpoints
│   │   ├── core/                  # Domain Logic
│   │   │   ├── economy/           # Virtual currency system
│   │   │   ├── game_engine/       # Rules, deck, hand, payout
│   │   │   ├── matchmaking/       # Skill-based player matching
│   │   │   ├── ranking/           # ELO/MMR rating system
│   │   │   └── tournament/        # Tournament bracket management
│   │   ├── middleware/            # Auth, rate limiting, security
│   │   ├── models/               # SQLAlchemy ORM models
│   │   ├── realtime/             # Socket.IO server & events
│   │   ├── schemas/              # Pydantic request/response schemas
│   │   ├── services/             # Business logic services
│   │   ├── tasks/                # Background task processing
│   │   └── utils/                # Shared utilities
│   ├── migrations/               # Alembic schema migrations
│   └── tests/                    # Pytest test suite
├── frontend/
│   └── src/
│       ├── app/                   # Next.js App Router pages
│       │   ├── analytics/         # Player performance analytics
│       │   ├── dashboard/         # User dashboard & stats
│       │   ├── leaderboard/       # Global rankings
│       │   ├── play/              # Core game table
│       │   ├── ranked/            # Competitive mode
│       │   └── tournaments/       # Tournament lobby
│       ├── components/game/       # Game UI components
│       ├── hooks/                 # Custom React hooks
│       ├── lib/                   # API client, WebSocket, utilities
│       ├── stores/               # Zustand state stores
│       └── types/                # TypeScript type definitions
└── docs/                         # Architecture documentation
```

---

## 🚀 Quick Start

### Prerequisites
- **Python** 3.11+
- **Node.js** 20+
- **PostgreSQL** 16+
- **Redis** 7+ (optional, graceful degradation)

### 1. Clone & Configure

```bash
git clone https://github.com/DEVANSHSINGH-git/BLACKJACK.AI.git
cd BLACKJACK.AI

# Configure environment variables
cp .env.example .env
# Edit .env with your database credentials and JWT secret
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # Linux/Mac
# .venv\Scripts\Activate.ps1  # Windows PowerShell

# Install dependencies
pip install -r requirements.txt

# Run database migrations
alembic upgrade head

# Start server
uvicorn app.main:application --host 0.0.0.0 --port 8000 --reload
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### 4. Access Application
- **Frontend:** http://localhost:3002
- **API Docs:** http://localhost:8000/api/docs (development only)
- **WebSocket:** ws://localhost:8000/socket.io

---

## 🏆 Key Features

<table>
<tr>
<td width="50%">

### 🎮 Gameplay
- Real-time multiplayer tables (up to 7 players)
- Server-authoritative game state
- Configurable house rules (H17/S17, DAS, surrender)
- Casino-grade deck management
- Automatic reconnection handling

</td>
<td width="50%">

### 🤖 AI Systems
- Real-time probability overlays
- Monte Carlo outcome simulation
- Adaptive strategy coaching
- Pattern-based behavioral analytics
- Configurable AI dealer personalities

</td>
</tr>
<tr>
<td width="50%">

### 🏅 Competitive
- ELO/MMR ranking (Bronze → Grandmaster)
- Skill-based matchmaking
- Seasonal leaderboards
- Tournament brackets
- Division progression system

</td>
<td width="50%">

### 🔒 Security & Performance
- JWT authentication with refresh tokens
- Rate limiting & request throttling
- Async I/O across entire stack
- Connection pooling (DB & Redis)
- Zero-trust game validation

</td>
</tr>
</table>

---

## 📊 API Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/auth/register` | Create new player account |
| `POST` | `/api/v1/auth/login` | Authenticate & receive JWT |
| `POST` | `/api/v1/auth/refresh` | Refresh access token |

### Game
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/game/tables` | Create new game table |
| `GET`  | `/api/v1/game/tables` | List available tables |
| `POST` | `/api/v1/game/tables/:id/join` | Join existing table |

### WebSocket Events
| Event | Direction | Description |
|-------|-----------|-------------|
| `join_table` | Client → Server | Join game room |
| `place_bet` | Client → Server | Submit bet amount |
| `player_action` | Client → Server | Hit/Stand/Double/Split |
| `game_state` | Server → Client | Full state broadcast |
| `hand_result` | Server → Client | Round outcome |

---

## 🧪 Testing

```bash
# Backend tests
cd backend
pytest --cov=app --cov-report=html

# Frontend type checking
cd frontend
npm run type-check

# Linting
npm run lint
```

---

## 📈 Performance Targets

| Metric | Target |
|--------|--------|
| API Response (p95) | < 50ms |
| WebSocket Latency | < 30ms |
| Probability Calculation | < 5ms |
| Concurrent Connections | 10,000+ |
| Database Query (p95) | < 10ms |
| Frontend Bundle | < 200KB gzipped |

---

## 🛡️ Security Posture

- **Authentication:** JWT with RS256 signing, short-lived access tokens (15min), secure refresh rotation
- **Authorization:** Role-based access control (player/admin)
- **Input Validation:** Pydantic schema validation on all endpoints
- **Rate Limiting:** Per-IP and per-user request throttling
- **CORS:** Strict origin whitelisting
- **Host Security:** Trusted Host middleware in production
- **Secrets Management:** Zero hardcoded secrets, environment-variable injection only
- **Game Integrity:** Cryptographic deck shuffling, server-authoritative state

---

## 🗺️ Roadmap

- [ ] OAuth2 social login (Google, Discord, GitHub)
- [ ] Live spectator mode with real-time commentary
- [ ] Mobile-responsive progressive web app (PWA)
- [ ] Advanced AI opponent with neural network decision-making
- [ ] Replay system with hand-by-hand analysis
- [ ] Kubernetes deployment manifests
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Prometheus + Grafana observability stack
- [ ] Multi-region deployment for global latency optimization

---

## 📜 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

## 👤 Author

**Devansh Singh**  
Full-Stack Engineer | AI Systems | Distributed Computing

---

<p align="center">
  <em>Engineered with precision. Built for scale. Designed to dominate.</em>
</p>
