# Security Policy

## Supported Versions

| Version | Supported          |
|---------|--------------------|
| 1.x.x   | ✅ Active support  |

## Reporting a Vulnerability

We take the security of BLACKJACK.AI seriously. If you discover a security vulnerability, please report it responsibly.

### How to Report

**DO NOT** open a public GitHub issue for security vulnerabilities.

Instead, please report vulnerabilities via:
- **Email:** security@blackjack-ai.dev
- **GitHub Security Advisories:** Use the "Report a vulnerability" button in the Security tab

### What to Include

- Description of the vulnerability
- Steps to reproduce
- Potential impact assessment
- Suggested fix (if applicable)

### Response Timeline

| Phase | Timeline |
|-------|----------|
| Acknowledgment | Within 48 hours |
| Initial Assessment | Within 5 business days |
| Fix Development | Within 14 business days |
| Disclosure | After fix is deployed |

## Security Architecture

### Authentication
- JWT tokens with configurable expiration
- Minimum 256-bit secret key enforcement
- Refresh token rotation
- Secure password hashing (bcrypt with salt)

### Data Protection
- All secrets loaded from environment variables
- No hardcoded credentials in source code
- Database credentials never logged
- `.env` files excluded from version control

### Network Security
- CORS origin whitelisting
- Trusted Host middleware (production)
- Rate limiting on all endpoints
- WebSocket authentication handshake

### Game Integrity
- Server-authoritative game state
- Cryptographically secure deck shuffling
- Input validation on all player actions
- Anti-tampering state verification

## Security Checklist for Contributors

- [ ] No secrets in source code
- [ ] All user input validated via Pydantic schemas
- [ ] Database queries use parameterized statements
- [ ] New endpoints have appropriate auth guards
- [ ] Rate limiting applied to new routes
- [ ] Error messages don't leak internal state
