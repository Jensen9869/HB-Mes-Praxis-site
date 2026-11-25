export interface SeedGroup {
  name: string;
  slug: string;
  description: string | null;
  displayOrder: number;
}

export interface SeedTeam {
  name: string;
  slug: string;
  description: string | null;
  photo: string | null;
  capabilities: string[];
  projectLeadSlug: string | null;
  displayOrder: number;
  groups: SeedGroup[];
}

export const SEED_TEAMS: SeedTeam[] = [
  {
    name: 'Web Development',
    slug: 'web-development',
    description:
      'Engineering scalable web platforms, high-performance user interfaces, and robust cloud services for BirthdayMessaging.',
    photo:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
    capabilities: [
      'Frontend Architecture',
      'Cloud Services',
      'API Design',
      'Performance Optimization',
      'DevOps & CI/CD',
    ],
    projectLeadSlug: 'tanki-rapulungoane',
    displayOrder: 1,
    groups: [
      {
        name: 'Group A',
        slug: 'group-a',
        description: 'Core backend architecture, cloud services, and platform integrations.',
        displayOrder: 1,
      },
      {
        name: 'Group B',
        slug: 'group-b',
        description:
          'Client frontend development, responsive UI engineering, and design system implementation.',
        displayOrder: 2,
      },
    ],
  },
  {
    name: 'Mergers & Acquisitions',
    slug: 'mergers-and-acquisitions',
    description:
      'Driving strategic partnerships, valuation modeling, enterprise expansion, and corporate development initiatives.',
    photo:
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
    capabilities: [
      'Corporate Strategy',
      'Due Diligence',
      'Financial Modeling',
      'Strategic Alliances',
      'Integration Planning',
    ],
    projectLeadSlug: 'elena-rostova',
    displayOrder: 2,
    groups: [
      {
        name: 'Strategy Group',
        slug: 'strategy-group',
        description: 'Market analysis, valuation, and enterprise expansion strategy.',
        displayOrder: 1,
      },
    ],
  },
  {
    name: 'BM Blueprint',
    slug: 'bm-blueprint',
    description:
      'Architecting product blueprints, strategic operational frameworks, organizational systems, and scalable methodology.',
    photo:
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
    capabilities: [
      'Systems Architecture',
      'Operational Frameworks',
      'Methodology',
      'Scalability Roadmaps',
    ],
    projectLeadSlug: 'arthur-pendelton',
    displayOrder: 3,
    groups: [
      {
        name: 'Framework Architecture',
        slug: 'framework-architecture',
        description:
          'Methodology standards, architectural guidelines, and scalability blueprints.',
        displayOrder: 1,
      },
    ],
  },
  {
    name: 'Cyber Security',
    slug: 'cyber-security',
    description:
      'Safeguarding infrastructure, data integrity, compliance governance, threat intelligence, and zero-trust security postures.',
    photo:
      'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80',
    capabilities: [
      'Threat Intelligence',
      'Zero Trust Architecture',
      'Compliance & Governance',
      'Cloud Security',
      'Vulnerability Research',
    ],
    projectLeadSlug: 'david-kalu',
    displayOrder: 4,
    groups: [
      {
        name: 'SecOps',
        slug: 'secops',
        description: 'Security operations, live threat mitigation, and infrastructure defense.',
        displayOrder: 1,
      },
    ],
  },
  {
    name: 'Ether',
    slug: 'ether',
    description:
      'Pioneering frontier technologies, distributed computing paradigms, and next-generation messaging infrastructure.',
    photo:
      'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
    capabilities: [
      'Distributed Systems',
      'Cloud Protocols',
      'Frontier Tech',
      'Real-Time Infrastructure',
    ],
    projectLeadSlug: 'viktor-novak',
    displayOrder: 5,
    groups: [],
  },
  {
    name: 'HR',
    slug: 'hr',
    description:
      'Cultivating talent acquisition, organizational health, leadership progression, and people excellence across BirthdayMessaging.',
    photo:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1200&q=80',
    capabilities: [
      'Talent Acquisition',
      'People Operations',
      'Organizational Development',
      'Leadership Training',
    ],
    projectLeadSlug: 'edgar-vance',
    displayOrder: 6,
    groups: [
      {
        name: 'Talent Strategy',
        slug: 'talent-strategy',
        description: 'Global talent sourcing, onboarding, and leadership progression.',
        displayOrder: 1,
      },
    ],
  },
  {
    name: 'BirthdayMessaging EM',
    slug: 'birthdaymessaging-em',
    description:
      'Powering targeted engagement, event-driven messaging delivery, and enterprise communications.',
    photo:
      'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=1200&q=80',
    capabilities: [
      'Enterprise Delivery',
      'Event Streaming',
      'Engagement Analytics',
      'High-Throughput Routing',
    ],
    projectLeadSlug: 'claire-beauchamp',
    displayOrder: 7,
    groups: [],
  },
  {
    name: 'BirthdayMessaging FB',
    slug: 'birthdaymessaging-fb',
    description:
      'Managing consumer feedback loops, feature prioritization, customer sentiment, and community messaging channels.',
    photo:
      'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80',
    capabilities: [
      'Customer Intelligence',
      'Feedback Loops',
      'Community Channels',
      'Feature Analytics',
    ],
    projectLeadSlug: 'jordan-miller',
    displayOrder: 8,
    groups: [],
  },
  {
    name: 'Connect CRM',
    slug: 'connect-crm',
    description:
      'Architecting intelligent customer relationship management, lifecycle automations, and enterprise pipeline integrations.',
    photo:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
    capabilities: [
      'Pipeline Automation',
      'Lifecycle Analytics',
      'API Integrations',
      'Customer Data Platform',
    ],
    projectLeadSlug: 'alicia-torres',
    displayOrder: 9,
    groups: [],
  },
];

export interface SeedPerson {
  firstName: string;
  lastName: string;
  slug: string;
  matchSlug?: string;
  teamSlug: string;
  groupSlug: string | null;
  categorySlug: string;
  role: string;
  bio: string;
  photoUrl: string;
  linkedinUrl: string;
  isLead: boolean;
  displayOrder: number;
}

/** Presentation baseline matching the frontend mock. */
export const SEED_PEOPLE: SeedPerson[] = [
  {
    firstName: 'Tanki',
    lastName: 'Rapulungoane',
    slug: 'tanki-rapulungoane',
    teamSlug: 'web-development',
    groupSlug: 'group-a',
    categorySlug: 'associates',
    role: 'Project Lead & Senior Architect',
    bio: 'Project Lead for Web Development at BirthdayMessaging. Leads technical architecture, cloud infrastructure, and distributed systems engineering across the organization.',
    photoUrl:
      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/in/tanki-rapulungoane',
    isLead: true,
    displayOrder: 1,
  },
  {
    firstName: 'Tsireletso',
    lastName: 'Thatho',
    slug: 'tsireletso-thatho',
    teamSlug: 'web-development',
    groupSlug: 'group-b',
    categorySlug: 'associates',
    role: 'Full-Stack Developer',
    bio: 'Full-Stack Developer focused on high-performance web applications, responsive user interfaces, and robust API design across BirthdayMessaging platforms.',
    photoUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/in/tsireletso-thatho',
    isLead: false,
    displayOrder: 2,
  },
  {
    firstName: 'Rohan',
    lastName: 'Marsh',
    slug: 'rohan-marsh',
    teamSlug: 'web-development',
    groupSlug: 'group-a',
    categorySlug: 'associates',
    role: 'Senior Systems Engineer',
    bio: 'Senior Systems Engineer dedicated to cloud automation, database performance tuning, and continuous integration workflows.',
    photoUrl:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/in/rohan-marsh',
    isLead: false,
    displayOrder: 3,
  },
  {
    firstName: 'Lineo',
    lastName: 'M.',
    slug: 'lineo-m',
    matchSlug: 'lineo',
    teamSlug: 'web-development',
    groupSlug: 'group-b',
    categorySlug: 'associates',
    role: 'Frontend UI/UX Engineer',
    bio: 'Frontend specialist engineering accessible design systems, fluid responsive interfaces, and modern React client architectures.',
    photoUrl:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/in/lineo-m',
    isLead: false,
    displayOrder: 4,
  },
  {
    firstName: 'Relebohile',
    lastName: 'K.',
    slug: 'relebohile-k',
    matchSlug: 'relebothile',
    teamSlug: 'web-development',
    groupSlug: 'group-a',
    categorySlug: 'associates',
    role: 'Backend Solutions Developer',
    bio: 'Backend developer architecting secure microservices, webhook pipelines, and data consistency models for enterprise workloads.',
    photoUrl:
      'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/in/relebohile-k',
    isLead: false,
    displayOrder: 5,
  },
  {
    firstName: 'Tieia',
    lastName: 'S.',
    slug: 'tieia-s',
    matchSlug: 'tieia',
    teamSlug: 'web-development',
    groupSlug: 'group-b',
    categorySlug: 'associates',
    role: 'Quality Assurance & Full-Stack Specialist',
    bio: 'Quality Assurance and software engineer ensuring system reliability, automated regression testing, and resilient frontend releases.',
    photoUrl:
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/in/tieia-s',
    isLead: false,
    displayOrder: 6,
  },
  {
    firstName: 'Elena',
    lastName: 'Rostova',
    slug: 'elena-rostova',
    teamSlug: 'mergers-and-acquisitions',
    groupSlug: 'strategy-group',
    categorySlug: 'partners',
    role: 'Partner & Strategic Lead',
    bio: 'Directs strategic investments, partnership structures, and commercial growth opportunities across global communication sectors.',
    photoUrl:
      'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/in/elena-rostova',
    isLead: true,
    displayOrder: 1,
  },
  {
    firstName: 'Arthur',
    lastName: 'Pendelton',
    slug: 'arthur-pendelton',
    teamSlug: 'bm-blueprint',
    groupSlug: 'framework-architecture',
    categorySlug: 'founders',
    role: 'Founder & Chief Operating Architect',
    bio: 'Foundational leader driving organizational frameworks, methodology standards, and technical governance at BirthdayMessaging.',
    photoUrl:
      'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/in/arthur-pendelton',
    isLead: true,
    displayOrder: 1,
  },
  {
    firstName: 'Edgar',
    lastName: 'Vance',
    slug: 'edgar-vance',
    teamSlug: 'hr',
    groupSlug: 'talent-strategy',
    categorySlug: 'associates',
    role: 'Head of People Operations & HR Lead',
    bio: 'Directs HR strategy, team synchronization, and enterprise HR/CRM workflow integrations across the BM TeamHub ecosystem.',
    photoUrl:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/in/edgar-vance',
    isLead: true,
    displayOrder: 1,
  },
  {
    firstName: 'David',
    lastName: 'Kalu',
    slug: 'david-kalu',
    teamSlug: 'cyber-security',
    groupSlug: 'secops',
    categorySlug: 'associates',
    role: 'Lead Security Architect',
    bio: 'Oversees zero-trust cybersecurity operations, threat intelligence, cloud vulnerability assessments, and compliance governance.',
    photoUrl:
      'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/in/david-kalu',
    isLead: true,
    displayOrder: 1,
  },
  {
    firstName: 'Marcus',
    lastName: 'Vance',
    slug: 'marcus-vance',
    teamSlug: 'mergers-and-acquisitions',
    groupSlug: 'strategy-group',
    categorySlug: 'alumni',
    role: 'Senior Financial Strategist (Alumni)',
    bio: 'Former financial strategist who spearheaded early valuation models and corporate development frameworks for BirthdayMessaging.',
    photoUrl:
      'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/in/marcus-vance',
    isLead: false,
    displayOrder: 2,
  },
  {
    firstName: 'Viktor',
    lastName: 'Novak',
    slug: 'viktor-novak',
    teamSlug: 'ether',
    groupSlug: null,
    categorySlug: 'founders',
    role: 'Founder & Distributed Systems Lead',
    bio: 'Pioneering frontier technologies, distributed computing paradigms, and next-generation messaging infrastructure at BirthdayMessaging.',
    photoUrl:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/in/viktor-novak',
    isLead: true,
    displayOrder: 1,
  },
  {
    firstName: 'Jordan',
    lastName: 'Miller',
    slug: 'jordan-miller',
    teamSlug: 'birthdaymessaging-fb',
    groupSlug: null,
    categorySlug: 'associates',
    role: 'Product & Community Lead',
    bio: 'Leads consumer feedback loops, feature prioritization, customer sentiment, and community messaging channels for BirthdayMessaging.',
    photoUrl:
      'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/in/jordan-miller',
    isLead: true,
    displayOrder: 1,
  },
  {
    firstName: 'Claire',
    lastName: 'Beauchamp',
    slug: 'claire-beauchamp',
    teamSlug: 'birthdaymessaging-em',
    groupSlug: null,
    categorySlug: 'associates',
    role: 'Enterprise Delivery Lead',
    bio: 'Leads targeted engagement, event-driven messaging delivery, and enterprise communications for the BirthdayMessaging EM platform.',
    photoUrl:
      'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/in/claire-beauchamp',
    isLead: true,
    displayOrder: 1,
  },
  {
    firstName: 'Alicia',
    lastName: 'Torres',
    slug: 'alicia-torres',
    teamSlug: 'connect-crm',
    groupSlug: null,
    categorySlug: 'partners',
    role: 'CRM Platform Lead',
    bio: 'Architects intelligent customer relationship management, lifecycle automations, and enterprise pipeline integrations at BirthdayMessaging.',
    photoUrl:
      'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=600&q=80',
    linkedinUrl: 'https://www.linkedin.com/in/alicia-torres',
    isLead: true,
    displayOrder: 1,
  },
];