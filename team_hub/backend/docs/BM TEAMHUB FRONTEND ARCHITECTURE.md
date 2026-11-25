```markdown
# BM TeamHub

## Frontend Architecture Specification

**Version:** 1.0  
**Status:** Approved for Implementation  
**Deadline:** Thursday  

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Architectural Philosophy](#2-architectural-philosophy)
3. [Technology Stack](#3-technology-stack)
4. [Complete Directory Structure](#4-complete-directory-structure)
5. [Page Hierarchy](#5-page-hierarchy)
6. [TeamHub Page](#6-teamhub-page)
7. [Teams Page](#7-teams-page)
8. [Team Detail Page](#8-team-detail-page)
9. [Group Page](#9-group-page)
10. [Person Card Component](#10-person-card-component)
11. [Person Profile Page](#11-person-profile-page)
12. [Category Pages](#12-category-pages)
13. [Search Functionality](#13-search-functionality)
14. [API Layer](#14-api-layer)
15. [API Client](#15-api-client)
16. [Custom Hooks](#16-custom-hooks)
17. [Loading, Error, and Empty States](#17-loading-error-and-empty-states)
18. [Responsive Design](#18-responsive-design)
19. [Routing Structure](#19-routing-structure)
20. [Layout System](#20-layout-system)
21. [Admin Frontend](#21-admin-frontend)
22. [Public vs Admin Separation](#22-public-vs-admin-separation)
23. [Final Consolidated Structure](#23-final-consolidated-structure)
24. [Component Architecture](#24-component-architecture)
25. [Data Flow](#25-data-flow)
26. [Styling Approach](#26-styling-approach)
27. [Production Considerations](#27-production-considerations)

---

## 1. Introduction

This document specifies the frontend architecture for the **BM TeamHub** system. The frontend is built as a React + TypeScript application using Vite, with a modular structure that mirrors the backend architecture while maintaining a focused, user-centric directory interface.

The frontend directly implements the organizational hierarchy established in the source material, including the TeamHub main page, team pages with group subdivisions, individual member profiles, and category-based directories for Associates, Alumni, Partners, and Founders.

---

## 2. Architectural Philosophy

The frontend architecture follows these core principles:

- **API-Driven:** All content is fetched dynamically from the backend REST API. No data is hardcoded into components.
- **Component Reusability:** Shared components (PersonCard, TeamCard, GroupSection) are used across multiple pages to maintain consistency.
- **Separation of Concerns:** API logic is isolated in the `api/` layer; data fetching is abstracted through custom hooks; presentational components remain pure.
- **Public/Admin Split:** The public directory and the administrative interface are clearly separated, each with its own routing and authorization requirements.
- **Responsive First:** The interface is designed for mobile, tablet, and desktop from the outset, not retrofitted after desktop completion.
- **Production-Ready States:** Every data-driven page supports loading, error, and empty states.

---

## 3. Technology Stack

| Component | Technology |
|-----------|-----------|
| Framework | React |
| Language | TypeScript |
| Build Tool | Vite |
| Routing | React Router |
| Data Fetching | Custom hooks + fetch/Axios |
| Styling | CSS (globals, variables, typography) |
| Linting | ESLint |
| Environment | Vite env variables |

---

## 4. Complete Directory Structure

```text
frontend/
├── .env
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── eslint.config.js
├── README.md
│
├── public/
│   ├── favicon.svg
│   ├── logo.svg
│   └── images/
│       └── placeholders/
│           └── profile-placeholder.svg
│
└── src/
    ├── main.tsx
    ├── App.tsx
    │
    ├── assets/
    │   ├── images/
    │   └── icons/
    │
    ├── components/
    │   ├── layout/
    │   │   ├── Header.tsx
    │   │   ├── Footer.tsx
    │   │   ├── PageContainer.tsx
    │   │   └── MobileMenu.tsx
    │   │
    │   ├── navigation/
    │   │   ├── MainNavigation.tsx
    │   │   ├── Breadcrumbs.tsx
    │   │   └── BackButton.tsx
    │   │
    │   ├── teams/
    │   │   ├── TeamCard.tsx
    │   │   ├── TeamGrid.tsx
    │   │   ├── TeamHeader.tsx
    │   │   └── TeamSection.tsx
    │   │
    │   ├── groups/
    │   │   ├── GroupSection.tsx
    │   │   ├── GroupCard.tsx
    │   │   └── GroupGrid.tsx
    │   │
    │   ├── people/
    │   │   ├── PersonCard.tsx
    │   │   ├── PersonGrid.tsx
    │   │   ├── PersonAvatar.tsx
    │   │   ├── PersonProfile.tsx
    │   │   ├── PersonMeta.tsx
    │   │   └── LinkedInButton.tsx
    │   │
    │   ├── categories/
    │   │   ├── CategoryCard.tsx
    │   │   ├── CategoryGrid.tsx
    │   │   └── CategoryHeader.tsx
    │   │
    │   ├── search/
    │   │   ├── SearchBar.tsx
    │   │   ├── SearchResults.tsx
    │   │   └── SearchFilters.tsx
    │   │
    │   ├── ui/
    │   │   ├── Button.tsx
    │   │   ├── Card.tsx
    │   │   ├── Badge.tsx
    │   │   ├── Modal.tsx
    │   │   ├── Skeleton.tsx
    │   │   ├── Spinner.tsx
    │   │   ├── EmptyState.tsx
    │   │   ├── ErrorState.tsx
    │   │   └── ImageWithFallback.tsx
    │   │
    │   └── branding/
    │       ├── Logo.tsx
    │       └── BrandMark.tsx
    │
    ├── pages/
    │   ├── HomePage.tsx
    │   ├── TeamHubPage.tsx
    │   ├── TeamsPage.tsx
    │   ├── TeamPage.tsx
    │   ├── GroupPage.tsx
    │   ├── PersonPage.tsx
    │   ├── CategoryPage.tsx
    │   ├── AssociatesPage.tsx
    │   ├── AlumniPage.tsx
    │   ├── PartnersPage.tsx
    │   ├── FoundersPage.tsx
    │   ├── SearchPage.tsx
    │   ├── NotFoundPage.tsx
    │   └── ErrorPage.tsx
    │
    ├── layouts/
    │   ├── PublicLayout.tsx
    │   └── TeamHubLayout.tsx
    │
    ├── api/
    │   ├── client.ts
    │   ├── endpoints.ts
    │   ├── teams.api.ts
    │   ├── groups.api.ts
    │   ├── people.api.ts
    │   ├── categories.api.ts
    │   └── media.api.ts
    │
    ├── hooks/
    │   ├── useTeams.ts
    │   ├── useTeam.ts
    │   ├── useGroups.ts
    │   ├── usePeople.ts
    │   ├── usePerson.ts
    │   ├── useCategories.ts
    │   └── useSearch.ts
    │
    ├── types/
    │   ├── team.ts
    │   ├── group.ts
    │   ├── person.ts
    │   ├── category.ts
    │   ├── media.ts
    │   └── api.ts
    │
    ├── context/
    │   └── AppContext.tsx
    │
    ├── lib/
    │   ├── utils.ts
    │   ├── slug.ts
    │   ├── formatters.ts
    │   └── constants.ts
    │
    ├── config/
    │   └── env.ts
    │
    └── styles/
        ├── globals.css
        ├── variables.css
        └── typography.css
```

---

## 5. Page Hierarchy

The frontend reflects the organizational hierarchy established in the source specification:

```text
/
└── TeamHub
    │
    ├── Teams
    │   │
    │   ├── Web Development
    │   │   ├── Group A
    │   │   └── Group B
    │   │
    │   ├── Mergers & Acquisition
    │   ├── BM Blueprint
    │   ├── Cyber Security
    │   ├── Ether
    │   ├── HR
    │   ├── BirthdayMessaging EM
    │   ├── BirthdayMessaging FB
    │   └── Connect CRM
    │
    ├── Associates
    ├── Alumni
    ├── Partners
    └── Founders
```

This structure is derived directly from the source employee-page material and forms the navigational backbone of the public interface.

---

## 6. TeamHub Page

**File:** `src/pages/TeamHubPage.tsx`

The TeamHub page is the primary landing destination and displays the complete organizational landscape:

```text
WELCOME TO BM

TEAM CENTRAL

[ Web Development ]
[ Mergers & Acquisition ]
[ BM Blueprint ]
[ Cyber Security ]
[ Ether ]
[ HR ]
[ BirthdayMessaging EM ]
[ BirthdayMessaging FB ]
[ Connect CRM ]

----------------------------

BM ASSOCIATES
BM ALUMNI
BM PARTNERS
BM FOUNDERS
```

**Data Source:**

```text
GET /api/v1/teams
       ↓
TeamCentralPage
       ↓
TeamGrid
       ↓
TeamCard
```

All team listings and category links are fetched dynamically from the API. No team names or category definitions are hardcoded in the frontend.

---

## 7. Teams Page

**File:** `src/pages/TeamsPage.tsx`

Provides the complete team directory in grid format:

```text
Teams

Search teams...

┌─────────────┐ ┌─────────────┐
│ Web Dev     │ │ M&A         │
└─────────────┘ └─────────────┘

┌─────────────┐ ┌─────────────┐
│ BM Blueprint│ │ Cybersecurity│
└─────────────┘ └─────────────┘
```

**Data Source:**

```text
GET /api/v1/teams
       ↓
TeamsPage
       ↓
TeamGrid
       ↓
TeamCard
```

---

## 8. Team Detail Page

**File:** `src/pages/TeamPage.tsx`

This page directly implements the WebDev group structure from the source material:

```text
Team Web Development

[Team description]

Project Lead
┌───────────────────┐
│ Tanki Rapulungoane     │
└───────────────────┘

GROUP A
────────────────────
[Person] [Person]

GROUP B
────────────────────
[Person] [Person]
```

**Key Design Principle:** `Group A` and `Group B` are not hardcoded components. The backend determines which groups exist and which members belong to each group. The frontend renders whatever group structure the API returns.

**Data Sources:**

```text
GET /api/v1/teams/:slug
GET /api/v1/groups?team_id=:teamId
GET /api/v1/people?team_id=:teamId
```

---

## 9. Group Page

**File:** `src/pages/GroupPage.tsx`

**Route:** `/team/web-development/group/group-a`

Groups may have dedicated pages when they contain sufficient information to warrant individual display. The backend response structure:

```json
{
  "id": "...",
  "name": "Group A",
  "team": {
    "name": "Web Development"
  },
  "members": []
}
```

This provides flexibility for group-level detail views without overwhelming the team page.

---

## 10. Person Card Component

**File:** `src/components/people/PersonCard.tsx`

One of the most reused components in the application:

```text
┌───────────────────────────┐
│                           │
│          PHOTO            │
│                           │
├───────────────────────────┤
│ Tsireletso Thatho         │
│ Full-Stack Developer      │
│                           │
│ Web Development            │
│ Group B                    │
│                           │
│ View Profile →             │
└───────────────────────────┘
```

**Design Principle:** The card does not fetch data itself. The parent page or hook retrieves the people data:

```text
usePeople()
    ↓
PersonGrid
    ↓
PersonCard
```

This keeps components predictable, reusable, and testable.

---

## 11. Person Profile Page

**File:** `src/pages/PersonPage.tsx`

**Route:** `/team/web-development/group-b/tsireletso-thatho`

Dedicated profile page for each person:

```text
← Back to Web Development

┌─────────────────────────────────┐
│                                 │
│             PHOTO               │
│                                 │
│       Tsireletso Thatho         │
│       Full-Stack Developer      │
│                                 │
│       Web Development           │
│       Group B                   │
│                                 │
│       Brief biography...        │
│                                 │
│       [ LinkedIn ]              │
│                                 │
└─────────────────────────────────┘
```

The backend fields directly support this display: name, team, group, brief bio, photo, and LinkedIn profile.

---

## 12. Category Pages

The category directories (Associates, Alumni, Partners, Founders) are separate pages that reuse identical underlying components:

```text
AssociatesPage.tsx
AlumniPage.tsx
PartnersPage.tsx
FoundersPage.tsx
```

**Shared Architecture:**

```text
CategoryPage
      ↓
CategoryHeader
      ↓
PersonGrid
      ↓
PersonCard
```

**Routes:**

```text
/associates
/alumni
/partners
/founders
```

Each route renders the same category page structure with the appropriate category filter. This eliminates duplicate implementations of directory logic.

---

## 13. Search Functionality

**File:** `src/pages/SearchPage.tsx`

Search is included as a core feature due to the growing directory size:

```text
Search TeamHub...

[ Search ]
```

**Search Scope:**

- First name  
- Last name  
- Team  
- Group  
- Role  
- Category  

**Example:**

```text
"Tsireletso"

Results

Tsireletso Thatho
Web Development
Group B
```

**API Integration:**

```text
GET /api/v1/people?search=tsireletso
```

Search is backed by the API rather than downloading the entire directory to the browser. This ensures scalability as the directory grows.

---

## 14. API Layer

All API communication is centralized in the `api/` directory:

```text
api/
├── client.ts
├── endpoints.ts
├── teams.api.ts
├── groups.api.ts
├── people.api.ts
├── categories.api.ts
└── media.api.ts
```

**Example — `people.api.ts`:**

```text
getPeople()
getPerson(id)
getPeopleByTeam(teamId)
getPeopleByGroup(groupId)
getPeopleByCategory(category)
searchPeople(query)
```

Components never perform direct fetch calls to hardcoded URLs. The API layer abstracts the backend location and configuration.

---

## 15. API Client

**File:** `src/api/client.ts`

The client handles:

```text
Base URL
Headers
JSON parsing
Errors
Timeouts
Authentication if needed
```

**Environment Configuration:**

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

**Production:**

```env
VITE_API_BASE_URL=https://api.your-domain.com/api/v1
```

Production URLs are never hardcoded inside components. All environment-specific values are externalized.

---

## 16. Custom Hooks

Hooks provide clean data-fetching interfaces for pages:

| Hook | Returns |
|------|---------|
| `useTeams()` | `{ data, loading, error, refetch }` |
| `useTeam(slug)` | `{ data, loading, error, refetch }` |
| `useGroups(teamId?)` | `{ data, loading, error, refetch }` |
| `usePeople(filters?)` | `{ data, loading, error, refetch }` |
| `usePerson(id)` | `{ data, loading, error, refetch }` |
| `useCategories()` | `{ data, loading, error, refetch }` |
| `useSearch(query)` | `{ data, loading, error, refetch }` |

**Usage Example:**

```tsx
const { data: teams, loading, error } = useTeams();
```

This pattern keeps API logic out of page components.

---

## 17. Loading, Error, and Empty States

Every data-driven page supports all three states.

### Loading

```text
[ skeleton ][ skeleton ][ skeleton ]
```

### Error

```text
Unable to load TeamHub.

Please try again.

[ Retry ]
```

### Empty

```text
No associates have been added yet.
```

**Supporting UI Components:**

```text
components/ui/
├── Skeleton.tsx
├── Spinner.tsx
├── EmptyState.tsx
└── ErrorState.tsx
```

Blank pages during API requests are not acceptable for production.

---

## 18. Responsive Design

The directory is a visual profile system and must be responsive from inception.

**Desktop:**

```text
┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
│ Person │ │ Person │ │ Person │ │ Person │
└────────┘ └────────┘ └────────┘ └────────┘
```

**Tablet:**

```text
┌────────────┐ ┌────────────┐
│   Person   │ │   Person   │
└────────────┘ └────────────┘
```

**Mobile:**

```text
┌──────────────────┐
│      Person      │
└──────────────────┘

┌──────────────────┐
│      Person      │
└──────────────────┘
```

Responsive design is a first-class consideration, not a post-deployment patch.

---

## 19. Routing Structure

Clear, human-readable URL structure:

```text
/
└── teamhub

    /teamhub/teams

    /teamhub/teams/web-development

    /teamhub/teams/web-development/groups/group-a

    /teamhub/people/tsireletso-thatho

    /teamhub/associates

    /teamhub/alumni

    /teamhub/partners

    /teamhub/founders

    /teamhub/search
```

Slug-based URLs are preferred over parameter-based URLs (e.g., `/team?id=4`) for public-facing directory systems.

---

## 20. Layout System

Two primary layouts are defined:

```text
layouts/
├── PublicLayout.tsx
└── TeamHubLayout.tsx
```

### `PublicLayout.tsx`

Provides global structure:

- Header  
- Footer  
- Global navigation  

### `TeamHubLayout.tsx`

Provides TeamHub-specific structure:

- TeamHub navigation  
- Breadcrumbs  
- Search access  
- Page container  

This separation allows TeamHub to integrate with a larger BirthdayMessaging site if required in the future.

---

## 21. Admin Frontend

The administrative interface is included as a core frontend component:

```text
src/
└── admin/
    ├── pages/
    │   ├── AdminDashboardPage.tsx
    │   ├── PeopleManagementPage.tsx
    │   ├── PersonCreatePage.tsx
    │   ├── PersonEditPage.tsx
    │   ├── TeamsManagementPage.tsx
    │   └── GroupsManagementPage.tsx
    │
    ├── components/
    │   ├── PeopleTable.tsx
    │   ├── PersonForm.tsx
    │   ├── TeamForm.tsx
    │   ├── GroupForm.tsx
    │   └── ImageUpload.tsx
    │
    └── hooks/
        ├── useAdminPeople.ts
        ├── useAdminTeams.ts
        └── useAdminGroups.ts
```

The admin interface implements the backend form specified in the source requirements for entering person information:

```text
First Name
Last Name
Team
Group
Role
Brief Bio
Upload Picture
LinkedIn Profile
```

**Workflow:**

```text
Admin
 ↓
Admin UI
 ↓
POST / PATCH API
 ↓
Database
 ↓
Public TeamHub
```

Administrators never edit database rows manually. All changes flow through the authenticated API.

---

## 22. Public vs Admin Separation

```text
PUBLIC
/teamhub
/teamhub/teams
/teamhub/people/...
/teamhub/associates
/teamhub/alumni
/teamhub/partners
/teamhub/founders

ADMIN
/admin
/admin/people
/admin/people/new
/admin/people/:id/edit
/admin/teams
/admin/groups
```

**Security Principle:** The public frontend never enforces security by itself. All administrative operations require backend authentication and authorization. The frontend only controls UI visibility; the backend remains the security boundary.

---

## 23. Final Consolidated Structure

The complete frontend structure including the admin interface:

```text
frontend/
├── .env
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── eslint.config.js
├── README.md
│
├── public/
│   ├── favicon.svg
│   └── logo.svg
│
└── src/
    ├── main.tsx
    ├── App.tsx
    │
    ├── assets/
    │   ├── images/
    │   └── icons/
    │
    ├── api/
    │   ├── client.ts
    │   ├── endpoints.ts
    │   ├── teams.api.ts
    │   ├── groups.api.ts
    │   ├── people.api.ts
    │   ├── categories.api.ts
    │   └── media.api.ts
    │
    ├── components/
    │   ├── layout/
    │   ├── navigation/
    │   ├── teams/
    │   ├── groups/
    │   ├── people/
    │   ├── categories/
    │   ├── search/
    │   ├── branding/
    │   └── ui/
    │
    ├── pages/
    │   ├── HomePage.tsx
    │   ├── TeamHubPage.tsx
    │   ├── TeamsPage.tsx
    │   ├── TeamPage.tsx
    │   ├── GroupPage.tsx
    │   ├── PersonPage.tsx
    │   ├── CategoryPage.tsx
    │   ├── AssociatesPage.tsx
    │   ├── AlumniPage.tsx
    │   ├── PartnersPage.tsx
    │   ├── FoundersPage.tsx
    │   ├── SearchPage.tsx
    │   ├── NotFoundPage.tsx
    │   └── ErrorPage.tsx
    │
    ├── admin/
    │   ├── pages/
    │   │   ├── AdminDashboardPage.tsx
    │   │   ├── PeopleManagementPage.tsx
    │   │   ├── PersonCreatePage.tsx
    │   │   ├── PersonEditPage.tsx
    │   │   ├── TeamsManagementPage.tsx
    │   │   └── GroupsManagementPage.tsx
    │   │
    │   ├── components/
    │   │   ├── PeopleTable.tsx
    │   │   ├── PersonForm.tsx
    │   │   ├── TeamForm.tsx
    │   │   ├── GroupForm.tsx
    │   │   └── ImageUpload.tsx
    │   │
    │   └── hooks/
    │       ├── useAdminPeople.ts
    │       ├── useAdminTeams.ts
    │       └── useAdminGroups.ts
    │
    ├── layouts/
    │   ├── PublicLayout.tsx
    │   └── TeamHubLayout.tsx
    │
    ├── hooks/
    │   ├── useTeams.ts
    │   ├── useTeam.ts
    │   ├── useGroups.ts
    │   ├── usePeople.ts
    │   ├── usePerson.ts
    │   ├── useCategories.ts
    │   └── useSearch.ts
    │
    ├── types/
    │   ├── team.ts
    │   ├── group.ts
    │   ├── person.ts
    │   ├── category.ts
    │   ├── media.ts
    │   └── api.ts
    │
    ├── config/
    │   └── env.ts
    │
    ├── context/
    │   └── AppContext.tsx
    │
    ├── lib/
    │   ├── utils.ts
    │   ├── slug.ts
    │   ├── formatters.ts
    │   └── constants.ts
    │
    └── styles/
        ├── globals.css
        ├── variables.css
        └── typography.css
```

---

## 24. Component Architecture

The component hierarchy follows a strict parent-child data flow:

```text
Page Component
      │
      ├── fetches data via hook
      │
      ▼
Container Component (Grid/Section)
      │
      ├── receives data as props
      │
      ▼
Presentation Component (Card/Avatar)
```

**Rules:**

- Presentation components never fetch data  
- Container components receive data from hooks  
- Pages orchestrate hooks and compose containers  
- All data flows downward via props  

---

## 25. Data Flow

```text
                 ┌─────────────────┐
                 │   TeamHub   │
                 │     Frontend    │
                 └────────┬────────┘
                          │
                React + TypeScript
                          │
          ┌───────────────┴────────────────┐
          │                                │
     PUBLIC UI                         ADMIN UI
          │                                │
          ▼                                ▼
    GET /teams                     POST/PATCH/DELETE
    GET /people                         │
    GET /groups                         │
    GET /categories                     │
          │                             │
          └──────────────┬──────────────┘
                         ▼
                    BACKEND API
                         │
                         ▼
                     DATABASE
```

**Flow Summary:**

- **Public users** browse directory content via read-only GET endpoints  
- **Administrators** manage content via authenticated POST/PATCH/DELETE endpoints  
- **API** enforces all authorization rules  
- **Database** remains the source of truth  
- **Webhooks/CRM/HR** feed the same API for automated updates  

The frontend operates independently of any external page-builder platform while reproducing the TeamHub concept established in the source material.

---

## 26. Styling Approach

Styling uses a layered CSS approach:

| File | Purpose |
|------|---------|
| `variables.css` | CSS custom properties (colors, spacing, breakpoints) |
| `typography.css` | Font families, sizes, weights |
| `globals.css` | Global resets, base styles, utility classes |

**Design Tokens:**

- Consistent color palette  
- Spacing scale  
- Responsive breakpoints  
- Typography hierarchy  

Component-level styling may use CSS modules or styled-components based on project convention, but the foundation remains the global stylesheet.

---

## 27. Production Considerations

The frontend is designed for production deployment from inception:

- **Environment Configuration:** API base URL externalized via Vite env variables  
- **Error Handling:** Centralized error states with retry capability  
- **Loading States:** Skeleton screens prevent layout shift  
- **Empty States:** Clear messaging for unpopulated categories  
- **Accessibility:** Semantic HTML, ARIA labels, keyboard navigation  
- **SEO:** Slug-based URLs, meta tags, server-side or pre-rendered content where applicable  
- **Performance:** Lazy loading for routes, optimized image handling with fallbacks  
- **Responsive:** Mobile-first approach  
- **Security:** No sensitive operations in public frontend; all administrative actions require backend authentication  
- **Build:** Production-optimized Vite build with code splitting  

---

*End of Frontend Architecture Specification*
```