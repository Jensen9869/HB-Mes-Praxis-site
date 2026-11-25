# BM TeamHub Integration Guide

For CRM / HR / automation developers connecting external systems to BM
TeamHub (n8n, Zapier, Make, Pabbly, Integrately, custom code). No source-code
access required.

---

## 1. Architecture

```
External CRM / HR system
        │  (inbound webhook, HMAC-signed)
        ▼
BM TeamHub API  ──►  Database  ──►  Public directory frontend
        │
        │  (outbound webhook, HMAC-signed)
        ▼
Configured destination URL (CRM / automation platform)
```

- The **database is the single source of truth**; the public site reflects
  whatever the API returns.
- Inbound writes create/update real records. Outbound events notify your
  systems when TeamHub data changes.

---

## 2. Inbound webhook — CRM → TeamHub

`POST /api/v1/webhooks/people`

### Authentication

Every request must carry an HMAC-SHA256 signature of the **exact raw body**
in the `x-webhook-signature` header (lowercase hex). The shared secret is the
server's `WEBHOOK_SECRET`.

```js
// Node example
import { createHmac } from 'node:crypto';
const body = JSON.stringify(payload);
const signature = createHmac('sha256', WEBHOOK_SECRET).update(body).digest('hex');

await fetch('https://your-host/api/v1/webhooks/people', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'x-webhook-signature': signature,
  },
  body,
});
```

Sign the raw string you send — do not re-serialize after signing.

### Identity (deduplication key)

A person is identified by the pair:

| Field | Alias accepted | Meaning |
|---|---|---|
| `source` | `sourceSystem` | Sending system, e.g. `"crm"` |
| `externalId` | `sourceRecordId` | Record id in YOUR system, e.g. `"CRM-12345"` |

Repeated deliveries for the same pair **update** the existing TeamHub person;
duplicates are never created.

### Event types (`eventType`)

| Event | Behaviour |
|---|---|
| `person.upserted` *(default)* | Create or update full profile |
| `person.created` | Same as upserted (creates if unknown) |
| `person.updated` | Same as upserted |
| `person.completed` | Engagement completed → run lifecycle rules (below) |
| `person.deleted` | Soft-deactivate (hidden publicly, history kept, reversible) |
| `person.status_changed` | Change category and/or role of existing person |
| `person.team_changed` | Move existing person to another team |
| `person.group_changed` | Move existing person to another group |
| `person.photo_updated` | Update photo URL only |

Upsert-style events require `data.firstName`; targeted events require the
person to already exist (matched by identity above) and return **404**
otherwise.

### Lifecycle rules (`person.completed`)

```
data.continuesWithBm = true   → records completionDate only; the member
                                keeps their active team/category (they stay
                                off the Alumni page)
data.continuesWithBm = false  → the member becomes ALUMNI: former team/group
                                are preserved as history, current assignment
                                cleared, alumniSince/completionDate recorded,
                                and they appear under their "… Alumni" group
                                on the public Alumni page
```

A scheduled background job also transitions engagements whose
`expectedEndDate` has passed **only when no completion was ever recorded** —
recording a completion (with or without continuation) always protects the
member from automatic transition.

### Payload fields (`data`)

| Field | Type | Notes |
|---|---|---|
| `firstName` * | string ≤100 | Required for upsert events |
| `lastName` | string ≤100 | Defaults to empty |
| `teamSlug` / `teamName` | string | Slug wins; name matched case/whitespace-insensitively. Teams are never auto-created — unknown names are skipped with a warning |
| `groupSlug` / `groupName` | string | As above; name matching scoped to the person's team |
| `categorySlug` | string | One of: associates, alumni, partners, founders, employees |
| `role`, `bio`, `photoUrl`, `linkedinUrl` | string | photo/linkedin must be valid URLs |
| `startDate`, `expectedEndDate`, `completionDate` | YYYY-MM-DD | Lifecycle dates |
| `continuesWithBm` | boolean | For `person.completed` |

Top-level optional fields: `eventId` (your unique event id — recommended),
`timestamp` (ISO 8601).

### Idempotency & retries

- If `eventId` is provided, any repeat of that eventId is acknowledged as a
  safe duplicate (`duplicate: true`) even if the payload changed.
- Without `eventId`, an identical payload re-delivery also deduplicates.
- On network errors or 5xx responses, retry with the **same payload and same
  eventId** — the endpoint is idempotent by design.
- Responses:
  - `200 { accepted: true, duplicate: false, warnings: [], person: {...} }`
  - `200 { ..., duplicate: true }` — already processed
  - `401` invalid/missing signature · `422` validation failed (details list)
  - `404` targeted event for unknown identity (recorded server-side)

### Example — create then complete

```json
{
  "source": "crm",
  "externalId": "CRM-12345",
  "eventId": "evt_001",
  "eventType": "person.created",
  "data": {
    "firstName": "John",
    "lastName": "Smith",
    "teamName": "Web Development",
    "categorySlug": "associates",
    "startDate": "2026-02-01",
    "expectedEndDate": "2026-08-31"
  }
}
```

```json
{
  "source": "crm",
  "externalId": "CRM-12345",
  "eventId": "evt_002",
  "eventType": "person.completed",
  "data": { "completionDate": "2026-09-15" }
}
```

Automation platforms: use the generic HTTP Request node/action (n8n "HTTP
Request", Zapier "Webhooks by Zapier" custom request, Pabbly HTTP) with a
HMAC/Signature step where available; otherwise pre-compute the signature in a
Code step as shown above.

---

## 3. Outbound webhooks — TeamHub → your system

Set `OUTBOUND_WEBHOOK_URL` on the TeamHub backend to enable. Each relevant
change is POSTed as JSON:

**Headers**

| Header | Meaning |
|---|---|
| `x-teamhub-event` | Event type (see below) |
| `x-teamhub-delivery` | Unique delivery id — use it to deduplicate retries |
| `x-webhook-signature` | HMAC-SHA256 hex over the exact raw body, keyed with `OUTBOUND_WEBHOOK_SIGNING_SECRET` (falls back to `WEBHOOK_SECRET`) |

Verify before trusting:

```js
const expected = createHmac('sha256', SECRET)
  .update(rawBody)
  .digest('hex');
if (!timingSafeEqual(Buffer.from(expected), Buffer.from(header))) reject();
```

**Events:** `person.created`, `person.updated`, `person.status_changed`, `person.alumni_transitioned` (emitted when a member moves to Alumni - the payload carries the new category plus former team/group history), `person.restored` (Alumni restored to active via admin), `person.engagement_started` (new engagement started for returning member), `person.deleted`.
The `data` object is the public person record (no internal HR/CRM metadata).

**Reliability**

- Deliveries are attempted immediately, then retried up to
  `WEBHOOK_MAX_RETRIES` times with exponential backoff.
- Every attempt is logged server-side (`outbound_webhook_deliveries`) with
  status/attempts/error for diagnosis.
- Respond `2xx` quickly; do heavy work asynchronously on your side.
- Retries reuse the same delivery id — treat processing as idempotent.

Note: changes that originate FROM your inbound webhook are not echoed back,
so a CRM never receives its own writes.

---

## 4. Public read surface

| Endpoint | Purpose |
|---|---|
| `GET /api/v1/people?category=alumni` | Flat filtered list (legacy-compatible) |
| `GET /api/v1/alumni` | Alumni grouped by former team: `{ teams:[{team_slug,team_name,members}], unassigned:[], total }` |
| `GET /api/v1/people/alumni` | Identical alias |

Public payloads expose profile + public-safe alumni history only
(`former_team_*`, `completion_date`, `alumni_since`). Internal sync metadata
(`source_system`, `external_id`, `last_synced_at`, engagement dates) is never
published.

---

## 5. Environment reference (integration-related)

| Variable | Purpose |
|---|---|
| `WEBHOOK_SECRET` | Inbound HMAC secret (and outbound fallback) |
| `OUTBOUND_WEBHOOK_URL` | Destination for outbound events (unset = disabled) |
| `OUTBOUND_WEBHOOK_SIGNING_SECRET` | Optional dedicated outbound signing key |
| `WEBHOOK_TIMEOUT_MS` / `WEBHOOK_MAX_RETRIES` / `WEBHOOK_RETRY_BACKOFF_MS` | Outbound delivery tuning |
| `ALUMNI_JOB_ENABLED` / `ALUMNI_JOB_SCHEDULE` | Scheduled alumni transition job |

All secrets live in environment configuration only and are never logged.
