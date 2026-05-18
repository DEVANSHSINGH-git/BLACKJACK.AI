# Changelog

All notable changes to BLACKJACK.AI will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] — 2026-05-18

### Added
- **Core Game Engine** — Server-authoritative blackjack with configurable house rules (H17/S17, DAS, surrender, split limits)
- **Real-Time Multiplayer** — Socket.IO WebSocket server with JWT authentication, room management, and game state synchronization
- **AI Probability Engine** — Monte Carlo simulation and combinatorial analysis for real-time hand outcome computation
- **Adaptive Coaching System** — Player pattern analysis with personalized strategy recommendations
- **ELO/MMR Ranking System** — Dynamic K-factor rating with tier progression (Bronze → Grandmaster)
- **Authentication System** — JWT-based auth with secure registration, login, and refresh token rotation
- **Database Layer** — Async PostgreSQL with SQLAlchemy 2.0, Alembic migrations, and connection pooling
- **Frontend Application** — Next.js 14 with App Router, Tailwind CSS, Framer Motion animations, and responsive design
- **API Documentation** — Auto-generated OpenAPI/Swagger docs (development mode)
- **Rate Limiting** — Per-IP and per-user request throttling middleware
- **Security Middleware** — CORS hardening, Trusted Host validation, input sanitization

### Security
- Zero hardcoded secrets architecture
- Pydantic validation on all API boundaries
- Minimum 256-bit JWT secret enforcement
- Server-authoritative game state (zero client trust)
