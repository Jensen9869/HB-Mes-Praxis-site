import { eq } from 'drizzle-orm';
import { createDbClient, type DbHandle } from './client.js';
import { categories, groups, people, teams } from './schema/index.js';
import {
  universityRegions,
  universityCountries,
  universityPartners,
} from './schema/index.js';
import { getLogger } from '../shared/utils/logger.js';
import { SEED_CATEGORIES } from '../shared/constants/categories.js';
import { SEED_PEOPLE, SEED_TEAMS } from '../shared/constants/teams.js';
import {
  SEED_UNI_REGIONS,
  SEED_UNI_COUNTRIES,
  SEED_UNI_UNIVERSITIES,
} from '../shared/constants/universityPartners.js';

const logger = getLogger();

async function upsertCategories(db: DbHandle['db']) {
  for (const category of SEED_CATEGORIES) {
    const existing = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, category.slug))
      .limit(1);
    if (existing[0]) {
      await db
        .update(categories)
        .set({
          name: category.name,
          tagline: category.tagline,
          description: category.description,
          isPublic: category.isPublic,
          displayOrder: category.displayOrder,
        })
        .where(eq(categories.id, existing[0].id));
      logger.info({ slug: category.slug }, 'Updated category');
    } else {
      await db.insert(categories).values(category);
      logger.info({ slug: category.slug }, 'Seeded category');
    }
  }
}

async function upsertTeamsAndGroups(db: DbHandle['db']) {
  for (const team of SEED_TEAMS) {
    const existingTeam = await db
      .select({ id: teams.id })
      .from(teams)
      .where(eq(teams.slug, team.slug))
      .limit(1);

    let teamId: number;
    if (existingTeam[0]) {
      teamId = existingTeam[0].id;
      await db
        .update(teams)
        .set({
          name: team.name,
          description: team.description,
          photo: team.photo,
          capabilities: JSON.stringify(team.capabilities),
          displayOrder: team.displayOrder,
          isActive: true,
        })
        .where(eq(teams.id, teamId));
      logger.info({ slug: team.slug }, 'Updated team');
    } else {
      const inserted = await db
        .insert(teams)
        .values({
          name: team.name,
          slug: team.slug,
          description: team.description,
          photo: team.photo,
          capabilities: JSON.stringify(team.capabilities),
          displayOrder: team.displayOrder,
        })
        .returning();
      teamId = inserted[0]!.id;
      logger.info({ slug: team.slug }, 'Seeded team');
    }

    for (const group of team.groups) {
      const existingGroup = await db
        .select({ id: groups.id })
        .from(groups)
        .where(eq(groups.slug, group.slug))
        .limit(1);
      if (existingGroup[0]) {
        await db
          .update(groups)
          .set({
            teamId,
            name: group.name,
            description: group.description,
            displayOrder: group.displayOrder,
            isActive: true,
          })
          .where(eq(groups.id, existingGroup[0].id));
        logger.info({ slug: group.slug }, 'Updated group');
      } else {
        await db.insert(groups).values({
          teamId,
          name: group.name,
          slug: group.slug,
          description: group.description,
          displayOrder: group.displayOrder,
        });
        logger.info({ slug: group.slug }, 'Seeded group');
      }
    }
  }
}

async function upsertPeople(db: DbHandle['db']) {
  for (const member of SEED_PEOPLE) {
    const team = await db
      .select({ id: teams.id })
      .from(teams)
      .where(eq(teams.slug, member.teamSlug))
      .limit(1);
    const teamId = team[0]?.id;
    if (!teamId) {
      logger.warn({ teamSlug: member.teamSlug }, 'Team not found; skipping member');
      continue;
    }

    let groupId: number | null = null;
    if (member.groupSlug) {
      const group = await db
        .select({ id: groups.id })
        .from(groups)
        .where(eq(groups.slug, member.groupSlug))
        .limit(1);
      groupId = group[0]?.id ?? null;
    }

    const category = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, member.categorySlug))
      .limit(1);
    const categoryId = category[0]?.id ?? null;

    const matchSlug = member.matchSlug ?? member.slug;
    const existing = await db
      .select({ id: people.id })
      .from(people)
      .where(eq(people.slug, matchSlug))
      .limit(1);

    if (existing[0]) {
      await db
        .update(people)
        .set({
          firstName: member.firstName,
          lastName: member.lastName,
          slug: member.slug,
          teamId,
          groupId,
          categoryId,
          role: member.role,
          bio: member.bio,
          photoUrl: member.photoUrl,
          linkedinUrl: member.linkedinUrl,
          isLead: member.isLead,
          isActive: true,
          displayOrder: member.displayOrder,
        })
        .where(eq(people.id, existing[0].id));
      logger.info({ slug: member.slug }, 'Updated person');
    } else {
      await db.insert(people).values({
        firstName: member.firstName,
        lastName: member.lastName,
        slug: member.slug,
        teamId,
        groupId,
        categoryId,
        role: member.role,
        bio: member.bio,
        photoUrl: member.photoUrl,
        linkedinUrl: member.linkedinUrl,
        isLead: member.isLead,
        isActive: true,
        displayOrder: member.displayOrder,
      });
      logger.info({ slug: member.slug }, 'Seeded person');
    }
  }
}

async function assignProjectLeads(db: DbHandle['db']) {
  for (const team of SEED_TEAMS) {
    if (!team.projectLeadSlug) {
      continue;
    }
    const lead = await db
      .select({ id: people.id })
      .from(people)
      .where(eq(people.slug, team.projectLeadSlug))
      .limit(1);
    if (!lead[0]) {
      logger.warn(
        { slug: team.projectLeadSlug },
        'Project lead person not found; skipping assignment',
      );
      continue;
    }
    await db
      .update(teams)
      .set({ projectLeadId: lead[0].id })
      .where(eq(teams.slug, team.slug));
  }
}

// ── University Partners ──────────────────────────────────────────────

async function upsertUniversityRegions(db: DbHandle['db']) {
  for (const region of SEED_UNI_REGIONS) {
    const existing = await db
      .select({ id: universityRegions.id })
      .from(universityRegions)
      .where(eq(universityRegions.slug, region.slug))
      .limit(1);
    if (existing[0]) {
      await db
        .update(universityRegions)
        .set({
          name: region.name,
          description: region.description,
          displayOrder: region.displayOrder,
          isActive: region.isActive,
          publicVisible: region.publicVisible,
        })
        .where(eq(universityRegions.id, existing[0].id));
      logger.info({ slug: region.slug }, 'Updated university region');
    } else {
      await db.insert(universityRegions).values({
        name: region.name,
        slug: region.slug,
        description: region.description,
        displayOrder: region.displayOrder,
        isActive: region.isActive,
        publicVisible: region.publicVisible,
      });
      logger.info({ slug: region.slug }, 'Seeded university region');
    }
  }
}

async function upsertUniversityCountries(db: DbHandle['db']) {
  for (const country of SEED_UNI_COUNTRIES) {
    const region = await db
      .select({ id: universityRegions.id })
      .from(universityRegions)
      .where(eq(universityRegions.slug, country.regionSlug))
      .limit(1);
    if (!region[0]) {
      logger.warn({ regionSlug: country.regionSlug }, 'Region not found; skipping country');
      continue;
    }
    const regionId = region[0].id;

    const existing = await db
      .select({ id: universityCountries.id })
      .from(universityCountries)
      .where(eq(universityCountries.slug, country.slug))
      .limit(1);
    if (existing[0]) {
      await db
        .update(universityCountries)
        .set({
          regionId,
          name: country.name,
          iso2: country.iso2,
          iso3: country.iso3,
          description: country.description,
          displayOrder: country.displayOrder,
          isActive: country.isActive,
          publicVisible: country.publicVisible,
        })
        .where(eq(universityCountries.id, existing[0].id));
      logger.info({ slug: country.slug }, 'Updated university country');
    } else {
      await db.insert(universityCountries).values({
        regionId,
        name: country.name,
        slug: country.slug,
        iso2: country.iso2,
        iso3: country.iso3,
        description: country.description,
        displayOrder: country.displayOrder,
        isActive: country.isActive,
        publicVisible: country.publicVisible,
      });
      logger.info({ slug: country.slug }, 'Seeded university country');
    }
  }
}

async function upsertUniversityPartners(db: DbHandle['db']) {
  for (const uni of SEED_UNI_UNIVERSITIES) {
    const country = await db
      .select({ id: universityCountries.id })
      .from(universityCountries)
      .where(eq(universityCountries.slug, uni.countrySlug))
      .limit(1);
    if (!country[0]) {
      logger.warn({ countrySlug: uni.countrySlug }, 'Country not found; skipping university');
      continue;
    }
    const countryId = country[0].id;

    const existing = await db
      .select({ id: universityPartners.id })
      .from(universityPartners)
      .where(eq(universityPartners.slug, uni.slug))
      .limit(1);
    if (existing[0]) {
      await db
        .update(universityPartners)
        .set({
          countryId,
          name: uni.name,
          logoUrl: uni.logoUrl,
          websiteUrl: uni.websiteUrl,
          description: uni.description,
          studentCount: uni.studentCount,
          partnershipStatus: uni.partnershipStatus,
          partnershipStartDate: uni.partnershipStartDate,
          partnershipEndDate: uni.partnershipEndDate ?? null,
          displayOrder: uni.displayOrder,
          isActive: uni.isActive,
          publicVisible: uni.publicVisible,
        })
        .where(eq(universityPartners.id, existing[0].id));
      logger.info({ slug: uni.slug }, 'Updated university partner');
    } else {
      await db.insert(universityPartners).values({
        countryId,
        name: uni.name,
        slug: uni.slug,
        logoUrl: uni.logoUrl,
        websiteUrl: uni.websiteUrl,
        description: uni.description,
        studentCount: uni.studentCount,
        partnershipStatus: uni.partnershipStatus,
        partnershipStartDate: uni.partnershipStartDate,
        partnershipEndDate: uni.partnershipEndDate ?? null,
        displayOrder: uni.displayOrder,
        isActive: uni.isActive,
        publicVisible: uni.publicVisible,
      });
      logger.info({ slug: uni.slug }, 'Seeded university partner');
    }
  }
}

async function main() {
  const handle = createDbClient();
  try {
    logger.info('Starting BM TeamHub seed...');
    await upsertCategories(handle.db);
    await upsertTeamsAndGroups(handle.db);
    await upsertPeople(handle.db);
    await assignProjectLeads(handle.db);
    await upsertUniversityRegions(handle.db);
    await upsertUniversityCountries(handle.db);
    await upsertUniversityPartners(handle.db);
    logger.info('Seed complete.');
  } finally {
    handle.sqlite.close();
  }
}

main().catch((error) => {
  logger.fatal({ err: error }, 'Seed failed');
  process.exit(1);
});