```markdown
# BM TeamHub

## Backend Architecture Specification

**Version:** 1.0  
**Status:** Approved for Implementation  
**Deadline:** Thursday  

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Architectural Philosophy](#2-architectural-philosophy)
3. [Technology Stack](#3-technology-stack)
4. [Complete Directory Structure](#4-complete-directory-structure)
5. [Module Organization](#5-module-organization)
6. [People Module (Core)](#6-people-module-core)
7. [Teams Module](#7-teams-module)
8. [Groups Module](#8-groups-module)
9. [Categories Module](#9-categories-module)
10. [Media Module](#10-media-module)
11. [Webhooks Module](#11-webhooks-module)
12. [Integrations Module](#12-integrations-module)
13. [Database Schema](#13-database-schema)
14. [Audit Logging](#14-audit-logging)
15. [API Versioning](#15-api-versioning)
16. [Server Structure](#16-server-structure)
17. [Middleware Layer](#17-middleware-layer)
18. [Shared Utilities](#18-shared-utilities)
19. [Configuration Management](#19-configuration-management)
20. [Testing Structure](#20-testing-structure)
21. [Implementation Sequence](#21-implementation-sequence)
22. [Integration Strategy](#22-integration-strategy)
23. [Production Considerations](#23-production-considerations)

---

## 1. Introduction

This document specifies the backend architecture for the **BM TeamHub** system. The backend is designed as a production-oriented TypeScript/Node API with clear separation of concerns, modular organization, and explicit support for the integration, automation, and data management requirements defined in the project specification.

The architecture directly implements the backend requirements identified in the source specification, including:

- Backend fields: First, Last, Team, Group, Brief Bio, Upload Picture, LinkedIn Profile  
- Open API  
- Object storage bucket integration  
- Webhook support  
- Automation platform compatibility: Zapier, Integrately, Pabbly, n8n  
- CRM integration  
- HR Workflow integration  
- ERPNext integration  

---

## 2. Architectural Philosophy

The backend is structured around **business capability modules** rather than grouping by technical layer. Each module contains all files required for that domain—controller, service, repository, routes, schemas, and types—co-located for maintainability.

**Core Principles:**

- **Single Responsibility:** Each file has one clear purpose  
- **Modular Isolation:** Business domains remain independent  
- **Scalable Integration:** External systems integrate through adapters  
- **Production-First:** Security, validation, and auditability from inception  
- **Extensible Design:** New integrations and modules added without refactoring  

**Alternative Rejected:** A flat structure mixing controllers, services, and repositories across dozens of unrelated files. The module-based approach prevents the maintenance burden that arises when HR/CRM automation expands the codebase.

---

## 3. Technology Stack

| Component | Technology |
|-----------|-----------|
| Runtime | Node.js |
| Language | TypeScript |
| Framework | Express |
| Database | MySQL / MariaDB |
| ORM / Query Builder | Drizzle ORM |
| Validation | Zod |
| Migrations | Drizzle Kit |
| File Storage | Object storage (provider configurable) |
| Testing | Vitest / Jest + Supertest |

---

## 4. Complete Directory Structure

```text
backend/
├── .env
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── drizzle.config.ts
├── README.md
│
├── drizzle/
│   ├── 0000_initial_schema.sql
│   └── meta/
│       └── ...
│
├── src/
│   ├── server.ts
│   ├── app.ts
│   │
│   ├── config/
│   │   ├── env.ts
│   │   ├── database.config.ts
│   │   ├── cors.config.ts
│   │   └── storage.config.ts
│   │
│   ├── database/
│   │   ├── client.ts
│   │   ├── schema/
│   │   │   ├── index.ts
│   │   │   ├── teams.schema.ts
│   │   │   ├── groups.schema.ts
│   │   │   ├── people.schema.ts
│   │   │   ├── categories.schema.ts
│   │   │   ├── media.schema.ts
│   │   │   ├── webhooks.schema.ts
│   │   │   └── audit.schema.ts
│   │   └── seed.ts
│   │
│   ├── modules/
│   │   │
│   │   ├── teams/
│   │   │   ├── teams.controller.ts
│   │   │   ├── teams.service.ts
│   │   │   ├── teams.repository.ts
│   │   │   ├── teams.routes.ts
│   │   │   ├── teams.schemas.ts
│   │   │   └── teams.types.ts
│   │   │
│   │   ├── groups/
│   │   │   ├── groups.controller.ts
│   │   │   ├── groups.service.ts
│   │   │   ├── groups.repository.ts
│   │   │   ├── groups.routes.ts
│   │   │   ├── groups.schemas.ts
│   │   │   └── groups.types.ts
│   │   │
│   │   ├── people/
│   │   │   ├── people.controller.ts
│   │   │   ├── people.service.ts
│   │   │   ├── people.repository.ts
│   │   │   ├── people.routes.ts
│   │   │   ├── people.schemas.ts
│   │   │   └── people.types.ts
│   │   │
│   │   ├── categories/
│   │   │   ├── categories.controller.ts
│   │   │   ├── categories.service.ts
│   │   │   ├── categories.repository.ts
│   │   │   ├── categories.routes.ts
│   │   │   ├── categories.schemas.ts
│   │   │   └── categories.types.ts
│   │   │
│   │   ├── media/
│   │   │   ├── media.controller.ts
│   │   │   ├── media.service.ts
│   │   │   ├── media.routes.ts
│   │   │   ├── media.schemas.ts
│   │   │   ├── storage.service.ts
│   │   │   └── media.types.ts
│   │   │
│   │   ├── webhooks/
│   │   │   ├── webhooks.controller.ts
│   │   │   ├── webhooks.service.ts
│   │   │   ├── webhooks.routes.ts
│   │   │   ├── webhooks.schemas.ts
│   │   │   └── webhooks.types.ts
│   │   │
│   │   ├── integrations/
│   │   │   ├── integrations.service.ts
│   │   │   ├── integrations.types.ts
│   │   │   │
│   │   │   ├── crm/
│   │   │   │   ├── crm.client.ts
│   │   │   │   └── crm.mapper.ts
│   │   │   │
│   │   │   ├── hr/
│   │   │   │   ├── hr.client.ts
│   │   │   │   └── hr.mapper.ts
│   │   │   │
│   │   │   ├── erpnext/
│   │   │   │   ├── erpnext.client.ts
│   │   │   │   └── erpnext.mapper.ts
│   │   │   │
│   │   │   └── automation/
│   │   │       ├── n8n.client.ts
│   │   │       ├── zapier.client.ts
│   │   │       ├── pabbly.client.ts
│   │   │       └── integrately.client.ts
│   │   │
│   │   └── health/
│   │       ├── health.controller.ts
│   │       ├── health.service.ts
│   │       └── health.routes.ts
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── authorization.middleware.ts
│   │   ├── validation.middleware.ts
│   │   ├── rate-limit.middleware.ts
│   │   ├── upload.middleware.ts
│   │   ├── webhook.middleware.ts
│   │   ├── not-found.middleware.ts
│   │   └── error.middleware.ts
│   │
│   ├── shared/
│   │   ├── errors/
│   │   │   ├── app.error.ts
│   │   │   ├── validation.error.ts
│   │   │   └── error-codes.ts
│   │   │
│   │   ├── http/
│   │   │   ├── api-response.ts
│   │   │   └── pagination.ts
│   │   │
│   │   ├── utils/
│   │   │   ├── slug.ts
│   │   │   ├── pagination.ts
│   │   │   ├── logger.ts
│   │   │   └── idempotency.ts
│   │   │
│   │   └── constants/
│   │       ├── categories.ts
│   │       ├── teams.ts
│   │       └── http-status.ts
│   │
│   └── routes/
│       └── index.ts
│
├── tests/
│   ├── unit/
│   │   ├── teams/
│   │   ├── groups/
│   │   ├── people/
│   │   ├── categories/
│   │   └── webhooks/
│   │
│   ├── integration/
│   │   ├── teams.api.test.ts
│   │   ├── groups.api.test.ts
│   │   ├── people.api.test.ts
│   │   ├── media.api.test.ts
│   │   └── webhooks.api.test.ts
│   │
│   └── fixtures/
│       ├── teams.fixture.ts
│       ├── groups.fixture.ts
│       └── people.fixture.ts
│
└── uploads/
    └── .gitkeep
```

---

## 5. Module Organization

Each business capability is self-contained within `src/modules/`. This structure ensures that:

- All files related to a domain (e.g., `people`) live together  
- Adding new functionality does not require touching unrelated directories  
- Teams and services remain independently testable  
- Integration complexity is isolated  

**Standard Module File Responsibilities:**

| File | Responsibility |
|------|---------------|
| `*.controller.ts` | HTTP request/response handling |
| `*.service.ts` | Business logic |
| `*.repository.ts` | Database operations |
| `*.routes.ts` | Endpoint definitions |
| `*.schemas.ts` | Zod validation schemas |
| `*.types.ts` | TypeScript types and interfaces |

---

## 6. People Module (Core)

The `people` module is the most critical component of the backend. It directly implements the administrative form fields specified in the source requirements:

```text
First
Last
Team
Group
Brief Bio
Upload Picture
LinkedIn Profile
```

**Module Structure:**

```text
people/
├── people.controller.ts
├── people.service.ts
├── people.repository.ts
├── people.routes.ts
├── people.schemas.ts
└── people.types.ts
```

**Endpoints:**

```text
POST   /api/v1/people
GET    /api/v1/people
GET    /api/v1/people/:id
PATCH  /api/v1/people/:id
DELETE /api/v1/people/:id
```

**Layer Responsibilities:**

| Layer | Function |
|-------|----------|
| Controller | Parse HTTP request, invoke service, format response |
| Service | Apply business rules, orchestrate operations |
| Repository | Execute database queries via Drizzle ORM |
| Schemas | Validate input using Zod |
| Types | Define TypeScript interfaces for the module |

---

## 7. Teams Module

The `teams` module manages organizational teams. The source specification establishes a clear hierarchy:

```text
Team WebDev
    ├── Group A
    └── Group B
```

Teams are independent entities with their own metadata, descriptions, display ordering, and active status.

**Module Structure:**

```text
teams/
├── teams.controller.ts
├── teams.service.ts
├── teams.repository.ts
├── teams.routes.ts
├── teams.schemas.ts
└── teams.types.ts
```

**Endpoints:**

```text
GET    /api/v1/teams
GET    /api/v1/teams/:slug
POST   /api/v1/teams
PATCH  /api/v1/teams/:id
DELETE /api/v1/teams/:id
```

Teams are never stored as composite strings (e.g., `"WebDev - Group B"`). The relationship model maintains proper normalization.

---

## 8. Groups Module

Groups are sub-units within teams. Each group belongs to exactly one team.

**Module Structure:**

```text
groups/
├── groups.controller.ts
├── groups.service.ts
├── groups.repository.ts
├── groups.routes.ts
├── groups.schemas.ts
└── groups.types.ts
```

**Endpoints:**

```text
GET    /api/v1/groups
GET    /api/v1/groups/:id
POST   /api/v1/groups
PATCH  /api/v1/groups/:id
DELETE /api/v1/groups/:id
```

**Relationship:**

```text
teams
  ↓
groups
  ↓
people
```

---

## 9. Categories Module

Categories classify people by organizational status. The source specification identifies:

- BM Associates  
- BM Alumni  
- BM Partners  
- BM Founders  
- BM Employees  

Categories are modeled separately from teams. This allows individuals to maintain both a team assignment and a category simultaneously:

```text
Team: Web Development
Group: Group B
Category: Associate
```

This supports transitions over time:

```text
Team: Web Development
Group: Group B
Category: Alumni
```

**Module Structure:**

```text
categories/
├── categories.controller.ts
├── categories.service.ts
├── categories.repository.ts
├── categories.routes.ts
├── categories.schemas.ts
└── categories.types.ts
```

---

## 10. Media Module

The `media` module handles profile image uploads and integration with external object storage.

**Upload Flow:**

```text
POST /api/v1/media
       ↓
Storage bucket
       ↓
photo URL
       ↓
people.photo_url
```

**Module Structure:**

```text
media/
├── media.controller.ts
├── media.service.ts
├── media.routes.ts
├── media.schemas.ts
├── storage.service.ts
└── media.types.ts
```

The storage provider is abstracted behind `storage.service.ts`. The specific provider can be configured without modifying the application logic. This prevents tight coupling to any single storage vendor.

---

## 11. Webhooks Module

The `webhooks` module manages inbound events from external systems.

**Source Automation Flow:**

```text
CRM / HR
    ↓
Webhook
    ↓
Backend
    ↓
Database
    ↓
Directory
```

**Module Structure:**

```text
webhooks/
├── webhooks.controller.ts
├── webhooks.service.ts
├── webhooks.routes.ts
├── webhooks.schemas.ts
└── webhooks.types.ts
```

**Initial Endpoint:**

```text
POST /api/v1/webhooks/people
```

**Future Provider-Specific Endpoints (Pending Payload Specification):**

```text
POST /api/v1/webhooks/hr
POST /api/v1/webhooks/crm
POST /api/v1/webhooks/erpnext
```

Provider-specific endpoints are deferred until actual system payloads are available. The initial implementation uses a normalized generic payload.

---

## 12. Integrations Module

The `integrations` module provides adapters for external systems identified in the source specification:

- **Automation Platforms:** Zapier, Integrately, Pabbly, n8n  
- **CRM Systems**  
- **HR Workflow Systems**  
- **ERPNext**  

**Module Structure:**

```text
integrations/
├── integrations.service.ts
├── integrations.types.ts
│
├── crm/
│   ├── crm.client.ts
│   └── crm.mapper.ts
│
├── hr/
│   ├── hr.client.ts
│   └── hr.mapper.ts
│
├── erpnext/
│   ├── erpnext.client.ts
│   └── erpnext.mapper.ts
│
└── automation/
    ├── n8n.client.ts
    ├── zapier.client.ts
    ├── pabbly.client.ts
    └── integrately.client.ts
```

**Implementation Policy:**

All four automation clients are not required for the initial build. The source specification identifies these platforms as examples/options. The integration layer remains extensible, but only the platform actually selected for use is implemented.

---

## 13. Database Schema

The database schema includes the following tables:

```text
teams
groups
people
categories
media
webhook_events
audit_logs
```

**Relationships:**

```text
teams
  │
  └── groups
         │
         └── people
```

```text
people
  ├── category
  └── media
```

**Webhook Events Table:**

```text
webhook_events
---------------
id
source
event_type
external_id
payload
status
processed_at
error
created_at
```

This table provides traceability for integration events and protects against duplicate processing when external systems retry webhooks.

---

## 14. Audit Logging

Audit logging is implemented from inception to provide complete traceability of administrative actions.

**Audit Log Table:**

```text
audit_logs
----------
id
actor_id
action
entity_type
entity_id
metadata
created_at
```

**Traceable Operations:**

```text
Who created a person?
Who changed their team?
Who removed someone?
When was the change made?
```

This is a production-hardening recommendation beyond the explicitly stated requirements.

---

## 15. API Versioning

All endpoints are namespaced under version 1:

```text
/api/v1/
```

**Complete Endpoint Map:**

```text
/api/v1/teams
/api/v1/groups
/api/v1/people
/api/v1/categories
/api/v1/media
/api/v1/webhooks
/api/v1/health
```

Versioning provides room for future `/api/v2` introduction without breaking existing frontend or integration consumers.

---

## 16. Server Structure

**`server.ts`** — Minimal bootstrap file:

```text
server.ts
    ↓
create app
    ↓
load environment
    ↓
start HTTP server
```

**`app.ts`** — Application configuration:

```text
app.ts
    ↓
Express configuration
    ↓
security middleware
    ↓
CORS
    ↓
JSON parser
    ↓
routes
    ↓
404
    ↓
error handler
```

Separating startup from application configuration keeps concerns isolated.

---

## 17. Middleware Layer

| Middleware | Purpose |
|------------|---------|
| `auth.middleware.ts` | Authentication for protected endpoints |
| `authorization.middleware.ts` | Role/permission checks |
| `validation.middleware.ts` | Request body validation |
| `rate-limit.middleware.ts` | API rate limiting |
| `upload.middleware.ts` | File upload handling |
| `webhook.middleware.ts` | Webhook signature verification |
| `not-found.middleware.ts` | 404 handling |
| `error.middleware.ts` | Centralized error handling |

---

## 18. Shared Utilities

**Errors:**

```text
errors/
├── app.error.ts
├── validation.error.ts
└── error-codes.ts
```

**HTTP:**

```text
http/
├── api-response.ts
└── pagination.ts
```

**Utilities:**

```text
utils/
├── slug.ts
├── pagination.ts
├── logger.ts
└── idempotency.ts
```

**Constants:**

```text
constants/
├── categories.ts
├── teams.ts
└── http-status.ts
```

---

## 19. Configuration Management

All configuration is externalized via environment variables:

| File | Purpose |
|------|---------|
| `.env` | Local environment variables (git-ignored) |
| `.env.example` | Documented template |
| `src/config/env.ts` | Typed environment access |
| `src/config/database.config.ts` | Database connection config |
| `src/config/cors.config.ts` | CORS policy config |
| `src/config/storage.config.ts` | Object storage provider config |

---

## 20. Testing Structure

**Unit Tests:**

```text
tests/unit/
├── teams/
├── groups/
├── people/
├── categories/
└── webhooks/
```

**Integration Tests:**

```text
tests/integration/
├── teams.api.test.ts
├── groups.api.test.ts
├── people.api.test.ts
├── media.api.test.ts
└── webhooks.api.test.ts
```

**Fixtures:**

```text
tests/fixtures/
├── teams.fixture.ts
├── groups.fixture.ts
└── people.fixture.ts
```

---

## 21. Implementation Sequence

The backend is built in the following order:

```text
1. Database schema and migrations
2. Teams module
3. Groups module
4. People module
5. Categories module
6. Media module (upload + storage)
7. REST API routes
8. Admin protection (auth + authorization)
9. Webhook endpoint
10. Integration adapter (selected platform)
11. Tests
12. Production hardening
```

---

## 22. Integration Strategy

**Immediate:** Core modules, REST API, admin authentication, media upload, generic webhook endpoint.

**Deferred (Pending Confirmation):** CRM adapter, HR Workflow adapter, ERPNext adapter, specific automation platform client.

**Policy:** Extensible architecture first; concrete implementations only for confirmed systems.

---

## 23. Production Considerations

The backend is designed for production deployment from inception:

- Environment-based configuration  
- Database migrations  
- Input validation at all entry points  
- Centralized error handling  
- Structured logging  
- Rate limiting  
- CORS configuration  
- Security headers  
- Authentication for administrative operations  
- Webhook signature verification  
- Audit logging  
- Idempotency protection for webhook processing  
- Health check endpoint  
- Test coverage for critical paths  

---

*End of Backend Architecture Specification*
```