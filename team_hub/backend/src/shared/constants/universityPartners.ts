/**
 * University Partner seed data for `npm run db:seed`.
 *
 * Mirrors the frontend mock data (universityPartnerSeedData.ts) but uses
 * backend schema column names (camelCase). Stats (country_count,
 * university_count, student_count) are computed at runtime by the repository
 * layer and are NOT stored here.
 */

export interface SeedRegion {
  name: string;
  slug: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
  publicVisible: boolean;
}

export interface SeedCountry {
  regionSlug: string;
  name: string;
  slug: string;
  iso2: string;
  iso3: string;
  description: string;
  displayOrder: number;
  isActive: boolean;
  publicVisible: boolean;
}

export interface SeedUniversity {
  countrySlug: string;
  name: string;
  slug: string;
  logoUrl: string;
  websiteUrl: string;
  description: string;
  studentCount: number;
  partnershipStatus: string;
  partnershipStartDate: string;
  partnershipEndDate: string | null;
  displayOrder: number;
  isActive: boolean;
  publicVisible: boolean;
}

export const SEED_UNI_REGIONS: SeedRegion[] = [
  {
    name: 'Africa',
    slug: 'africa',
    description: 'Academic collaborations and university partnerships across the African continent.',
    displayOrder: 1,
    isActive: true,
    publicVisible: true,
  },
  {
    name: 'Europe',
    slug: 'europe',
    description: 'Research partnerships, student exchange initiatives, and technological alliances across European institutions.',
    displayOrder: 2,
    isActive: true,
    publicVisible: true,
  },
  {
    name: 'North America',
    slug: 'north-america',
    description: 'Innovation hubs, collegiate partnerships, and engineering research hubs across the United States and Canada.',
    displayOrder: 3,
    isActive: true,
    publicVisible: true,
  },
  {
    name: 'Asia-Pacific',
    slug: 'asia-pacific',
    description: 'Premier university alliances, engineering faculties, and technological institutes across the APAC region.',
    displayOrder: 4,
    isActive: true,
    publicVisible: true,
  },
];

export const SEED_UNI_COUNTRIES: SeedCountry[] = [
  // Africa
  { regionSlug: 'africa', name: 'Botswana', slug: 'botswana', iso2: 'BW', iso3: 'BWA', description: 'Leading higher education institutions in Botswana.', displayOrder: 1, isActive: true, publicVisible: true },
  { regionSlug: 'africa', name: 'South Africa', slug: 'south-africa', iso2: 'ZA', iso3: 'ZAF', description: 'Premier universities and technological faculties across South Africa.', displayOrder: 2, isActive: true, publicVisible: true },
  { regionSlug: 'africa', name: 'Kenya', slug: 'kenya', iso2: 'KE', iso3: 'KEN', description: 'Pioneering institutions in East Africa.', displayOrder: 3, isActive: true, publicVisible: true },
  { regionSlug: 'africa', name: 'Nigeria', slug: 'nigeria', iso2: 'NG', iso3: 'NGA', description: 'Comprehensive collegiate and polytechnic partner universities in West Africa.', displayOrder: 4, isActive: true, publicVisible: true },
  { regionSlug: 'africa', name: 'Ghana', slug: 'ghana', iso2: 'GH', iso3: 'GHA', description: 'Top-tier academic institutions in Ghana.', displayOrder: 5, isActive: true, publicVisible: true },
  // Europe
  { regionSlug: 'europe', name: 'United Kingdom', slug: 'united-kingdom', iso2: 'GB', iso3: 'GBR', description: 'World-renowned research universities and colleges in the UK.', displayOrder: 1, isActive: true, publicVisible: true },
  { regionSlug: 'europe', name: 'Germany', slug: 'germany', iso2: 'DE', iso3: 'DEU', description: 'Leading technical universities and engineering institutions.', displayOrder: 2, isActive: true, publicVisible: true },
  // North America
  { regionSlug: 'north-america', name: 'United States', slug: 'united-states', iso2: 'US', iso3: 'USA', description: 'Ivy League, technological and state universities across the US.', displayOrder: 1, isActive: true, publicVisible: true },
  { regionSlug: 'north-america', name: 'Canada', slug: 'canada', iso2: 'CA', iso3: 'CAN', description: 'Leading research and polytechnic universities in Canada.', displayOrder: 2, isActive: true, publicVisible: true },
  // Asia-Pacific
  { regionSlug: 'asia-pacific', name: 'Singapore', slug: 'singapore', iso2: 'SG', iso3: 'SGP', description: 'Global benchmark institutions in science, business and technology.', displayOrder: 1, isActive: true, publicVisible: true },
  { regionSlug: 'asia-pacific', name: 'Australia', slug: 'australia', iso2: 'AU', iso3: 'AUS', description: 'Group of Eight and leading polytechnic universities in Australia.', displayOrder: 2, isActive: true, publicVisible: true },
];

export const SEED_UNI_UNIVERSITIES: SeedUniversity[] = [
  // Botswana
  { countrySlug: 'botswana', name: 'University of Botswana', slug: 'university-of-botswana', logoUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://www.ub.bw', description: 'The premier national institution of higher learning in Botswana, offering comprehensive programs across sciences, humanities, and business.', studentCount: 18500, partnershipStatus: 'active', partnershipStartDate: '2024-03-01', partnershipEndDate: null, displayOrder: 1, isActive: true, publicVisible: true },
  { countrySlug: 'botswana', name: 'Botho University', slug: 'botho-university', logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://bothouniversity.com', description: 'A dynamic multi-disciplinary university focused on computing, engineering, and digital entrepreneurship.', studentCount: 6200, partnershipStatus: 'active', partnershipStartDate: '2024-06-15', partnershipEndDate: null, displayOrder: 2, isActive: true, publicVisible: true },
  { countrySlug: 'botswana', name: 'BA ISAGO University', slug: 'ba-isago-university', logoUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://www.baisago.ac.bw', description: 'Leading private university specializing in commerce, law, built environment, and educational leadership.', studentCount: 4800, partnershipStatus: 'active', partnershipStartDate: '2024-09-01', partnershipEndDate: null, displayOrder: 3, isActive: true, publicVisible: true },
  // South Africa
  { countrySlug: 'south-africa', name: 'University of Cape Town', slug: 'university-of-cape-town', logoUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://www.uct.ac.za', description: "Africa's top-ranked public research university known for academic excellence and innovation.", studentCount: 29000, partnershipStatus: 'active', partnershipStartDate: '2023-11-01', partnershipEndDate: null, displayOrder: 1, isActive: true, publicVisible: true },
  { countrySlug: 'south-africa', name: 'University of the Witwatersrand', slug: 'university-of-the-witwatersrand', logoUrl: 'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://www.wits.ac.za', description: 'Internationally recognized research intensive institution in Johannesburg.', studentCount: 41000, partnershipStatus: 'active', partnershipStartDate: '2024-01-10', partnershipEndDate: null, displayOrder: 2, isActive: true, publicVisible: true },
  { countrySlug: 'south-africa', name: 'Stellenbosch University', slug: 'stellenbosch-university', logoUrl: 'https://images.unsplash.com/photo-1576495199011-eb94736d05d6?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://www.sun.ac.za', description: 'Renowned for world-class research, agricultural innovation, and engineering leadership.', studentCount: 32500, partnershipStatus: 'active', partnershipStartDate: '2024-04-01', partnershipEndDate: null, displayOrder: 3, isActive: true, publicVisible: true },
  // Kenya
  { countrySlug: 'kenya', name: 'University of Nairobi', slug: 'university-of-nairobi', logoUrl: 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://www.uonbi.ac.ke', description: 'Pioneering university in East Africa with leading programs in medicine, technology, and governance.', studentCount: 84000, partnershipStatus: 'active', partnershipStartDate: '2024-02-01', partnershipEndDate: null, displayOrder: 1, isActive: true, publicVisible: true },
  { countrySlug: 'kenya', name: 'Strathmore University', slug: 'strathmore-university', logoUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://strathmore.edu', description: 'Premier private university known for computing, finance, law, and business ethics.', studentCount: 9500, partnershipStatus: 'active', partnershipStartDate: '2024-05-15', partnershipEndDate: null, displayOrder: 2, isActive: true, publicVisible: true },
  // Nigeria
  { countrySlug: 'nigeria', name: 'University of Lagos', slug: 'university-of-lagos', logoUrl: 'https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://unilag.edu.ng', description: "A university of first choice and the nation's pride located in the commercial capital of Nigeria.", studentCount: 57000, partnershipStatus: 'active', partnershipStartDate: '2024-03-10', partnershipEndDate: null, displayOrder: 1, isActive: true, publicVisible: true },
  // Ghana
  { countrySlug: 'ghana', name: 'University of Ghana', slug: 'university-of-ghana', logoUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://www.ug.edu.gh', description: 'The oldest and largest of all Ghanaian universities and university colleges.', studentCount: 38000, partnershipStatus: 'active', partnershipStartDate: '2024-04-15', partnershipEndDate: null, displayOrder: 1, isActive: true, publicVisible: true },
  // United Kingdom
  { countrySlug: 'united-kingdom', name: 'University of Oxford', slug: 'university-of-oxford', logoUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://www.ox.ac.uk', description: 'Collegiate research university in Oxford, England, with global acclaim.', studentCount: 26000, partnershipStatus: 'active', partnershipStartDate: '2023-09-01', partnershipEndDate: null, displayOrder: 1, isActive: true, publicVisible: true },
  { countrySlug: 'united-kingdom', name: 'Imperial College London', slug: 'imperial-college-london', logoUrl: 'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://www.imperial.ac.uk', description: 'Global benchmark for STEM education, biomedical discovery, and tech enterprise.', studentCount: 22000, partnershipStatus: 'active', partnershipStartDate: '2023-10-15', partnershipEndDate: null, displayOrder: 2, isActive: true, publicVisible: true },
  // Germany
  { countrySlug: 'germany', name: 'Technical University of Munich', slug: 'technical-university-of-munich', logoUrl: 'https://images.unsplash.com/photo-1576495199011-eb94736d05d6?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://www.tum.de', description: 'Leading European technical university known for engineering and applied sciences.', studentCount: 50000, partnershipStatus: 'active', partnershipStartDate: '2024-01-01', partnershipEndDate: null, displayOrder: 1, isActive: true, publicVisible: true },
  // United States
  { countrySlug: 'united-states', name: 'Massachusetts Institute of Technology', slug: 'mit', logoUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://www.mit.edu', description: 'World-renowned private research university in Cambridge, Massachusetts.', studentCount: 11900, partnershipStatus: 'active', partnershipStartDate: '2023-08-01', partnershipEndDate: null, displayOrder: 1, isActive: true, publicVisible: true },
  { countrySlug: 'united-states', name: 'Stanford University', slug: 'stanford-university', logoUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://www.stanford.edu', description: 'Silicon Valley research leader driving AI, computer science, and venture innovation.', studentCount: 17000, partnershipStatus: 'active', partnershipStartDate: '2023-09-15', partnershipEndDate: null, displayOrder: 2, isActive: true, publicVisible: true },
  // Canada
  { countrySlug: 'canada', name: 'University of Toronto', slug: 'university-of-toronto', logoUrl: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://www.utoronto.ca', description: "Canada's leading research institution recognized globally for machine learning and medicine.", studentCount: 97000, partnershipStatus: 'active', partnershipStartDate: '2024-02-15', partnershipEndDate: null, displayOrder: 1, isActive: true, publicVisible: true },
  // Singapore
  { countrySlug: 'singapore', name: 'National University of Singapore', slug: 'national-university-of-singapore', logoUrl: 'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://www.nus.edu.sg', description: 'Flagship university of Singapore offering a global approach to education and research.', studentCount: 32000, partnershipStatus: 'active', partnershipStartDate: '2024-01-15', partnershipEndDate: null, displayOrder: 1, isActive: true, publicVisible: true },
  // Australia
  { countrySlug: 'australia', name: 'University of Melbourne', slug: 'university-of-melbourne', logoUrl: 'https://images.unsplash.com/photo-1576495199011-eb94736d05d6?w=200&auto=format&fit=crop&q=80', websiteUrl: 'https://www.unimelb.edu.au', description: "Australia's number one university and world leader in research and education.", studentCount: 52000, partnershipStatus: 'active', partnershipStartDate: '2024-03-01', partnershipEndDate: null, displayOrder: 1, isActive: true, publicVisible: true },
];
