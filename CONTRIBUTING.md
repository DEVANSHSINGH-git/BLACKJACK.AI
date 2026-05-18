# Contributing to BLACKJACK.AI

Thank you for considering contributing to BLACKJACK.AI. This document outlines our development standards and contribution workflow.

---

## 🏗️ Development Philosophy

- **Server-Authoritative:** All game logic MUST be validated server-side. Never trust client input.
- **Type Safety:** Python type hints and TypeScript strict mode are mandatory.
- **Async-First:** All I/O operations must use async/await patterns.
- **Security-First:** No hardcoded secrets. All sensitive data via environment variables.

---

## 🔧 Development Setup

### Prerequisites
- Python 3.11+
- Node.js 20+
- PostgreSQL 16+
- Redis 7+ (optional)

### Environment Configuration
```bash
cp .env.example .env
# Fill in required values (see .env.example for documentation)
```

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:application --host 0.0.0.0 --port 8000 --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 📐 Code Standards

### Python (Backend)
- **Formatter:** Black (line length 100)
- **Linter:** Ruff
- **Type Checking:** mypy (strict mode)
- **Docstrings:** Google-style docstrings for public interfaces
- **Naming:** snake_case for functions/variables, PascalCase for classes

### TypeScript (Frontend)
- **Formatter:** Prettier
- **Linter:** ESLint with Next.js config
- **Strict Mode:** `strict: true` in tsconfig
- **Naming:** camelCase for functions/variables, PascalCase for components/types

---

## 🌿 Branch Strategy

| Branch | Purpose |
|--------|---------|
| `main` | Production-ready, protected |
| `develop` | Integration branch |
| `feature/*` | New feature development |
| `fix/*` | Bug fixes |
| `hotfix/*` | Critical production fixes |

---

## 📝 Commit Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]
[optional footer]
```

### Types
- `feat` — New feature
- `fix` — Bug fix
- `perf` — Performance improvement
- `refactor` — Code refactoring
- `docs` — Documentation
- `test` — Test additions/modifications
- `chore` — Build/tooling changes

### Examples
```
feat(ai): implement Monte Carlo probability engine
fix(game-engine): correct split ace handling logic
perf(realtime): optimize WebSocket broadcast batching
docs(api): add OpenAPI schema descriptions
```

---

## 🧪 Testing Requirements

- All new features MUST include corresponding tests
- Minimum 80% code coverage for new modules
- Integration tests for API endpoints
- Unit tests for game engine logic

```bash
# Run backend tests
cd backend && pytest --cov=app --cov-report=term-missing

# Run frontend type checking
cd frontend && npm run type-check
```

---

## 🔐 Security Guidelines

- Never commit `.env` files or secrets
- Use parameterized queries (SQLAlchemy handles this)
- Validate all input at API boundaries (Pydantic schemas)
- Report vulnerabilities privately (see SECURITY.md)

---

## 📋 Pull Request Process

1. Create a feature branch from `develop`
2. Implement changes with tests
3. Ensure all tests pass locally
4. Update documentation if applicable
5. Submit PR with descriptive title following commit convention
6. Address review feedback
7. Squash merge upon approval

---

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.
