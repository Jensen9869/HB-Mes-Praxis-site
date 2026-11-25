import React from 'react';
import { Link } from 'react-router-dom';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { PageContainer } from '../components/layout/PageContainer';
import { TeamSection } from '../components/teams/TeamSection';
import { CategoryGrid } from '../components/categories/CategoryGrid';
import { PersonCard } from '../components/people/PersonCard';
import { Button } from '../components/ui/Button';
import { useTeams } from '../hooks/useTeams';
import { usePeople } from '../hooks/usePeople';
import { usePageTitle } from '../hooks/usePageTitle';
import { useCategories } from '../hooks/useCategories';
import { 
  Building2, 
  Layers, 
  Users, 
  Search, 
  ShieldCheck, 
  ArrowRight, 
  FolderTree, 
  Award,
  Globe2,
  Sparkles,
  Zap
} from 'lucide-react';

export const HomePage: React.FC = () => {
  usePageTitle('Home');
  const { data: teams, loading: teamsLoading } = useTeams({ is_active: true });
  const { data: people, loading: peopleLoading } = usePeople({ is_active: true, limit: 6 });
  const { data: categories, loading: categoriesLoading } = useCategories();

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Hero Section with Background Carousel (offset below the fixed header) */}
      <div className="pt-16">
        <HeroCarousel />
      </div>

      {/* 2. TeamHub Introduction: Executive Overview */}
      <section className="pt-4">
        <PageContainer>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-orange-500/10 text-[#ea580c] text-xs font-bold uppercase tracking-wider">
                <Building2 className="w-3.5 h-3.5" />
                <span>Organizational Single Source of Truth</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 dark:text-white tracking-tight leading-tight">
                Empowering Teams Through Structured Collaboration.
              </h2>
              <p className="text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
                BM TeamHub provides a centralized, dynamic, and database-driven architecture
                for mapping BirthdayMessaging&apos;s organizational composition, project divisions,
                sub-groups, and verified talent.
              </p>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                From specialized engineering squads in Web Development and Cyber Security to corporate strategy in M&amp;A and BM Blueprint, TeamHub establishes transparent alignment across all disciplines.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link to="/teamhub">
                  <Button variant="primary" size="md" icon={<ArrowRight className="w-4 h-4" />}>
                    Enter TeamHub
                  </Button>
                </Link>
                <Link to="/teamhub/search">
                  <Button variant="outline" size="md" icon={<Search className="w-4 h-4" />} iconPosition="left">
                    Search People &amp; Roles
                  </Button>
                </Link>
              </div>
            </div>

            {/* Visual Feature Matrix */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs space-y-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 text-[#ea580c] flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                  9 Core Divisions
                </h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Specialized multidisciplinary teams dedicated to engineering, technology, strategy, and operations.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs space-y-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <FolderTree className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                  Modular Groups
                </h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Dynamic sub-team assignments ensuring focused execution and agile project alignment.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs space-y-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                  Verified Profiles
                </h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Detailed biographies, leadership designations, skills, and direct LinkedIn profile connections.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs space-y-3">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">
                  API &amp; Webhook Ready
                </h3>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  Integrated with HR automation, CRM webhooks, and enterprise platforms for live data synchronicity.
                </p>
              </div>
            </div>
          </div>
        </PageContainer>
      </section>

      {/* 3. Explore Teams Section */}
      <section>
        <PageContainer>
          <TeamSection
            teams={teams}
            title="Explore BM Teams"
            subtitle="Explore our active organizational divisions, leadership structures, and core capabilities."
            limit={6}
            showViewAll={true}
          />
        </PageContainer>
      </section>

      {/* 4. Organizational Categories: Associates, Alumni, Partners, Founders */}
      <section className="bg-neutral-100/60 dark:bg-neutral-900/40 py-16 border-y border-neutral-200/70 dark:border-neutral-800">
        <PageContainer>
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#ea580c] flex items-center gap-1.5 mb-1.5">
                  <Users className="w-3.5 h-3.5" />
                  <span>Network Hierarchy</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
                  Organizational Categories
                </h2>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-xl">
                  Categorical segmentation honoring our active associates, esteemed alumni network, strategic partners, and foundational leaders.
                </p>
              </div>
              <Link to="/teamhub" className="shrink-0">
                <Button variant="outline" size="sm" icon={<ArrowRight className="w-3.5 h-3.5" />}>
                  View All Categories
                </Button>
              </Link>
            </div>

            <CategoryGrid
              categories={categories}
              loading={categoriesLoading}
            />
          </div>
        </PageContainer>
      </section>

      {/* 5. Featured People / Talent Spotlight */}
      <section>
        <PageContainer>
          <div className="space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#ea580c] flex items-center gap-1.5 mb-1.5">
                  <Award className="w-3.5 h-3.5" />
                  <span>People &amp; Expertise</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 dark:text-white tracking-tight">
                  Featured Team Members
                </h2>
                <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1 max-w-xl">
                  Meet the developers, leads, specialists, and innovators driving impact across BirthdayMessaging.
                </p>
              </div>
              <Link to="/teamhub/search" className="shrink-0">
                <Button variant="outline" size="sm" icon={<Search className="w-3.5 h-3.5" />} iconPosition="left">
                  Browse All Members
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {people.slice(0, 6).map((person) => (
                <PersonCard key={person.id} person={person} />
              ))}
            </div>
          </div>
        </PageContainer>
      </section>

      {/* 6. How TeamHub is Structured: Relational Architecture — matches Hero image */}
      <section className="bg-gradient-to-br from-[#431407] via-slate-900 to-slate-900 text-white py-16 rounded-3xl mx-4 sm:mx-6 lg:mx-8 px-6 sm:px-10 lg:px-14 border border-slate-800">
        <div className="max-w-4xl mx-auto space-y-12 text-center">
          <div className="space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#ea580c] bg-orange-500/15 border border-orange-500/30 px-3 py-1 rounded-md">
              System Architecture
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              Structured from Team to Individual.
            </h2>
            <p className="text-sm sm:text-base text-neutral-400 max-w-2xl mx-auto leading-relaxed">
              BM TeamHub organizes organizational data into clean, relational models ensuring integrity and effortless navigation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="p-6 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="text-lg font-bold text-white">Teams</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Core operational departments such as Web Development, Cyber Security, M&amp;A, HR, and Ether.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="text-lg font-bold text-white">Sub-Groups</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Dynamic functional squads (e.g. Group A &amp; Group B) handling specialized streams within each team.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-neutral-900/90 border border-neutral-800 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="text-lg font-bold text-white">Profiles &amp; Categories</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Individual contributors categorized as Associates, Alumni, Partners, or Founders with full bios.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Call-to-Action Section — matches Hero image */}
      <section>
        <PageContainer>
          <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-[#431407] via-slate-900 to-slate-900 text-white border border-slate-800 shadow-xl flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden">
            <div className="space-y-3 max-w-xl text-center md:text-left">
              <span className="text-xs font-bold uppercase tracking-wider text-[#ea580c]">
                Discover Your Organization
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Find Teams, Connect with Colleagues.
              </h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Access the complete people and teams hub of BirthdayMessaging professionals, discover team leadership, and explore technical capabilities.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
              <Link to="/teamhub/teams" className="w-full sm:w-auto">
                <Button variant="primary" size="lg" className="w-full sm:w-auto" icon={<ArrowRight className="w-4 h-4" />}>
                  Explore All Teams
                </Button>
              </Link>
              <Link to="/teamhub/search" className="w-full sm:w-auto">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto bg-neutral-800 hover:bg-neutral-700 text-white">
                  Search Members
                </Button>
              </Link>
            </div>
          </div>
        </PageContainer>
      </section>
    </div>
  );
};
