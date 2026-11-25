# BM UNIVERSITY PARTNER PAGE --- FRONTEND ARCHITECTURE SPECIFICATION

**Version:** 1.0\
**Status:** Proposed / Ready for Implementation Planning\
**Application:** Existing BM TeamHub React/Vite frontend\
**Feature:** BM University Partners

------------------------------------------------------------------------

## 1. Architectural Position

BM University Partners is a separate frontend feature inside BM TeamHub.

It does not become part of the existing Teams, Groups or People feature
folders.

The frontend should consume the existing TeamHub API client and reuse:

-   router;
-   layouts;
-   authentication context;
-   API client;
-   UI primitives;
-   cards;
-   buttons;
-   typography;
-   responsive conventions;
-   error handling;
-   loading states.

------------------------------------------------------------------------

## 2. Frontend File Structure

Add:

``` text
frontend/
└── src/
    ├── api/
    │   ├── endpoints.ts              # extend
    │   └── universityPartners.api.ts
    │
    ├── types/
    │   └── universityPartner.ts
    │
    ├── features/
    │   └── university-partners/
    │       ├── components/
    │       │   ├── UniversityPartnerHero.tsx
    │       │   ├── UniversityPartnerStats.tsx
    │       │   ├── RegionCard.tsx
    │       │   ├── CountrySection.tsx
    │       │   ├── UniversityCard.tsx
    │       │   ├── UniversityLogo.tsx
    │       │   ├── UniversityPartnerGrid.tsx
    │       │   ├── UniversityPartnerEmptyState.tsx
    │       │   ├── UniversityPartnerErrorState.tsx
    │       │   └── UniversityPartnerLoading.tsx
    │       │
    │       ├── hooks/
    │       │   ├── useUniversityRegions.ts
    │       │   ├── useUniversityRegion.ts
    │       │   └── useUniversityCountry.ts
    │       │
    │       └── utils/
    │           └── universityPartnerStats.ts
    │
    ├── pages/
    │   ├── UniversityPartnersPage.tsx
    │   └── UniversityPartnerRegionPage.tsx
    │
    └── admin/
        ├── pages/
        │   ├── UniversityRegionsPage.tsx
        │   ├── UniversityCountriesPage.tsx
        │   └── UniversityPartnersPage.tsx
        │
        └── components/
            ├── UniversityRegionForm.tsx
            ├── UniversityCountryForm.tsx
            └── UniversityPartnerForm.tsx
```

Exact placement may follow the current TeamHub conventions if the
repository uses a different feature/page split, but the domain boundary
must remain.

------------------------------------------------------------------------

## 3. Type Definitions

`frontend/src/types/universityPartner.ts`

Define:

``` text
UniversityRegion
UniversityCountry
UniversityPartner
UniversityRegionStats
UniversityCountryStats
UniversityPartnerListResponse
UniversityRegionDetailResponse
UniversityCountryDetailResponse
AdminUniversityPartnerPayload
```

Public types must not include internal integration fields.

------------------------------------------------------------------------

## 4. API Layer

`frontend/src/api/universityPartners.api.ts`

Responsibilities:

-   call TeamHub API;
-   provide typed responses;
-   normalize errors through existing client;
-   never contain presentation logic.

Methods:

``` text
getRegions()
getRegion(slug)
getCountry(regionSlug, countrySlug)
getUniversity(regionSlug, countrySlug, universitySlug)
```

Admin methods:

``` text
createRegion()
updateRegion()
activateRegion()
deactivateRegion()

createCountry()
updateCountry()
activateCountry()
deactivateCountry()

createUniversity()
updateUniversity()
publishUniversity()
unpublishUniversity()
activateUniversity()
deactivateUniversity()
```

------------------------------------------------------------------------

## 5. Endpoint Constants

Extend:

``` text
frontend/src/api/endpoints.ts
```

Conceptual constants:

``` text
UNIVERSITY_PARTNERS.BASE
UNIVERSITY_PARTNERS.REGIONS
UNIVERSITY_PARTNERS.REGION
UNIVERSITY_PARTNERS.COUNTRY
UNIVERSITY_PARTNERS.UNIVERSITY
UNIVERSITY_PARTNERS.ADMIN_REGIONS
UNIVERSITY_PARTNERS.ADMIN_COUNTRIES
UNIVERSITY_PARTNERS.ADMIN_UNIVERSITIES
```

Do not scatter literal endpoint strings throughout components.

------------------------------------------------------------------------

## 6. Routing

Add public routes:

``` text
/partners/university-partners
/partners/university-partners/:regionSlug
/partners/university-partners/:regionSlug/:countrySlug
/partners/university-partners/:regionSlug/:countrySlug/:universitySlug
```

The exact country/university route can be adjusted to the existing
router conventions, but the hierarchy must remain explicit.

Admin routes:

``` text
/admin/university-partners/regions
/admin/university-partners/countries
/admin/university-partners/universities
```

All admin routes must use the existing protected route/auth
architecture.

------------------------------------------------------------------------

## 7. Partners Page Integration

Existing Partners page receives a new section:

``` text
BM Partners
Strategic Collaborators & Enterprise Alliances

[Existing partner content]

BM University Partners

Connecting BirthdayMessaging with universities
and academic institutions worldwide.

[Region Card] [Region Card] [Region Card]

Explore BM University Partners →
```

The section should fetch summary data from the backend.

Do not hard-code totals.

------------------------------------------------------------------------

## 8. University Partners Landing Page

`UniversityPartnersPage.tsx`

Structure:

``` text
Page
│
├── Hero
│   ├── Breadcrumb
│   ├── Heading
│   └── Introduction
│
├── Global Stats
│   ├── Countries
│   ├── Universities
│   └── Students
│
├── Region Grid
│   └── RegionCard × N
│
└── Supporting CTA
```

------------------------------------------------------------------------

## 9. Region Card

`RegionCard.tsx`

Display:

-   region name;
-   description;
-   country count;
-   university count;
-   student count;
-   Explore action.

Example:

``` text
AFRICA

University partnerships across Africa.

12 Countries
38 Universities
125,000 Students

Explore →
```

Cards should use existing TeamHub card primitives.

------------------------------------------------------------------------

## 10. Region Detail Page

`UniversityPartnerRegionPage.tsx`

Structure:

``` text
Breadcrumb
↓
Region Hero
↓
Region Statistics
↓
Countries
   ↓
   Country heading
   ↓
   University cards
```

Example:

``` text
Africa

12 Countries · 38 Universities · 125,000 Students

Botswana
3 Universities · 18,500 Students

[University] [University] [University]

South Africa
8 Universities · 65,000 Students

[University] [University] ...
```

------------------------------------------------------------------------

## 11. Country Section

`CountrySection.tsx`

Responsibilities:

-   display country heading;
-   display country totals;
-   render university cards;
-   maintain consistent grouping.

It must not calculate authoritative totals from the displayed list.
Totals come from the API.

------------------------------------------------------------------------

## 12. University Card

`UniversityCard.tsx`

Display:

-   university logo;
-   university name;
-   country;
-   student count;
-   optional partnership status;
-   optional website link.

Example:

``` text
┌─────────────────────┐
│       UNIVERSITY    │
│        LOGO         │
│                     │
│ University Name     │
│ Botswana            │
│ 6,500 Students      │
└─────────────────────┘
```

A university card may link to the university detail page once that page
is enabled.

------------------------------------------------------------------------

## 13. University Logo

`UniversityLogo.tsx`

Requirements:

-   fixed visual container;
-   object-contain;
-   alt text;
-   graceful fallback;
-   broken image handling;
-   no layout shift.

Fallback:

``` text
University initials
```

or a neutral BM TeamHub placeholder.

Do not use unrelated stock imagery as a fake university logo.

------------------------------------------------------------------------

## 14. Global Statistics

`UniversityPartnerStats.tsx`

Display:

``` text
Countries
Universities
Students
```

Values come from API aggregation.

Never calculate global totals by summing only the currently visible page
if pagination is active.

------------------------------------------------------------------------

## 15. Loading State

Use existing TeamHub loading primitives.

Examples:

``` text
Region card skeleton
Stats skeleton
University card skeleton
```

The layout should not jump when data loads.

------------------------------------------------------------------------

## 16. Error State

Show a useful message:

> We couldn't load the university partners right now.

Actions:

**Try Again**

Do not expose raw API errors.

------------------------------------------------------------------------

## 17. Empty State

If no public regions:

> University partner information is not currently available.

If a region has no countries:

> No partner countries have been published for this region yet.

If a country has no universities:

> No university partners have been published for this country yet.

------------------------------------------------------------------------

## 18. Breadcrumbs

Recommended:

``` text
Partners
  / BM University Partners
  / Africa
  / Botswana
  / University Name
```

Breadcrumbs must be keyboard accessible and use actual router links.

------------------------------------------------------------------------

## 19. Responsive Layout

### Desktop

``` text
3–4 region cards
3 university cards per row
```

### Tablet

``` text
2 cards per row
```

### Mobile

``` text
1 card per row
```

Do not allow horizontal overflow.

------------------------------------------------------------------------

## 20. Visual Design

Use the established BM TeamHub design system.

### Primary

Deep Tangerine:

``` text
#ea580c
```

Used for:

-   primary CTA;
-   active branded elements;
-   important highlights.

### Secondary

Sky Blue:

``` text
#0ea5e9
```

Used for:

-   secondary interactive treatment;
-   secondary links;
-   supporting information;
-   selected hover/focus states.

Sky Blue must not replace intentional dark backgrounds or structural
surfaces.

------------------------------------------------------------------------

## 21. Typography

Follow existing TeamHub typography.

Hierarchy:

``` text
Page title
↓
Section heading
↓
Region heading
↓
Country heading
↓
University name
↓
Supporting metadata
```

Do not introduce a second font system.

------------------------------------------------------------------------

## 22. Admin Frontend

Admin pages should follow the existing TeamHub Admin console.

### University Regions

Table:

-   name;
-   countries;
-   universities;
-   students;
-   status;
-   visibility;
-   actions.

### Countries

Table:

-   country;
-   region;
-   universities;
-   students;
-   status;
-   actions.

### Universities

Table:

-   logo;
-   university;
-   country;
-   region;
-   students;
-   partnership status;
-   visibility;
-   actions.

------------------------------------------------------------------------

## 23. Admin Forms

### Region form

Fields:

-   name;
-   description;
-   display order;
-   active;
-   public visible.

### Country form

Fields:

-   region;
-   name;
-   ISO2;
-   ISO3;
-   description;
-   display order;
-   active;
-   public visible.

### University form

Fields:

-   country;
-   university name;
-   logo URL/upload;
-   website;
-   description;
-   student count;
-   partnership status;
-   partnership start date;
-   partnership end date;
-   display order;
-   active;
-   public visible.

------------------------------------------------------------------------

## 24. Admin UX Rules

Admin must never edit calculated totals.

For example, there must not be an input:

``` text
Total Universities: [38]
```

Instead:

``` text
Universities = count of active/public university records
```

Likewise:

``` text
Students = SUM(student_count)
```

This prevents inconsistent statistics.

------------------------------------------------------------------------

## 25. Forms and Validation

Client-side validation should mirror backend validation for immediate
feedback.

Backend remains authoritative.

Examples:

-   required name;
-   valid URL;
-   non-negative student count;
-   valid date range;
-   required parent selection.

Empty strings should be normalized according to existing TeamHub form
conventions.

------------------------------------------------------------------------

## 26. API Loading and Caching

Hooks should avoid duplicate requests.

For example:

``` text
useUniversityRegions()
useUniversityRegion(regionSlug)
useUniversityCountry(regionSlug, countrySlug)
```

When a mutation succeeds:

-   invalidate/refetch affected data;
-   show existing TeamHub success feedback;
-   never require a full browser reload.

------------------------------------------------------------------------

## 27. Privacy

Public university pages may expose:

-   university name;
-   logo;
-   country;
-   region;
-   student count;
-   approved public description;
-   approved website.

Never expose:

-   source_system;
-   external_id;
-   internal IDs unless the existing public API convention permits them;
-   audit metadata;
-   admin notes;
-   integration credentials.

------------------------------------------------------------------------

## 28. Accessibility

All components must support:

-   keyboard navigation;
-   visible focus;
-   semantic buttons/links;
-   alt text;
-   aria labels where needed;
-   readable contrast;
-   reduced-motion-friendly transitions.

Cards must not be clickable only through hover behavior.

------------------------------------------------------------------------

## 29. SEO / Metadata

The dedicated page should support:

``` text
<title>BM University Partners | BirthdayMessaging</title>
<meta description="...">
```

Region pages should generate region-specific metadata.

University pages should generate university-specific metadata if the
detail route is enabled.

Do not create metadata from untrusted raw strings without normalisation.

------------------------------------------------------------------------

## 30. Frontend Testing

Required:

### Components

-   RegionCard renders totals;
-   UniversityCard renders logo/name/student count;
-   fallback logo;
-   empty state;
-   error state.

### Pages

-   landing page loads;
-   region page loads;
-   country grouping;
-   route navigation;
-   breadcrumbs.

### API

-   success response;
-   empty response;
-   validation error;
-   server error.

### Admin

-   create form;
-   edit form;
-   publish/unpublish;
-   validation;
-   refresh after mutation.

------------------------------------------------------------------------

## 31. Performance

Use:

-   lazy loading for large university lists where appropriate;
-   image dimensions;
-   optimized logo display;
-   pagination for large datasets;
-   backend aggregation rather than client-side full-dataset
    computation.

Do not load every university into the browser just to calculate regional
totals.

------------------------------------------------------------------------

## 32. Component Boundaries

``` text
UniversityPartnersPage
 ├── UniversityPartnerHero
 ├── UniversityPartnerStats
 └── RegionCard

UniversityPartnerRegionPage
 ├── Breadcrumbs
 ├── UniversityPartnerStats
 └── CountrySection
      └── UniversityPartnerGrid
           └── UniversityCard
                └── UniversityLogo
```

Each component has one clear responsibility.

------------------------------------------------------------------------

## 33. Frontend Integration with Existing TeamHub

The feature should reuse:

``` text
Header
MainNavigation
PublicLayout
AdminLayout
Button
Card
Badge
Modal
Form controls
Loading states
Error states
```

Do not create duplicate versions of existing primitives.

------------------------------------------------------------------------

## 34. Admin Navigation

Add a Partners/University Partners entry in the existing Admin console
only if the current navigation structure supports it.

Recommended:

``` text
Management
  Members
  Teams
  Groups
  University Partners
```

or under a Partner-specific section if the existing UI has one.

The new navigation must respect admin roles.

------------------------------------------------------------------------

## 35. Frontend Completion Checklist

``` text
[ ] types added
[ ] API module added
[ ] endpoint constants added
[ ] public routes added
[ ] admin routes added
[ ] Partners page section added
[ ] University Partners page added
[ ] region cards added
[ ] region detail page added
[ ] country sections added
[ ] university cards added
[ ] logo fallback added
[ ] loading states added
[ ] error states added
[ ] empty states added
[ ] responsive layout verified
[ ] accessibility verified
[ ] admin CRUD UI added
[ ] API contract tests added
[ ] component tests added
[ ] lint passes
[ ] typecheck passes
[ ] production build passes
```

------------------------------------------------------------------------

## 36. Final Frontend Architecture

``` text
BM TeamHub
│
├── Existing Public Pages
│
├── Teams
│
├── People
│
└── Partners
    │
    └── BM University Partners
        │
        ├── Landing Page
        │   └── Region Cards
        │
        ├── Region Page
        │   └── Country Sections
        │       └── University Cards
        │
        └── Admin Management
            ├── Regions
            ├── Countries
            └── Universities
```

The result is a distinct University Partner directory while remaining a
first-class feature of the existing BM TeamHub application.
