# BLACKJACK.AI — Architecture Decision Records

## ADR-001: Server-Authoritative Game Engine

**Status:** Accepted  
**Context:** Online multiplayer card games are vulnerable to client-side manipulation.  
**Decision:** All game logic executes server-side. Clients receive computed state only.  
**Consequences:** Eliminates cheating vectors. Slightly higher server compute cost (acceptable for game integrity).

---

## ADR-002: Socket.IO over Raw WebSockets

**Status:** Accepted  
**Context:** Need reliable real-time bidirectional communication with automatic reconnection.  
**Decision:** Socket.IO provides room abstraction, automatic reconnection, and fallback transport.  
**Consequences:** Broader client compatibility. Event-driven architecture maps naturally to game actions.

---

## ADR-003: Async-First Architecture

**Status:** Accepted  
**Context:** Real-time gaming requires high concurrency with minimal resource consumption.  
**Decision:** FastAPI + asyncpg + async Redis — fully non-blocking I/O pipeline.  
**Consequences:** 10x connection capacity vs synchronous alternatives. Simpler concurrent game state management.

---

## ADR-004: ELO Rating with Dynamic K-Factor

**Status:** Accepted  
**Context:** Need fair competitive ranking that adapts to player skill uncertainty.  
**Decision:** Modified ELO with K-factor that decreases as games played increases (placement period).  
**Consequences:** New players reach accurate rating faster. Established players have stable ratings.

---

## ADR-005: Dual Probability Methodology

**Status:** Accepted  
**Context:** Need fast probability calculations for common states and accurate ones for complex states.  
**Decision:** Pre-computed lookup tables for standard hands (O(1)), Monte Carlo for multi-split/side-bet scenarios.  
**Consequences:** Sub-millisecond response for 95% of cases. Configurable accuracy for edge cases.

---

## ADR-006: Next.js App Router with Server Components

**Status:** Accepted  
**Context:** Need SSR for initial load performance and SEO, with rich client interactivity.  
**Decision:** Next.js 14 App Router with selective client components for interactive game elements.  
**Consequences:** Fast initial page loads. Reduced client-side JavaScript. Progressive enhancement.

---

## ADR-007: Zustand over Redux for Client State

**Status:** Accepted  
**Context:** Game state management needs to be fast, minimal boilerplate, and TypeScript-native.  
**Decision:** Zustand provides atomic state slices without action/reducer ceremony.  
**Consequences:** Simpler mental model. Smaller bundle size. Easier integration with Socket.IO events.

---

## ADR-008: PostgreSQL as Primary Store

**Status:** Accepted  
**Context:** Need ACID compliance for financial transactions (bets/payouts) and relational player data.  
**Decision:** PostgreSQL with async driver (asyncpg) and SQLAlchemy 2.0 ORM.  
**Consequences:** Strong data integrity guarantees. Excellent JSON support for flexible game state storage.
