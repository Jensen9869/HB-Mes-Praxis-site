# BM UNIVERSITY PARTNER PAGE --- PRODUCTION SPECIFICATION

**Version:** 1.0\
**Status:** Proposed / Ready for Technical Review\
**Product:** BM TeamHub --- BM University Partners\
**Scope:** Production specification for the University Partner directory
embedded in BM TeamHub\
**Relationship to BM TeamHub:** A separate feature/domain with its own
database entities, API module, frontend feature, admin workflows and
tests. It is not part of the Teams → Groups → People hierarchy.

------------------------------------------------------------------------

## 1. Purpose

The BM University Partner Page is a dedicated directory for
BirthdayMessaging university partnerships.

It is accessed through:

`BM TeamHub → Partners → BM University Partners`

The feature represents a different organisational hierarchy from
TeamHub's normal people directory:

``` text
BM TeamHub
└── Partners
    └── BM University Partners
        └── Region
            └── Country
                └── University
```

The feature must not force universities into the existing:

``` text
Team → Group → Member
```

model.

------------------------------------------------------------------------

## 2. Product Objective

The system must provide:

-   a professional BM University Partners section on the existing
    Partners page;
-   regional summary cards;
-   a dedicated BM University Partners page;
-   country-level organisation within each region;
-   university-level partner records;
-   university logos;
-   country and region information;
-   student counts;
-   calculated totals for countries, universities and students;
-   public browsing without exposing administrative fields;
-   administrative CRUD for regions, countries and universities;
-   a data model capable of receiving future CRM/API/automation data;
-   no second source of truth when an authoritative BM system becomes
    available.

------------------------------------------------------------------------

## 3. User Experience

### 3.1 Partners page

The existing Partners page should contain:

**Organizational Category**

# BM Partners

**Strategic Collaborators & Enterprise Alliances**

> Key organizational partners, institutional affiliates, and enterprise
> allies driving long-term value and mutual technological advancement.

Then:

### BM University Partners

> Connecting BirthdayMessaging with universities and academic
> institutions across regions to support collaboration, technology,
> talent development, and long-term partnerships.

Regional cards display:

-   region name;
-   region description;
-   country count;
-   university count;
-   total student count.

There should be one primary action:

**Explore BM University Partners →**

Individual regional cards on this summary section do not need their own
Explore buttons.

------------------------------------------------------------------------

## 4. Dedicated University Partner Page

Route:

`/partners/university-partners`

The page displays:

-   page hero;
-   introduction;
-   overall statistics;
-   regional cards;
-   optional search/filter controls when the dataset becomes large.

Example:

``` text
BM University Partners
Connecting Universities Across the World

[ Countries ] [ Universities ] [ Students ]

Africa
12 Countries · 38 Universities · 125,000 Students
[Explore]

Europe
18 Countries · 54 Universities · 210,000 Students
[Explore]
```

------------------------------------------------------------------------

## 5. Region Detail

Example:

`/partners/university-partners/africa`

The region page displays:

-   region name;
-   region description;
-   region totals;
-   countries;
-   university records grouped by country;
-   university logos;
-   university name;
-   student count;
-   country;
-   partnership status where appropriate.

Example:

``` text
Africa
12 Countries · 38 Universities · 125,000 Students

Botswana
3 Universities · 18,500 Students

[Logo] University A — 6,500 Students
[Logo] University B — 7,200 Students
[Logo] University C — 4,800 Students
```

------------------------------------------------------------------------

## 6. University Record

Each university record may contain:

-   name;
-   slug;
-   logo;
-   country;
-   region;
-   student count;
-   official website;
-   description;
-   partnership status;
-   partnership start date;
-   partnership end date, if applicable;
-   display order;
-   active/public visibility;
-   external source identifier;
-   source system;
-   created/updated timestamps.

Public pages must not expose internal integration metadata.

------------------------------------------------------------------------

## 7. Data Ownership

The University Partner feature is designed so that the database is the
TeamHub read model.

The eventual source of truth may be:

-   an existing BM CRM;
-   another BM database;
-   a CRM API;
-   an approved integration;
-   Zapier or another automation layer;
-   controlled TeamHub administration.

The source must be established before production synchronization is
enabled.

Until that is known, Admin CRUD is the authoritative TeamHub input
mechanism.

------------------------------------------------------------------------

## 8. Data Hierarchy

``` text
Region
 └── Country
      └── University Partner
```

Rules:

1.  A country belongs to exactly one region.
2.  A university belongs to exactly one country.
3.  The region of a university is derived through its country.
4.  A university cannot exist without a country.
5.  A country cannot exist without a region.
6.  Slugs are unique within their parent where appropriate.
7.  Student totals are calculated from active/public university records.
8.  Regional totals are calculated, not manually entered.

------------------------------------------------------------------------

## 9. Statistics

The system must calculate:

### Global

-   total regions;
-   total countries;
-   total universities;
-   total students.

### Region

-   country count;
-   university count;
-   student total.

### Country

-   university count;
-   student total.

A university with `student_count = NULL` is excluded from the student
total rather than treated as zero.

This prevents unknown student counts from falsely lowering totals.

------------------------------------------------------------------------

## 10. Public Visibility

Records can be administratively stored but hidden.

Recommended visibility:

-   `is_active`;
-   `public_visible`.

Only records satisfying both conditions are returned by public APIs.

Inactive or private records remain available to administrators.

------------------------------------------------------------------------

## 11. Administration

Admin users must be able to:

### Regions

-   create;
-   edit;
-   activate/deactivate;
-   reorder;
-   update description.

### Countries

-   create;
-   edit;
-   move between regions;
-   activate/deactivate;
-   reorder.

### Universities

-   create;
-   edit;
-   assign country;
-   upload/provide logo;
-   update student count;
-   update website;
-   update partnership metadata;
-   activate/deactivate;
-   publish/unpublish;
-   reorder.

Delete should normally be avoided for records with historical value.
Deactivation is preferred.

------------------------------------------------------------------------

## 12. Validation

Required:

-   region name;
-   country name;
-   university name;
-   valid parent IDs;
-   valid slugs;
-   non-negative student count;
-   valid URLs where supplied.

Uniqueness:

-   region slug;
-   `(region_id, country_slug)`;
-   `(country_id, university_slug)`;
-   external identity where integration is enabled.

------------------------------------------------------------------------

## 13. Logo Requirements

University logos should support:

-   URL-based logos initially;
-   future managed uploads;
-   HTTPS/approved relative paths;
-   predictable aspect ratio;
-   fallback initials/logo placeholder.

A broken logo must never break the page.

------------------------------------------------------------------------

## 14. Search and Navigation

Version 1 navigation:

``` text
Partners
  ↓
BM University Partners
  ↓
Region
  ↓
Country
  ↓
University
```

The dedicated page should support:

-   region browsing;
-   country browsing;
-   university browsing.

Search can be introduced at the university level without changing the
data model.

------------------------------------------------------------------------

## 15. Integration Requirements

The feature must be API-first.

Future CRM synchronization should be able to:

-   create/update regions;
-   create/update countries;
-   create/update universities;
-   update student counts;
-   update logos;
-   update partnership status;
-   deactivate records.

Inbound synchronization must be idempotent.

No integration should silently create a new region/country because of a
spelling mismatch. Unknown values should produce a warning/error
requiring mapping.

------------------------------------------------------------------------

## 16. Zapier / Automation

The architecture must permit automation such as:

``` text
CRM event
   ↓
Zapier / approved automation
   ↓
TeamHub API
   ↓
University Partner records
   ↓
Public directory
```

Zapier should orchestrate events, not become the permanent database.

The API remains the controlled application boundary.

------------------------------------------------------------------------

## 17. Security

Public:

-   read published university data only.

Admin:

-   authenticated;
-   role-authorized;
-   audited for mutations.

Integration:

-   signed/authenticated;
-   idempotent;
-   rate-limited;
-   never accepts arbitrary unauthenticated writes.

Secrets belong only in `.env` / deployment secret storage and never in
source control.

------------------------------------------------------------------------

## 18. Performance

Public summary endpoints should return pre-aggregated query results
where practical.

Indexes must support:

-   region lookup;
-   country lookup;
-   university lookup;
-   slug navigation;
-   active/public filtering;
-   external synchronization lookup.

Pagination is required for university lists once the dataset exceeds a
practical page size.

------------------------------------------------------------------------

## 19. Accessibility

The feature must provide:

-   semantic headings;
-   keyboard navigation;
-   visible focus states;
-   accessible buttons/links;
-   meaningful alt text for university logos;
-   empty states;
-   loading states;
-   error states;
-   sufficient contrast.

------------------------------------------------------------------------

## 20. Responsive Design

Desktop:

-   multi-column regional cards;
-   university card grid.

Tablet:

-   reduced grid columns.

Mobile:

-   single-column cards;
-   compact statistics;
-   touch-friendly controls.

The design must remain consistent with BM TeamHub.

------------------------------------------------------------------------

## 21. Branding

The feature uses the existing BM TeamHub visual language.

Primary brand:

**Deep Tangerine `#ea580c`**

Secondary brand:

**Sky Blue `#0ea5e9`**

Sky Blue is used selectively for secondary branded interactive
treatments. It must not replace intentional dark structural surfaces.

------------------------------------------------------------------------

## 22. Empty States

Examples:

No regions:

> No university partner regions have been published yet.

No countries:

> No countries are currently listed for this region.

No universities:

> No university partners are currently listed for this country.

Admin empty states must explain how to add the first record.

------------------------------------------------------------------------

## 23. Error Handling

The UI must distinguish:

-   validation error;
-   authentication error;
-   authorization error;
-   not found;
-   conflict/duplicate;
-   integration error;
-   server error.

The backend must use the existing TeamHub error envelope and validation
conventions.

------------------------------------------------------------------------

## 24. Auditability

Administrative changes should enter the existing audit log where
practical.

Important actions:

-   region created/updated/deactivated;
-   country created/updated/moved;
-   university created/updated;
-   university published/unpublished;
-   student count changed;
-   integration update received.

------------------------------------------------------------------------

## 25. Testing Requirements

Backend:

-   schema tests;
-   validation tests;
-   CRUD API tests;
-   authorization tests;
-   uniqueness tests;
-   hierarchy tests;
-   aggregation tests;
-   public privacy tests;
-   integration idempotency tests;
-   pagination tests.

Frontend:

-   route rendering;
-   cards;
-   totals;
-   region navigation;
-   country grouping;
-   university rendering;
-   loading/error/empty states;
-   admin forms;
-   API contract tests.

------------------------------------------------------------------------

## 26. Acceptance Criteria

The feature is production-ready when:

-   Partners page links to BM University Partners;
-   dedicated page displays regions;
-   region totals are calculated;
-   region detail displays countries;
-   countries display universities;
-   university cards display logo/name/student count;
-   public APIs expose only public records;
-   admin CRUD works;
-   database constraints are enforced;
-   migrations work on both real and test databases;
-   integration endpoints are idempotent;
-   tests pass;
-   typecheck passes;
-   lint passes;
-   production build passes;
-   documentation matches implementation.

------------------------------------------------------------------------

## 27. Explicit Non-Goals

Version 1 does not include:

-   university student management;
-   individual student records;
-   course management;
-   university admissions;
-   tuition/payment systems;
-   CRM replacement;
-   a separate authentication system;
-   a separate database;
-   a second frontend application;
-   forcing universities into Teams/Groups/People.

------------------------------------------------------------------------

## 28. Production Architecture Summary

``` text
BM TeamHub
│
├── Teams
│   └── Groups
│       └── People
│
└── Partners
    └── BM University Partners
        ├── Regions
        │   └── Countries
        │       └── Universities
        │
        └── Public Directory
```

The University Partner Page is therefore a separate bounded feature
inside the existing TeamHub platform.
