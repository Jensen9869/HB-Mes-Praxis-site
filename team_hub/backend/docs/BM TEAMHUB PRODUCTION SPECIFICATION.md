```markdown
# BM TeamHub

## Production Specification

**Version:** 1.0  
**Status:** Approved for Build  
**Deadline:** Thursday  

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Project Definition](#2-project-definition)
3. [Technology Stack Decision](#3-technology-stack-decision)
4. [System Architecture](#4-system-architecture)
5. [Frontend Specification](#5-frontend-specification)
6. [Team Page Structure](#6-team-page-structure)
7. [Member Card Specification](#7-member-card-specification)
8. [Database Design](#8-database-design)
9. [Category Model](#9-category-model)
10. [Teams and Groups](#10-teams-and-groups)
11. [Backend Management Interface](#11-backend-management-interface)
12. [Image Handling](#12-image-handling)
13. [API Specification](#13-api-specification)
14. [Security Requirements](#14-security-requirements)
15. [Webhook Integration](#15-webhook-integration)
16. [Automation Platforms](#16-automation-platforms)
17. [CRM / HR / ERPNext Integration](#17-crm--hr--erpnext-integration)
18. [Target Automation Flow](#18-target-automation-flow)
19. [Frontend Navigation Structure](#19-frontend-navigation-structure)
20. [Out of Scope](#20-out-of-scope)
21. [Production Readiness Criteria](#21-production-readiness-criteria)
22. [Initial Seed Data](#22-initial-seed-data)
23. [Core Architectural Principle](#23-core-architectural-principle)
24. [Build Sequence](#24-build-sequence)
25. [Quality Assurance Policy](#25-quality-assurance-policy)
26. [Implementation Status](#26-implementation-status)

---

## 1. Executive Summary

The **BM TeamHub** is a dynamic, production-ready internal company directory platform. It provides a centralized, database-driven system for managing and displaying organizational structure, team composition, group assignments, and individual member profiles. The system is designed for immediate deployment and will serve as the definitive source of truth for organizational membership data.

The platform includes a public-facing directory frontend, an administrative backend for content management, a RESTful API layer, webhook support for external system integration, and preparation for full CRM/HR synchronization workflows.

---

## 2. Project Definition

**BM TeamHub** is a comprehensive organizational directory system consisting of:

1. **Main TeamHub Page** — the primary landing and navigation hub
2. **Team Pages** — individual team detail pages with descriptions and structure
3. **Group Pages** — sub-group sections within teams
4. **People/Member Profiles** — individual profile pages with complete information
5. **Categories** — Associates, Alumni, Partners, Founders, and Employees
6. **Management Backend** — administrative interface for content management
7. **Database** — structured persistence layer
8. **REST API** — programmatic access for all resources
9. **Webhook Support** — inbound data integration endpoint
10. **Automation Capability** — integration-ready architecture for n8n, Zapier, Pabbly, and Integrately
11. **HR/CRM Synchronization Path** — architectural readiness for ERPNext and external HR workflows
12. **Responsive Frontend** — standalone production deployment independent of external page builders

---

## 3. Technology Stack Decision

The system is implemented using a custom, controlled technology stack rather than a proprietary page-builder platform. This decision provides full control over the codebase, removes subscription dependencies, and enables genuine production readiness.

**Selected Stack:**

| Layer | Technology |
|-------|-----------|
| Frontend | React + TypeScript |
| Backend | Node.js + TypeScript + Express |
| Database | MySQL / MariaDB |
| File Storage | Object storage bucket (provider to be confirmed) |
| API Style | RESTful (versioned) |
| Automation | n8n / Zapier / Pabbly / Integrately compatible |

This stack directly addresses the requirement for an independent, production-grade system with full API and database integration capabilities.

---

## 4. System Architecture

The following diagram represents the complete system architecture:

```text
                    TEAMHUB
                        │
                        ▼
                ┌───────────────┐
                │   FRONTEND    │
                │ React + TS    │
                │ responsive UI │
                └───────┬───────┘
                        │
                     REST API
                        │
                        ▼
                ┌───────────────┐
                │    BACKEND    │
                │ Node + TS     │
                │ Express       │
                └───────┬───────┘
                        │
                        ▼
                ┌───────────────┐
                │    DATABASE   │
                │ MySQL/MariaDB │
                └───────┬───────┘
                        │
          ┌─────────────┼──────────────┐
          │             │              │
          ▼             ▼              ▼
       Webhook         API        Admin Form
          │             │              │
          └─────────────┼──────────────┘
                        │
                        ▼
                Automation Layer
             n8n / Zapier / Pabbly /
                 Integrately
                        │
                        ▼
              HR Workflow / CRM
                  / ERPNext
```

The architecture establishes the database as the authoritative data source, with the backend API acting as the sole intermediary between the database and all consumers (frontend, automation platforms, and administrative interfaces).

---

## 5. Frontend Specification

The main TeamHub page displays the complete organizational landscape:

```text
WELCOME TO BM
EMPLOYEE PAGE

────────────────────────────

TEAM WEBDEV

TEAM MERGERS & ACQUISITION

TEAM BM BLUEPRINT

TEAM CYBERSECURITY

TEAM ETHER

TEAM HR

TEAM BIRTHDAYMESSAGING EM

TEAM BIRTHDAYMESSAGING FB

TEAM CONNECT CRM

────────────────────────────

BM ALUMNI

BM ASSOCIATES

BM PARTNERS

BM FOUNDERS

────────────────────────────

TEAM CENTRAL
```

**Data Integrity Note:** All names and categories in the production system use verified, correctly-spelled terminology. Placeholder documents may contain typographical errors; these are not reproduced in the application. Correct spellings include: `BM Alumni`, `BM Founders`, `Cybersecurity`, and `Mergers & Acquisitions`.

---

## 6. Team Page Structure

Team pages present the team description followed by grouped member sections:

```text
TEAM WEBDEV

[Team description]

GROUP A
────────────────────

[Member Card] [Member Card]

GROUP B
────────────────────

[Member Card] [Member Card]
```

**Reference Team: WebDev**

The WebDev team structure includes:

- **Group A** — assigned members  
- **Group B** — assigned members  
- **Project Lead:** Tanki  
- **Members:** Rohan Marsh, Tanki, Tsireletso, Lineo, Relebothile, Tieia

Groups are first-class database entities, not static page content. Each team may contain multiple groups, and membership assignment is relational.

---

## 7. Member Card Specification

Each person is represented by a card containing:

| Field | Description |
|-------|-------------|
| Photograph | Profile image |
| Name | Full name (first + last) |
| Role / Work | Job title or function |
| Brief Bio | Short professional description |
| LinkedIn Profile | Optional link |

**Card Visual Structure:**

```text
┌─────────────────────────────┐
│          PHOTO              │
│                             │
│      Tsireletso Thatho      │
│      Full-Stack Developer   │
│                             │
│      Short biography...     │
│                             │
│      View Profile →         │
└─────────────────────────────┘
```

Clicking a card navigates to the full profile page containing all available information.

---

## 8. Database Design

The database is the system of record. No member data is hardcoded into the frontend.

**Core `people` Table:**

```text
id
first_name
last_name
team_id
group_id
role
bio
photo_url
linkedin_url
status/category
created_at
updated_at
```

**Additional Fields:**

```text
is_active
display_order
```

The dynamic nature of the directory requires support for people who:

- Join as members  
- Transition between teams  
- Leave the organization  
- Become alumni  
- Remain as associates  
- Convert to employees  
- Hold partner or founder status  

This is implemented using a proper membership/status model, not a simple boolean flag.

---

## 9. Category Model

The system distinguishes between **teams** and **organizational categories**.

### Teams

| Team |
|------|
| Web Dev |
| Mergers & Acquisitions |
| BM Blueprint |
| Cyber Security |
| Ether |
| HR |
| Birthday Messaging EM |
| Birthday Messaging FB |
| Connect CRM |

### Organizational / Member Categories

| Category | Public Visibility |
|----------|-------------------|
| BM Alumni | Visible |
| BM Associates | Visible |
| BM Partners | Visible |
| BM Founders | Visible |
| BM Employees | Hidden (backend-ready, not publicly exposed) |

The **BM Employees** category is provisioned in the database but withheld from the public interface until the category is officially populated and authorized for display.

---

## 10. Teams and Groups

Teams and groups are separate database entities with relational integrity.

**`teams` Table:**

```text
id
name
slug
description
photo
display_order
is_active
```

**`groups` Table:**

```text
id
team_id
name
description
display_order
is_active
```

**`people` Table Relationship:**

```text
people
------
id
first_name
last_name
team_id
group_id
role
bio
photo_url
linkedin_url
status
...
```

**Resulting Hierarchy:**

```text
Web Development
      │
      ├── Group A
      │      ├── Tanki
      │      └── ...
      │
      └── Group B
             ├── Tsireletso
             ├── Lineo
             └── ...
```

This normalized structure is significantly more maintainable than storing composite values such as `"Web Dev / Group B"` in a single field.

---

## 11. Backend Management Interface

The administrative form provides full CRUD capability for people records.

**Form Fields:**

```text
First Name
Last Name

Team
Group

Role

Brief Bio

Upload Picture

LinkedIn Profile

Status / Category

[Save]
```

**Additional Administrative Fields:**

```text
Active / Inactive
Display Order
Preview
```

The management interface ensures that all directory content is maintainable without direct database access.

---

## 12. Image Handling

Profile images are stored externally in an object storage bucket. The database stores only the URL reference.

**Upload Flow:**

```text
Upload image
     ↓
Object storage bucket
     ↓
Return image URL
     ↓
Store URL in database
```

Image binary data is never stored in the `people` table. The database maintains a `photo_url` field that references the externally stored asset.

The specific storage provider will be confirmed during deployment configuration.

---

## 13. API Specification

The system exposes a versioned REST API:

```text
GET    /api/v1/teams
GET    /api/v1/teams/:slug
GET    /api/v1/groups/:id
GET    /api/v1/people
GET    /api/v1/people/:id

POST   /api/v1/people
PATCH  /api/v1/people/:id
DELETE /api/v1/people/:id

POST   /api/v1/webhooks/people
```

**Filtering Support:**

```text
GET /api/v1/people?team=web-dev
GET /api/v1/people?group=group-b
GET /api/v1/people?status=associate
```

---

## 14. Security Requirements

The term "open API" refers to programmatic accessibility for authorized consumers, not unrestricted public write access.

**Endpoint Access Policy:**

| Endpoint Type | Access Level |
|---------------|--------------|
| `GET /api/v1/teams` | Public |
| `GET /api/v1/people` | Public |
| `POST /api/v1/people` | Authenticated + Authorized |
| `PATCH /api/v1/people/:id` | Authenticated + Authorized |
| `DELETE /api/v1/people/:id` | Authenticated + Authorized |
| `POST /api/v1/webhooks/people` | Signature verified |

**Production Security Controls:**

- Authentication  
- Authorization  
- Rate limiting  
- Input validation  
- CORS configuration  
- HTTPS enforcement  
- Secure headers  
- Request logging  
- Comprehensive error handling  
- Webhook authentication / signature verification  
- File-upload validation  
- File-size limits  
- Audit logging for administrative changes  

---

## 15. Webhook Integration

The system provides an inbound webhook endpoint for automated data creation.

**Webhook Flow:**

```text
HR/CRM
   │
   │ POST webhook
   ▼
/api/v1/webhooks/people
   │
   ▼
Validate payload
   │
   ▼
Create/update person
   │
   ▼
Database
   │
   ▼
Directory automatically reflects change
```

When a candidate or member record is submitted via a connected form or CRM, the webhook endpoint processes the payload and updates the directory without manual intervention.

---

## 16. Automation Platforms

The system is designed to be compatible with leading automation platforms:

- **Zapier**
- **Integrately**
- **Pabbly**
- **n8n**

These platforms serve as integration layers, orchestrating data flow between external systems and the TeamCentral API.

**Example Automation:**

```text
HR Workflow
     ↓
n8n
     ↓
HTTP Request
     ↓
TeamCentral API
     ↓
Database
```

The application itself does not implement these platforms; it provides the API endpoints and webhook support required for seamless integration.

---

## 17. CRM / HR / ERPNext Integration

The architecture anticipates full integration with:

- **CRM systems**
- **HR Workflows**
- **ERPNext**

The designated HR data contact is identified as **EDGAR** (HR). Actual integration details (API endpoints, credentials, authentication) are to be supplied during the integration phase.

The system architecture is prepared to receive data from these systems once credentials and endpoint specifications are available. No hardcoded integration is implemented without those details.

---

## 18. Target Automation Flow

The complete production automation pipeline:

```text
                 ┌──────────────────┐
                 │   HR WORKFLOW     │
                 └────────┬─────────┘
                          │
                          │
                 ┌────────▼─────────┐
                 │ CRM / ERPNext     │
                 └────────┬─────────┘
                          │
                    API / Webhook
                          │
                          ▼
                ┌────────────────────┐
                │ Automation Layer   │
                │ n8n / Zapier etc.  │
                └─────────┬──────────┘
                          │
                    HTTPS request
                          │
                          ▼
                ┌────────────────────┐
                │   YOUR REST API    │
                │                    │
                │ Validation         │
                │ Authentication     │
                │ Authorization      │
                │ Business Logic     │
                └─────────┬──────────┘
                          │
                          ▼
                ┌────────────────────┐
                │      DATABASE      │
                └─────────┬──────────┘
                          │
                          ▼
                ┌────────────────────┐
                │    TEAMCENTRAL     │
                │      FRONTEND      │
                └────────────────────┘
```

---

## 19. Frontend Navigation Structure

The user-facing navigation hierarchy:

```text
Home
│
└── TeamCentral
     │
     ├── Teams
     │    ├── Web Development
     │    ├── Mergers & Acquisitions
     │    ├── BM Blueprint
     │    ├── Cyber Security
     │    ├── Ether
     │    ├── HR
     │    ├── Birthday Messaging EM
     │    ├── Birthday Messaging FB
     │    └── Connect CRM
     │
     ├── Associates
     ├── Alumni
     ├── Partners
     └── Founders
```

**Team Detail Page:**

```text
Team Web Development
│
├── About the team
│
├── Group A
│    └── Members
│
└── Group B
     └── Members
```

**Person Profile Page:**

```text
Profile
│
├── Photo
├── Name
├── Role
├── Team
├── Group
├── Bio
└── LinkedIn
```

---

## 20. Out of Scope

The following features are explicitly not part of the current build:

- Employee authentication / login systems  
- Internal messaging  
- Chat functionality  
- Notification systems  
- AI chatbot  
- AI agent  
- Employee payroll  
- HR management  
- Full CRM implementation  
- Full ERP implementation  
- Advanced analytics  
- Unnecessary dashboards  
- Multi-tenant architecture  
- Elaborate permission hierarchies  

The scope is strictly defined as: **directory + backend + integration architecture**.

---

## 21. Production Readiness Criteria

The system is considered "done" only when all of the following criteria are met.

### Frontend

- Responsive desktop/tablet/mobile layouts  
- Proper loading states  
- Proper empty states  
- Error states  
- Accessible navigation  
- Real database data (no hardcoded people)  
- No placeholder content in production  
- SEO-friendly team/profile URLs  
- Proper image handling  
- 404 page  

### Backend

- REST API  
- Validation  
- Database migrations  
- Proper error handling  
- Authentication for admin operations  
- Authorization  
- Rate limiting  
- CORS configuration  
- Security headers  
- Logging  
- Environment variables  
- Production configuration  
- Health endpoint  

### Database

- Proper relationships  
- Constraints  
- Indexes  
- Timestamps  
- Migrations  
- Seed data for the initial BM directory  

### File Storage

- Image uploads  
- File type validation  
- File size limits  
- Secure storage  
- URLs stored in DB  

### Automation

- Webhook endpoint  
- API endpoint  
- Idempotency / duplicate protection  
- Authentication / signature validation  
- Logging  
- Error handling  

### Deployment

- Production build  
- Environment variables  
- HTTPS  
- Database connection  
- API connectivity  
- Frontend connectivity  
- Smoke tests  
- Backup considerations  

---

## 22. Initial Seed Data

The initial data population is derived from the source documents.

**Team: Web Development**

```text
Groups:
    Group A
    Group B

Project Lead:
    Tanki

Members:
    Rohan Marsh
    Tanki
    Tsireletso
    Lineo
    Relebothile
    Tieia
```

**Data Policy:** Biographies, roles, LinkedIn URLs, and photographs are not fabricated. The system supports placeholder/default profile images for members whose verified information is not yet available. All content is verified before publication.

---

## 23. Core Architectural Principle

The backend is the single source of truth.

**Incorrect Approaches:**

```text
Swipe Pages → manually edited content
React → hardcoded JSON
```

**Correct Approach:**

```text
Database
    ↓
Backend/API
    ↓
Frontend
```

With automation feeding the backend:

```text
HR/CRM
   ↓
Webhook/API
   ↓
Backend
   ↓
Database
   ↓
Frontend
```

This architecture fully satisfies all functional and integration requirements.

---

## 24. Build Sequence

The implementation follows a phased approach, prioritizing backend and data integrity over visual design.

### Phase 1 — Foundation

```text
1. Create project
2. Set up frontend
3. Set up backend
4. Set up database
5. Environment configuration
6. Database schema
7. Migrations
```

### Phase 2 — Core Backend

```text
8. Teams API
9. Groups API
10. People API
11. Categories/status
12. Image upload
13. Admin CRUD
14. Validation
```

### Phase 3 — Frontend

```text
15. TeamCentral homepage
16. Team listing
17. Team detail
18. Group sections
19. Person cards
20. Person profile
21. Associates/Alumni/Partners/Founders
```

### Phase 4 — Integration

```text
22. Webhook endpoint
23. API integration
24. Duplicate protection
25. Automation-ready payload
26. CRM/HR integration preparation
```

### Phase 5 — Production Hardening

```text
27. Authentication
28. Authorization
29. Rate limiting
30. Security
31. Error handling
32. Logging
33. Tests
34. Build
35. Deployment
36. Smoke testing
```

---

## 25. Quality Assurance Policy

AI-assisted development is leveraged for implementation speed; however, all generated code must pass through a controlled quality pipeline before production acceptance.

**Required Process:**

```text
Understand → Build → Test → Secure → Deploy
```

No AI-generated code is deployed to production without validation, testing, and security review.

---

## 26. Implementation Status

The core system architecture is fully specified and ready for immediate development. No additional requirements documentation is required to begin the build.

**Integration Dependencies (Non-Blocking):**

| Dependency | Status |
|------------|--------|
| HR workflow API details | Pending from HR contact |
| CRM API endpoint | Pending from HR contact |
| ERPNext endpoint | Pending from HR contact |
| Credentials | Pending |
| Production domain | Pending |
| Object storage provider | Pending confirmation |
| Preferred automation platform | Pending confirmation |
| Final verified member information | Pending data collection |

**Action:** Proceed with technical implementation immediately. All outstanding items are integration-level dependencies and do not block the core system build.

---

*End of Specification*
```