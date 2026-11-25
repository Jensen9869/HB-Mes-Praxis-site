import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { networkInterfaces } from 'os';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable('x-powered-by');
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ==========================================
// Security Headers (defense in depth)
// ==========================================
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  );
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  next();
});

// ==========================================
// In-Memory Production Data Store & Seed
// ==========================================

interface TeamRecord {
  id: string;
  name: string;
  slug: string;
  description: string;
  photo_url: string;
  project_lead_id?: string;
  project_lead_name?: string;
  capabilities: string[];
  display_order: number;
  is_active: boolean;
}

interface GroupRecord {
  id: string;
  team_id: string;
  name: string;
  slug: string;
  description: string;
  display_order: number;
  is_active: boolean;
}

interface PersonRecord {
  id: string;
  first_name: string;
  last_name: string;
  slug: string;
  team_id: string;
  group_id: string;
  role: string;
  bio: string;
  photo_url: string;
  linkedin_url?: string;
  category: 'associates' | 'alumni' | 'partners' | 'founders' | 'employees';
  is_lead?: boolean;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

interface CategoryRecord {
  id: string;
  key: 'associates' | 'alumni' | 'partners' | 'founders' | 'employees';
  name: string;
  slug: string;
  tagline: string;
  description: string;
  public_visibility: boolean;
}

// Initial Seed Data
const initialTeams: TeamRecord[] = [
  {
    id: 'team-webdev',
    name: 'Web Development',
    slug: 'web-development',
    description: 'Engineering scalable web platforms, high-performance user interfaces, and robust cloud services for BirthdayMessaging.',
    photo_url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
    project_lead_name: 'Tanki Rapulungoane',
    capabilities: ['Frontend Architecture', 'Cloud Services', 'API Design', 'Performance Optimization', 'DevOps & CI/CD'],
    display_order: 1,
    is_active: true,
  },
  {
    id: 'team-ma',
    name: 'Mergers & Acquisitions',
    slug: 'mergers-and-acquisitions',
    description: 'Driving strategic partnerships, valuation modeling, enterprise expansion, and corporate development initiatives.',
    photo_url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    project_lead_name: 'Elena Rostova',
    capabilities: ['Corporate Strategy', 'Due Diligence', 'Financial Modeling', 'Strategic Alliances', 'Integration Planning'],
    display_order: 2,
    is_active: true,
  },
  {
    id: 'team-blueprint',
    name: 'BM Blueprint',
    slug: 'bm-blueprint',
    description: 'Architecting product blueprints, strategic operational frameworks, organizational systems, and scalable methodology.',
    photo_url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
    project_lead_name: 'Arthur Pendelton',
    capabilities: ['Systems Architecture', 'Operational Frameworks', 'Methodology', 'Scalability Roadmaps'],
    display_order: 3,
    is_active: true,
  },
  {
    id: 'team-cybersec',
    name: 'Cyber Security',
    slug: 'cyber-security',
    description: 'Safeguarding infrastructure, data integrity, compliance governance, threat intelligence, and zero-trust security postures.',
    photo_url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
    project_lead_name: 'David Kalu',
    capabilities: ['Threat Intelligence', 'Zero Trust Architecture', 'Compliance & Governance', 'Cloud Security', 'Vulnerability Research'],
    display_order: 4,
    is_active: true,
  },
  {
    id: 'team-ether',
    name: 'Ether',
    slug: 'ether',
    description: 'Pioneering frontier technologies, distributed computing paradigms, and next-generation messaging infrastructure.',
    photo_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    project_lead_name: 'Viktor Novak',
    capabilities: ['Distributed Systems', 'Cloud Protocols', 'Frontier Tech', 'Real-Time Infrastructure'],
    display_order: 5,
    is_active: true,
  },
  {
    id: 'team-hr',
    name: 'HR',
    slug: 'hr',
    description: 'Cultivating talent acquisition, organizational health, leadership progression, and people excellence across BirthdayMessaging.',
    photo_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1200&q=80',
    project_lead_name: 'Edgar',
    capabilities: ['Talent Acquisition', 'People Operations', 'Organizational Development', 'Leadership Training'],
    display_order: 6,
    is_active: true,
  },
  {
    id: 'team-em',
    name: 'BirthdayMessaging EM',
    slug: 'birthdaymessaging-em',
    description: 'Powering targeted engagement, event-driven messaging delivery, and enterprise communications.',
    photo_url: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80',
    project_lead_name: 'Claire Beauchamp',
    capabilities: ['Enterprise Delivery', 'Event Streaming', 'Engagement Analytics', 'High-Throughput Routing'],
    display_order: 7,
    is_active: true,
  },
  {
    id: 'team-fb',
    name: 'BirthdayMessaging FB',
    slug: 'birthdaymessaging-fb',
    description: 'Managing consumer feedback loops, feature prioritization, customer sentiment, and community messaging channels.',
    photo_url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80',
    project_lead_name: 'Jordan Miller',
    capabilities: ['Customer Intelligence', 'Feedback Loops', 'Community Channels', 'Feature Analytics'],
    display_order: 8,
    is_active: true,
  },
  {
    id: 'team-crm',
    name: 'Connect CRM',
    slug: 'connect-crm',
    description: 'Architecting intelligent customer relationship management, lifecycle automations, and enterprise pipeline integrations.',
    photo_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
    project_lead_name: 'Alicia Torres',
    capabilities: ['Pipeline Automation', 'Lifecycle Analytics', 'API Integrations', 'Customer Data Platform'],
    display_order: 9,
    is_active: true,
  },
];

const initialGroups: GroupRecord[] = [
  // Web Development Groups
  {
    id: 'group-webdev-a',
    team_id: 'team-webdev',
    name: 'Group A',
    slug: 'group-a',
    description: 'Core backend architecture, cloud services, and platform integrations.',
    display_order: 1,
    is_active: true,
  },
  {
    id: 'group-webdev-b',
    team_id: 'team-webdev',
    name: 'Group B',
    slug: 'group-b',
    description: 'Client frontend development, responsive UI engineering, and design system implementation.',
    display_order: 2,
    is_active: true,
  },
  // M&A Groups
  {
    id: 'group-ma-strategy',
    team_id: 'team-ma',
    name: 'Strategy Group',
    slug: 'strategy-group',
    description: 'Market analysis, valuation, and enterprise expansion strategy.',
    display_order: 1,
    is_active: true,
  },
  // Blueprint Groups
  {
    id: 'group-blueprint-framework',
    team_id: 'team-blueprint',
    name: 'Framework Architecture',
    slug: 'framework-architecture',
    description: 'Methodology standards, architectural guidelines, and scalability blueprints.',
    display_order: 1,
    is_active: true,
  },
  // Cyber Security Groups
  {
    id: 'group-cybersec-secops',
    team_id: 'team-cybersec',
    name: 'SecOps',
    slug: 'secops',
    description: 'Security operations, live threat mitigation, and infrastructure defense.',
    display_order: 1,
    is_active: true,
  },
  // HR Groups
  {
    id: 'group-hr-talent',
    team_id: 'team-hr',
    name: 'Talent Strategy',
    slug: 'talent-strategy',
    description: 'Global talent sourcing, onboarding, and leadership progression.',
    display_order: 1,
    is_active: true,
  },
];

const initialPeople: PersonRecord[] = [
  // Web Development Team Members (Exact members from specification)
  {
    id: 'person-tanki',
    first_name: 'Tanki',
    last_name: 'Rapulungoane',
    slug: 'tanki-rapulungoane',
    team_id: 'team-webdev',
    group_id: 'group-webdev-a',
    role: 'Project Lead & Senior Architect',
    bio: 'Project Lead for Web Development at BirthdayMessaging. Leads technical architecture, cloud infrastructure, and distributed systems engineering across the organization.',
    photo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    linkedin_url: 'https://www.linkedin.com/in/tanki-rapulungoane',
    category: 'associates',
    is_lead: true,
    is_active: true,
    display_order: 1,
    created_at: new Date('2024-01-15').toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'person-tsireletso',
    first_name: 'Tsireletso',
    last_name: 'Thatho',
    slug: 'tsireletso-thatho',
    team_id: 'team-webdev',
    group_id: 'group-webdev-b',
    role: 'Full-Stack Developer',
    bio: 'Full-Stack Developer focused on high-performance web applications, responsive user interfaces, and robust API design across BirthdayMessaging platforms.',
    photo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    linkedin_url: 'https://www.linkedin.com/in/tsireletso-thatho',
    category: 'associates',
    is_lead: false,
    is_active: true,
    display_order: 2,
    created_at: new Date('2024-02-01').toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'person-rohan',
    first_name: 'Rohan',
    last_name: 'Marsh',
    slug: 'rohan-marsh',
    team_id: 'team-webdev',
    group_id: 'group-webdev-a',
    role: 'Senior Systems Engineer',
    bio: 'Senior Systems Engineer dedicated to cloud automation, database performance tuning, and continuous integration workflows.',
    photo_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    linkedin_url: 'https://www.linkedin.com/in/rohan-marsh',
    category: 'associates',
    is_lead: false,
    is_active: true,
    display_order: 3,
    created_at: new Date('2024-02-10').toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'person-lineo',
    first_name: 'Lineo',
    last_name: 'M.',
    slug: 'lineo-m',
    team_id: 'team-webdev',
    group_id: 'group-webdev-b',
    role: 'Frontend UI/UX Engineer',
    bio: 'Frontend specialist engineering accessible design systems, fluid responsive interfaces, and modern React client architectures.',
    photo_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    linkedin_url: 'https://www.linkedin.com/in/lineo-m',
    category: 'associates',
    is_lead: false,
    is_active: true,
    display_order: 4,
    created_at: new Date('2024-02-15').toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'person-relebohile',
    first_name: 'Relebohile',
    last_name: 'K.',
    slug: 'relebohile-k',
    team_id: 'team-webdev',
    group_id: 'group-webdev-a',
    role: 'Backend Solutions Developer',
    bio: 'Backend developer architecting secure microservices, webhook pipelines, and data consistency models for enterprise workloads.',
    photo_url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80',
    linkedin_url: 'https://www.linkedin.com/in/relebohile-k',
    category: 'associates',
    is_lead: false,
    is_active: true,
    display_order: 5,
    created_at: new Date('2024-02-20').toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'person-tieia',
    first_name: 'Tieia',
    last_name: 'S.',
    slug: 'tieia-s',
    team_id: 'team-webdev',
    group_id: 'group-webdev-b',
    role: 'Quality Assurance & Full-Stack Specialist',
    bio: 'Quality Assurance and software engineer ensuring system reliability, automated regression testing, and resilient frontend releases.',
    photo_url: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
    linkedin_url: 'https://www.linkedin.com/in/tieia-s',
    category: 'associates',
    is_lead: false,
    is_active: true,
    display_order: 6,
    created_at: new Date('2024-02-25').toISOString(),
    updated_at: new Date().toISOString(),
  },

  // M&A and Leadership
  {
    id: 'person-elena',
    first_name: 'Elena',
    last_name: 'Rostova',
    slug: 'elena-rostova',
    team_id: 'team-ma',
    group_id: 'group-ma-strategy',
    role: 'Partner & Strategic Lead',
    bio: 'Directs strategic investments, partnership structures, and commercial growth opportunities across global communication sectors.',
    photo_url: 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=600&q=80',
    linkedin_url: 'https://www.linkedin.com/in/elena-rostova',
    category: 'partners',
    is_lead: true,
    is_active: true,
    display_order: 1,
    created_at: new Date('2023-11-10').toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'person-arthur',
    first_name: 'Arthur',
    last_name: 'Pendelton',
    slug: 'arthur-pendelton',
    team_id: 'team-blueprint',
    group_id: 'group-blueprint-framework',
    role: 'Founder & Chief Operating Architect',
    bio: 'Foundational leader driving organizational frameworks, methodology standards, and technical governance at BirthdayMessaging.',
    photo_url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=600&q=80',
    linkedin_url: 'https://www.linkedin.com/in/arthur-pendelton',
    category: 'founders',
    is_lead: true,
    is_active: true,
    display_order: 1,
    created_at: new Date('2023-01-01').toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'person-edgar',
    first_name: 'Edgar',
    last_name: 'Vance',
    slug: 'edgar-vance',
    team_id: 'team-hr',
    group_id: 'group-hr-talent',
    role: 'Head of People Operations & HR Lead',
    bio: 'Directs HR strategy, team synchronization, and enterprise HR/CRM workflow integrations across the BM TeamHub ecosystem.',
    photo_url: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80',
    linkedin_url: 'https://www.linkedin.com/in/edgar-vance',
    category: 'associates',
    is_lead: true,
    is_active: true,
    display_order: 1,
    created_at: new Date('2023-08-15').toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'person-david-kalu',
    first_name: 'David',
    last_name: 'Kalu',
    slug: 'david-kalu',
    team_id: 'team-cybersec',
    group_id: 'group-cybersec-secops',
    role: 'Lead Security Architect',
    bio: 'Oversees zero-trust cybersecurity operations, threat intelligence, cloud vulnerability assessments, and compliance governance.',
    photo_url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80',
    linkedin_url: 'https://www.linkedin.com/in/david-kalu',
    category: 'associates',
    is_lead: true,
    is_active: true,
    display_order: 1,
    created_at: new Date('2023-09-01').toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 'person-marcus',
    first_name: 'Marcus',
    last_name: 'Vance',
    slug: 'marcus-vance',
    team_id: 'team-ma',
    group_id: 'group-ma-strategy',
    role: 'Senior Financial Strategist (Alumni)',
    bio: 'Former financial strategist who spearheaded early valuation models and corporate development frameworks for BirthdayMessaging.',
    photo_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80',
    linkedin_url: 'https://www.linkedin.com/in/marcus-vance',
    category: 'alumni',
    is_lead: false,
    is_active: true,
    display_order: 2,
    created_at: new Date('2022-05-15').toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const initialCategories: CategoryRecord[] = [
  {
    id: 'cat-associates',
    key: 'associates',
    name: 'BM Associates',
    slug: 'associates',
    tagline: 'Active Technical & Strategic Contributors',
    description: 'Active contributors, developers, designers, and specialists executing core operations across BirthdayMessaging.',
    public_visibility: true,
  },
  {
    id: 'cat-alumni',
    key: 'alumni',
    name: 'BM Alumni',
    slug: 'alumni',
    tagline: 'Honored Former Contributors & Builders',
    description: 'Honored past members whose engineering, leadership, and vision contributed to the foundational milestones of BirthdayMessaging.',
    public_visibility: true,
  },
  {
    id: 'cat-partners',
    key: 'partners',
    name: 'BM Partners',
    slug: 'partners',
    tagline: 'Strategic Alliances & Enterprise Collaborators',
    description: 'Key organizational collaborators, strategic alliances, and enterprise partners advancing collective capabilities.',
    public_visibility: true,
  },
  {
    id: 'cat-founders',
    key: 'founders',
    name: 'BM Founders',
    slug: 'founders',
    tagline: 'Pioneering Creators & Visionaries',
    description: 'The early creators and visionary leaders who established BirthdayMessaging and set our organizational standards.',
    public_visibility: true,
  },
  {
    id: 'cat-employees',
    key: 'employees',
    name: 'BM Employees',
    slug: 'employees',
    tagline: 'Internal Employee Registry',
    description: 'Provisioned internal category for future employee record migration.',
    public_visibility: false, // Hidden from public view per specification
  },
];

// In-memory data store arrays
let teamsStore = [...initialTeams];
let groupsStore = [...initialGroups];
let peopleStore = [...initialPeople];
let categoriesStore = [...initialCategories];

// Helper: Enrich Person record with team & group names
function enrichPerson(p: PersonRecord) {
  const team = teamsStore.find((t) => t.id === p.team_id);
  const group = groupsStore.find((g) => g.id === p.group_id);
  const category = categoriesStore.find((c) => c.key === p.category);

  return {
    ...p,
    team_name: team?.name,
    team_slug: team?.slug,
    group_name: group?.name,
    group_slug: group?.slug,
    category_name: category?.name,
  };
}

// ==========================================
// API Routes: /api/v1/...
// ==========================================

// Health Check
app.get('/api/v1/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      system: 'BM TeamHub API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    },
  });
});

// Dashboard Stats
app.get('/api/v1/stats', (req: Request, res: Response) => {
  const stats = {
    totalTeams: teamsStore.filter((t) => t.is_active).length,
    totalGroups: groupsStore.filter((g) => g.is_active).length,
    totalPeople: peopleStore.length,
    totalAssociates: peopleStore.filter((p) => p.category === 'associates').length,
    totalAlumni: peopleStore.filter((p) => p.category === 'alumni').length,
    totalPartners: peopleStore.filter((p) => p.category === 'partners').length,
    totalFounders: peopleStore.filter((p) => p.category === 'founders').length,
    activeMembers: peopleStore.filter((p) => p.is_active).length,
  };
  res.json({ success: true, data: stats });
});

// 1. Teams Endpoints
app.get('/api/v1/teams', (req: Request, res: Response) => {
  const { is_active, search } = req.query;

  let results = [...teamsStore];

  if (is_active !== undefined) {
    const activeBool = is_active === 'true';
    results = results.filter((t) => t.is_active === activeBool);
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase();
    results = results.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.capabilities.some((c) => c.toLowerCase().includes(q))
    );
  }

  // Enrich with group and member counts
  const enriched = results
    .sort((a, b) => a.display_order - b.display_order)
    .map((team) => {
      const groupCount = groupsStore.filter((g) => g.team_id === team.id).length;
      const memberCount = peopleStore.filter((p) => p.team_id === team.id && p.is_active).length;
      return {
        ...team,
        group_count: groupCount,
        member_count: memberCount,
      };
    });

  res.json({ success: true, data: enriched });
});

app.get('/api/v1/teams/:slug', (req: Request, res: Response) => {
  const { slug } = req.params;
  const team = teamsStore.find((t) => t.slug === slug || t.id === slug);

  if (!team) {
    return res.status(404).json({ success: false, message: `Team not found: ${slug}` });
  }

  const teamGroups = groupsStore
    .filter((g) => g.team_id === team.id)
    .sort((a, b) => a.display_order - b.display_order);

  const teamMembers = peopleStore
    .filter((p) => p.team_id === team.id)
    .sort((a, b) => {
      if (a.is_lead && !b.is_lead) return -1;
      if (!a.is_lead && b.is_lead) return 1;
      return a.display_order - b.display_order;
    })
    .map(enrichPerson);

  const projectLead = teamMembers.find((m) => m.is_lead) || null;

  const teamDetail = {
    ...team,
    groups: teamGroups,
    members: teamMembers,
    project_lead: projectLead,
    group_count: teamGroups.length,
    member_count: teamMembers.length,
  };

  res.json({ success: true, data: teamDetail });
});

app.post('/api/v1/teams', (req: Request, res: Response) => {
  const { name, description, photo_url, capabilities, project_lead_name } = req.body;
  if (!name) {
    return res.status(400).json({ success: false, message: 'Team name is required' });
  }

  const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const newTeam: TeamRecord = {
    id: `team-${Date.now()}`,
    name,
    slug,
    description: description || '',
    photo_url: photo_url || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
    capabilities: capabilities || [],
    project_lead_name: project_lead_name || '',
    display_order: teamsStore.length + 1,
    is_active: true,
  };

  teamsStore.push(newTeam);
  res.status(201).json({ success: true, data: newTeam });
});

app.patch('/api/v1/teams/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = teamsStore.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Team not found' });
  }

  teamsStore[index] = {
    ...teamsStore[index],
    ...req.body,
  };

  res.json({ success: true, data: teamsStore[index] });
});

app.delete('/api/v1/teams/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  teamsStore = teamsStore.filter((t) => t.id !== id);
  res.json({ success: true, data: { id } });
});

// 2. Groups Endpoints
app.get('/api/v1/groups', (req: Request, res: Response) => {
  const { team_id, is_active } = req.query;
  let results = [...groupsStore];

  if (team_id) {
    results = results.filter((g) => g.team_id === team_id);
  }

  if (is_active !== undefined) {
    results = results.filter((g) => g.is_active === (is_active === 'true'));
  }

  const enriched = results.map((g) => {
    const parentTeam = teamsStore.find((t) => t.id === g.team_id);
    const memberCount = peopleStore.filter((p) => p.group_id === g.id).length;
    return {
      ...g,
      team: parentTeam ? { id: parentTeam.id, name: parentTeam.name, slug: parentTeam.slug } : undefined,
      member_count: memberCount,
    };
  });

  res.json({ success: true, data: enriched });
});

app.get('/api/v1/groups/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const group = groupsStore.find((g) => g.id === id || g.slug === id);

  if (!group) {
    return res.status(404).json({ success: false, message: 'Group not found' });
  }

  const parentTeam = teamsStore.find((t) => t.id === group.team_id);
  const members = peopleStore.filter((p) => p.group_id === group.id).map(enrichPerson);

  res.json({
    success: true,
    data: {
      ...group,
      team: parentTeam ? { id: parentTeam.id, name: parentTeam.name, slug: parentTeam.slug } : undefined,
      members,
      member_count: members.length,
    },
  });
});

app.post('/api/v1/groups', (req: Request, res: Response) => {
  const { name, team_id, description } = req.body;
  if (!name || !team_id) {
    return res.status(400).json({ success: false, message: 'Name and team_id are required' });
  }

  const slug = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const newGroup: GroupRecord = {
    id: `group-${Date.now()}`,
    team_id,
    name,
    slug,
    description: description || '',
    display_order: groupsStore.length + 1,
    is_active: true,
  };

  groupsStore.push(newGroup);
  res.status(201).json({ success: true, data: newGroup });
});

app.patch('/api/v1/groups/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = groupsStore.findIndex((g) => g.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Group not found' });
  }

  groupsStore[index] = {
    ...groupsStore[index],
    ...req.body,
  };

  res.json({ success: true, data: groupsStore[index] });
});

app.delete('/api/v1/groups/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  groupsStore = groupsStore.filter((g) => g.id !== id);
  res.json({ success: true, data: { id } });
});

// 3. People Endpoints
app.get('/api/v1/people', (req: Request, res: Response) => {
  const { search, team_id, team_slug, group_id, category, is_active, limit } = req.query;

  let results = [...peopleStore];

  if (is_active !== undefined) {
    results = results.filter((p) => p.is_active === (is_active === 'true'));
  }

  if (category && typeof category === 'string') {
    results = results.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }

  if (team_id && typeof team_id === 'string') {
    results = results.filter((p) => p.team_id === team_id);
  }

  if (team_slug && typeof team_slug === 'string') {
    const team = teamsStore.find((t) => t.slug === team_slug);
    if (team) {
      results = results.filter((p) => p.team_id === team.id);
    }
  }

  if (group_id && typeof group_id === 'string') {
    results = results.filter((p) => p.group_id === group_id);
  }

  if (search && typeof search === 'string') {
    const q = search.toLowerCase().trim();
    results = results.filter((p) => {
      const team = teamsStore.find((t) => t.id === p.team_id);
      const group = groupsStore.find((g) => g.id === p.group_id);
      return (
        p.first_name.toLowerCase().includes(q) ||
        p.last_name.toLowerCase().includes(q) ||
        `${p.first_name} ${p.last_name}`.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.bio.toLowerCase().includes(q) ||
        (team && team.name.toLowerCase().includes(q)) ||
        (group && group.name.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }

  // Sort: Leads first, then display order
  results.sort((a, b) => {
    if (a.is_lead && !b.is_lead) return -1;
    if (!a.is_lead && b.is_lead) return 1;
    return a.display_order - b.display_order;
  });

  if (limit && !isNaN(Number(limit))) {
    results = results.slice(0, Number(limit));
  }

  const enriched = results.map(enrichPerson);
  res.json({ success: true, data: enriched });
});

app.get('/api/v1/people/:idOrSlug', (req: Request, res: Response) => {
  const { idOrSlug } = req.params;
  const person = peopleStore.find((p) => p.id === idOrSlug || p.slug === idOrSlug);

  if (!person) {
    return res.status(404).json({ success: false, message: 'Person not found' });
  }

  res.json({ success: true, data: enrichPerson(person) });
});

app.post('/api/v1/people', (req: Request, res: Response) => {
  const { first_name, last_name, team_id, group_id, role, bio, photo_url, linkedin_url, category, is_lead, is_active } = req.body;

  if (!first_name || !last_name || !team_id) {
    return res.status(400).json({ success: false, message: 'First name, last name, and team assignment are required' });
  }

  const slug = `${first_name}-${last_name}`.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const now = new Date().toISOString();

  const newPerson: PersonRecord = {
    id: `person-${Date.now()}`,
    first_name,
    last_name,
    slug: `${slug}-${Math.floor(Math.random() * 1000)}`,
    team_id,
    group_id: group_id || '',
    role: role || 'Team Member',
    bio: bio || '',
    photo_url: photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    linkedin_url: linkedin_url || '',
    category: category || 'associates',
    is_lead: Boolean(is_lead),
    is_active: is_active !== false,
    display_order: peopleStore.length + 1,
    created_at: now,
    updated_at: now,
  };

  peopleStore.unshift(newPerson);
  res.status(201).json({ success: true, data: enrichPerson(newPerson) });
});

app.patch('/api/v1/people/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = peopleStore.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Person not found' });
  }

  peopleStore[index] = {
    ...peopleStore[index],
    ...req.body,
    updated_at: new Date().toISOString(),
  };

  res.json({ success: true, data: enrichPerson(peopleStore[index]) });
});

app.delete('/api/v1/people/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  peopleStore = peopleStore.filter((p) => p.id !== id);
  res.json({ success: true, data: { id } });
});

// 4. Categories Endpoints
app.get('/api/v1/categories', (req: Request, res: Response) => {
  const enriched = categoriesStore.map((cat) => {
    const count = peopleStore.filter((p) => p.category === cat.key && p.is_active).length;
    return {
      ...cat,
      member_count: count,
    };
  });

  res.json({ success: true, data: enriched });
});

app.get('/api/v1/categories/:slug', (req: Request, res: Response) => {
  const { slug } = req.params;
  const category = categoriesStore.find((c) => c.slug === slug || c.key === slug);

  if (!category) {
    return res.status(404).json({ success: false, message: 'Category not found' });
  }

  const memberCount = peopleStore.filter((p) => p.category === category.key && p.is_active).length;
  res.json({ success: true, data: { ...category, member_count: memberCount } });
});

// 5. Media Upload Endpoint
app.post('/api/v1/media', (req: Request, res: Response) => {
  // Mock image upload endpoint - returns professional image url
  const sampleImages = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
  ];
  const randomUrl = sampleImages[Math.floor(Math.random() * sampleImages.length)];

  res.json({
    success: true,
    data: {
      url: randomUrl,
      filename: `photo-${Date.now()}.jpg`,
      size: 1024 * 250,
      mimeType: 'image/jpeg',
    },
  });
});

// 6. Webhooks for Inbound HR / CRM / ERPNext data integration
app.post('/api/v1/webhooks/people', (req: Request, res: Response) => {
  const payload = req.body;
  if (!payload || !payload.first_name || !payload.last_name) {
    return res.status(400).json({ success: false, message: 'Invalid webhook person payload' });
  }

  // Create person from webhook
  const teamId = payload.team_id || 'team-webdev';
  const slug = `${payload.first_name}-${payload.last_name}`.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
  const now = new Date().toISOString();

  const newPerson: PersonRecord = {
    id: `person-webhook-${Date.now()}`,
    first_name: payload.first_name,
    last_name: payload.last_name,
    slug: `${slug}-${Math.floor(Math.random() * 1000)}`,
    team_id: teamId,
    group_id: payload.group_id || '',
    role: payload.role || 'Member',
    bio: payload.bio || 'Ingested via automated HR/CRM integration webhook.',
    photo_url: payload.photo_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    linkedin_url: payload.linkedin_url || '',
    category: payload.category || 'associates',
    is_lead: Boolean(payload.is_lead),
    is_active: true,
    display_order: peopleStore.length + 1,
    created_at: now,
    updated_at: now,
  };

  peopleStore.unshift(newPerson);
  res.status(201).json({
    success: true,
    data: {
      message: 'Person ingested successfully from webhook',
      person: enrichPerson(newPerson),
    },
  });
});

// ==========================================
// Vite Middleware / Static Fallback
// ==========================================
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    const addresses: string[] = [];
    Object.values(networkInterfaces()).forEach((ifaces) => {
      if (!ifaces) return;
      ifaces.forEach((iface) => {
        if (iface.family === 'IPv4' && !iface.internal) {
          addresses.push(iface.address);
        }
      });
    });

    console.log(`BM TeamHub Server running on http://localhost:${PORT}`);
    addresses.forEach((addr) => {
      console.log(`  Network: http://${addr}:${PORT}`);
    });
  });
}

startServer();
