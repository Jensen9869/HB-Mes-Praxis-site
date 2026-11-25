export interface HeroSlide {
  id: string;
  teamName: string;
  teamSlug: string;
  headline: string;
  subheading: string;
  theme: string;
  imageUrl: string;
  accentColor: string;
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'slide-1',
    teamName: 'Web Development',
    teamSlug: 'web-development',
    headline: 'One Organization. Exceptional Teams. Shared Momentum.',
    subheading: 'Explore the people, teams, expertise, and capabilities driving BirthdayMessaging forward.',
    theme: 'High-Performance Cloud Architecture & Scalable Web Platforms',
    imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=2070&q=85',
    accentColor: '#ea580c'
  },
  {
    id: 'slide-2',
    teamName: 'Cyber Security',
    teamSlug: 'cyber-security',
    headline: 'Zero-Trust Precision. Resilient Infrastructure.',
    subheading: 'Safeguarding enterprise assets, privacy protocols, and global mission-critical data integrity.',
    theme: 'Enterprise Threat Defense & Data Governance',
    imageUrl: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=2070&q=85',
    accentColor: '#ea580c'
  },
  {
    id: 'slide-3',
    teamName: 'Mergers & Acquisitions',
    teamSlug: 'mergers-and-acquisitions',
    headline: 'Strategic Expansion. Enduring Enterprise Value.',
    subheading: 'Structuring high-impact partnerships and strategic investment opportunities for long-term growth.',
    theme: 'Corporate Valuation & Strategic Deal Structuring',
    imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2070&q=85',
    accentColor: '#ea580c'
  },
  {
    id: 'slide-4',
    teamName: 'BM Blueprint',
    teamSlug: 'bm-blueprint',
    headline: 'Architectural Clarity. Operational Mastery.',
    subheading: 'Defining organizational frameworks, product methodologies, and scalable execution standards.',
    theme: 'Systems Architecture & Operating Frameworks',
    imageUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=2070&q=85',
    accentColor: '#ea580c'
  },
  {
    id: 'slide-5',
    teamName: 'Ether',
    teamSlug: 'ether',
    headline: 'Frontier Protocols. Next-Generation Networks.',
    subheading: 'Pioneering distributed communications, real-time sync engines, and frontier tech innovation.',
    theme: 'Real-Time Distributed Infrastructure',
    imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=2070&q=85',
    accentColor: '#ea580c'
  },
  {
    id: 'slide-6',
    teamName: 'Human Resources',
    teamSlug: 'hr',
    headline: 'Empowering Talent. Cultivating Leadership.',
    subheading: 'Nurturing team potential, professional progression, and a collaborative high-performance culture.',
    theme: 'People Excellence & Talent Strategy',
    imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=2070&q=85',
    accentColor: '#ea580c'
  }
];
