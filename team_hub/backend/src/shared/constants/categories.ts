export const CATEGORY_SLUGS = {
  ASSOCIATES: 'associates',
  ALUMNI: 'alumni',
  PARTNERS: 'partners',
  FOUNDERS: 'founders',
  EMPLOYEES: 'employees',
} as const;

export interface SeedCategory {
  name: string;
  slug: string;
  tagline: string | null;
  description: string;
  isPublic: boolean;
  displayOrder: number;
}

export const SEED_CATEGORIES: SeedCategory[] = [
  {
    name: 'BM Associates',
    slug: CATEGORY_SLUGS.ASSOCIATES,
    tagline: 'Active Technical & Strategic Contributors',
    description:
      'Active contributors, developers, designers, and specialists executing core operations across BirthdayMessaging.',
    isPublic: true,
    displayOrder: 1,
  },
  {
    name: 'BM Alumni',
    slug: CATEGORY_SLUGS.ALUMNI,
    tagline: 'Honored Former Contributors & Builders',
    description:
      'Honored past members whose engineering, leadership, and vision contributed to the foundational milestones of BirthdayMessaging.',
    isPublic: true,
    displayOrder: 2,
  },
  {
    name: 'BM Partners',
    slug: CATEGORY_SLUGS.PARTNERS,
    tagline: 'Strategic Alliances & Enterprise Collaborators',
    description:
      'Key organizational collaborators, strategic alliances, and enterprise partners advancing collective capabilities.',
    isPublic: true,
    displayOrder: 3,
  },
  {
    name: 'BM Founders',
    slug: CATEGORY_SLUGS.FOUNDERS,
    tagline: 'Pioneering Creators & Visionaries',
    description:
      'The early creators and visionary leaders who established BirthdayMessaging and set our organizational standards.',
    isPublic: true,
    displayOrder: 4,
  },
  {
    name: 'BM Employees',
    slug: CATEGORY_SLUGS.EMPLOYEES,
    tagline: 'Internal Employee Registry',
    description: 'Provisioned internal category for future employee record migration.',
    isPublic: false,
    displayOrder: 5,
  },
];