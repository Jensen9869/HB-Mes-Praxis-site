import { and, eq, like, or, sql } from 'drizzle-orm';
import type { DbClient } from '../../database/client.js';
import {
  categories,
  groups,
  people,
  teams,
  webhookEvents,
} from '../../database/schema/index.js';
import { createIdempotencyKey } from '../../shared/utils/idempotency.js';
import { getLogger } from '../../shared/utils/logger.js';
import { AppError, ErrorCodes } from '../../shared/errors/index.js';
import type { PeopleService } from '../people/people.service.js';
import type {
  CreatePersonInput,
  UpdatePersonInput,
} from '../people/people.schemas.js';
import type { WebhookPersonPayload } from './webhooks.types.js';

const logger = getLogger();

/** Events that carry a full profile payload and upsert the person. */
const UPSERT_EVENTS = new Set([
  'person.upserted',
  'person.created',
  'person.updated',
]);

function normalizeName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export interface WebhookProcessingResult {
  duplicate: boolean;
  person: import('../people/people.types.js').PersonWire | null;
  warnings: string[];
}

export function createWebhooksService(db: DbClient, peopleService: PeopleService) {
  function parseDate(value: string | undefined): string | null {
    return value ? `${value}T00:00:00.000Z` : null;
  }

  async function resolveTeam(
    teamSlug: string | undefined,
    teamName: string | undefined,
    warnings: string[],
  ): Promise<number | null> {
    if (teamSlug) {
      const rows = await db
        .select({ id: teams.id })
        .from(teams)
        .where(eq(teams.slug, teamSlug))
        .limit(1);
      if (rows[0]) return rows[0].id;
    }
    if (teamName) {
      // Normalized name matching prevents "Web Development" /
      // "web development" / "WEB DEVELOPMENT" becoming duplicate teams
      // (spec section 14). Teams are never auto-created by integration.
      const normalized = normalizeName(teamName);
      const rows = await db
        .select({ id: teams.id })
        .from(teams)
        .where(
          or(
            like(sql`lower(${teams.name})`, normalized),
            eq(teams.slug, normalized.replace(/[^a-z0-9]+/g, '-')),
          ),
        )
        .limit(1);
      if (rows[0]) return rows[0].id;
      warnings.push(`Unknown team "${teamName}" - assignment skipped.`);
    }
    return null;
  }

  async function resolveGroup(
    groupSlug: string | undefined,
    groupName: string | undefined,
    teamId: number | null,
    warnings: string[],
  ): Promise<number | null> {
    if (groupSlug) {
      const rows = await db
        .select({ id: groups.id })
        .from(groups)
        .where(eq(groups.slug, groupSlug))
        .limit(1);
      if (rows[0]) return rows[0].id;
    }
    if (groupName) {
      const normalized = normalizeName(groupName);
      const conditions = teamId
        ? and(like(sql`lower(${groups.name})`, normalized), eq(groups.teamId, teamId))
        : like(sql`lower(${groups.name})`, normalized);
      const rows = await db
        .select({ id: groups.id })
        .from(groups)
        .where(conditions)
        .limit(1);
      if (rows[0]) return rows[0].id;
      warnings.push(`Unknown group "${groupName}" - assignment skipped.`);
    }
    return null;
  }

  async function resolveCategoryId(
    categorySlug: string | undefined,
    warnings: string[],
  ): Promise<number | null> {
    if (!categorySlug) return null;
    const rows = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, categorySlug))
      .limit(1);
    if (!rows[0]) {
      warnings.push(`Unknown category "${categorySlug}" - assignment skipped.`);
      return null;
    }
    return rows[0].id;
  }

  async function findPersonIdentity(sourceSystem: string, externalId: string) {
    const rows = await db
      .select({ id: people.id })
      .from(people)
      .where(
        and(eq(people.sourceSystem, sourceSystem), eq(people.externalId, externalId)),
      )
      .limit(1);
    return rows[0]?.id ?? null;
  }

  function buildIdempotencyKey(input: WebhookPersonPayload): string {
    // Prefer the provider's event id when supplied so retries with changed
    // payloads still count as duplicates; otherwise fall back to a content
    // hash of the whole delivery.
    if (input.eventId) {
      return createIdempotencyKey(input.source, `event:${input.eventId}`, '');
    }
    return createIdempotencyKey(input.source, input.externalId, input.data);
  }

  async function hasProcessed(idempotencyKey: string): Promise<boolean> {
    const rows = await db
      .select({ status: webhookEvents.status })
      .from(webhookEvents)
      .where(eq(webhookEvents.idempotencyKey, idempotencyKey))
      .limit(1);
    return rows[0]?.status === 'processed';
  }

  async function recordEvent(
    input: WebhookPersonPayload,
    idempotencyKey: string,
    status: 'processed' | 'failed',
    error?: string,
  ) {
    try {
      await db.insert(webhookEvents).values({
        source: input.source,
        eventType: input.eventType,
        externalId: input.externalId ?? null,
        idempotencyKey,
        payload: JSON.stringify(input),
        status,
        processedAt: status === 'processed' ? new Date().toISOString() : null,
        error: error ?? null,
      });
    } catch (insertError) {
      // Recording the event must never mask the primary outcome.
      logger.error({ err: insertError }, 'Failed to record webhook event');
    }
  }

  /**
   * Single-row mutations only (spec sections 26-27): each handler issues one
   * atomic UPDATE/INSERT on the person row; audit + event-log writes are
   * best-effort by design so logging failures can never mask the sync
   * outcome. Duplicate concurrent creates are guarded by the composite
   * unique index on (source_system, external_id).
   */
  async function processPersonWebhook(
    input: WebhookPersonPayload,
  ): Promise<WebhookProcessingResult> {
    const idempotencyKey = buildIdempotencyKey(input);
    const warnings: string[] = [];

    const alreadyProcessed = await hasProcessed(idempotencyKey);
    if (alreadyProcessed) {
      logger.info(
        { source: input.source, externalId: input.externalId, eventId: input.eventId },
        'Duplicate webhook payload ignored',
      );
      return { duplicate: true, person: null, warnings };
    }

    try {
      let result: WebhookProcessingResult;
      if (UPSERT_EVENTS.has(input.eventType)) {
        result = await handleUpsert(input, warnings, idempotencyKey);
      } else {
        result = await handleTargetedEvent(input, warnings, idempotencyKey);
      }
      await recordEvent(input, idempotencyKey, 'processed');
      return result;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Webhook processing failed';
      await recordEvent(input, idempotencyKey, 'failed', message);
      throw error;
    }
  }

  async function handleUpsert(
    input: WebhookPersonPayload,
    warnings: string[],
    _idempotencyKey: string,
  ): Promise<WebhookProcessingResult> {
    const teamId = await resolveTeam(
      input.data.teamSlug,
      input.data.teamName,
      warnings,
    );
    const groupId = await resolveGroup(
      input.data.groupSlug,
      input.data.groupName,
      teamId,
      warnings,
    );
    const categoryId = await resolveCategoryId(input.data.categorySlug, warnings);

    const personInput: CreatePersonInput = {
      // Required for upsert events - enforced by the schema's superRefine.
      firstName: input.data.firstName as string,
      lastName: input.data.lastName ?? '',
      role: input.data.role ?? null,
      bio: input.data.bio ?? null,
      photoUrl: input.data.photoUrl ?? null,
      linkedinUrl: input.data.linkedinUrl ?? null,
      teamId,
      groupId,
      categoryId,
      isLead: false,
      isActive: true,
      displayOrder: 0,
      sourceSystem: input.source,
      startDate: parseDate(input.data.startDate),
      expectedEndDate: parseDate(input.data.expectedEndDate),
      completionDate: parseDate(input.data.completionDate),
      lastSyncedAt: new Date().toISOString(),
    };

    const actor = `webhook:${input.source}`;
    const person = input.externalId
      ? await peopleService.upsertByExternalId(
          input.externalId,
          personInput,
          actor,
          input.source,
        )
      : await peopleService.create(personInput, actor);

    return { duplicate: false, person, warnings };
  }

  async function requireExistingPerson(
    input: WebhookPersonPayload,
  ): Promise<number> {
    if (!input.externalId) {
      throw new AppError(
        `${input.eventType} requires externalId (sourceRecordId).`,
        400,
        ErrorCodes.BAD_REQUEST,
      );
    }
    const id = await findPersonIdentity(input.source, input.externalId);
    if (!id) {
      throw new AppError(
        `No TeamHub person matches ${input.source}/${input.externalId}.`,
        404,
        ErrorCodes.NOT_FOUND,
      );
    }
    return id;
  }

  async function applyUpdate(
    id: number,
    data: UpdatePersonInput,
    warnings: string[] = [],
  ): Promise<WebhookProcessingResult> {
    const person = await peopleService.update(id, data, 'webhook');
    return { duplicate: false, person, warnings };
  }

  async function handleTargetedEvent(
    input: WebhookPersonPayload,
    warnings: string[],
    _idempotencyKey: string,
  ): Promise<WebhookProcessingResult> {
    switch (input.eventType) {
      case 'person.completed': {
        const id = await requireExistingPerson(input);
        const person = await peopleService.completeEngagement(
          id,
          {
            continues_with_bm: input.data.continuesWithBm ?? false,
            completion_date: input.data.completionDate,
          },
          `webhook:${input.source}`,
        );
        return { duplicate: false, person, warnings };
      }

      case 'person.deleted': {
        // Soft-deactivate rather than destroy: reversible and keeps history.
        const id = await requireExistingPerson(input);
        return applyUpdate(id, { isActive: false }, warnings);
      }

      case 'person.status_changed': {
        const id = await requireExistingPerson(input);
        const categoryId = await resolveCategoryId(
          input.data.categorySlug,
          warnings,
        );
        return applyUpdate(
          id,
          {
            categoryId,
            ...(input.data.role !== undefined ? { role: input.data.role ?? null } : {}),
          },
          warnings,
        );
      }

      case 'person.team_changed': {
        const id = await requireExistingPerson(input);
        const teamId = await resolveTeam(
          input.data.teamSlug,
          input.data.teamName,
          warnings,
        );
        return applyUpdate(id, { teamId, groupId: null }, warnings);
      }

      case 'person.group_changed': {
        const id = await requireExistingPerson(input);
        const currentRows = await db
          .select({ teamId: people.teamId })
          .from(people)
          .where(eq(people.id, id))
          .limit(1);
        const groupId = await resolveGroup(
          input.data.groupSlug,
          input.data.groupName,
          currentRows[0]?.teamId ?? null,
          warnings,
        );
        return applyUpdate(id, { groupId }, warnings);
      }

      case 'person.photo_updated': {
        const id = await requireExistingPerson(input);
        if (!input.data.photoUrl) {
          throw new AppError(
            'person.photo_updated requires data.photoUrl.',
            400,
            ErrorCodes.BAD_REQUEST,
          );
        }
        return applyUpdate(id, { photoUrl: input.data.photoUrl });
      }

      default:
        throw new AppError(
          `Unsupported webhook event type "${input.eventType}".`,
          400,
          ErrorCodes.BAD_REQUEST,
        );
    }
  }

  return { processPersonWebhook };
}

export type WebhooksService = ReturnType<typeof createWebhooksService>;
