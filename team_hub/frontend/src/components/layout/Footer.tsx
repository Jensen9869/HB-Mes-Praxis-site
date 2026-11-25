import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../branding/Logo';
import { PageContainer } from './PageContainer';
import { SOCIAL_LINKS } from '../../lib/constants';
import { 
  Building2, 
  Globe, 
  ShieldCheck, 
  Users, 
  Layers, 
  Linkedin,
  Facebook,
  Instagram,
  Youtube,
  Twitter,
} from 'lucide-react';

const getSocialIcon = (name: string) => {
  const lower = name.toLowerCase();
  if (lower.includes('linkedin')) return <Linkedin className="w-4 h-4" />;
  if (lower.includes('facebook')) return <Facebook className="w-4 h-4" />;
  if (lower.includes('instagram')) return <Instagram className="w-4 h-4" />;
  if (lower.includes('youtube')) return <Youtube className="w-4 h-4" />;
  if (lower.includes('twitter') || lower.includes('x')) return <Twitter className="w-4 h-4" />;
  return <Globe className="w-4 h-4" />;
};

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gradient-to-br from-[#431407] via-slate-900 to-slate-900 text-neutral-400 border-t border-slate-800 pt-16 pb-12">
      <PageContainer>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-neutral-800/60">
          {/* Col 1: Brand & Mission */}
          <div className="lg:col-span-2 space-y-4">
            <Logo variant="light" size="md" />
            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm">
              The official centralized people and teams hub for BirthdayMessaging. 
              Connecting exceptional teams, high-performing groups, strategic leadership, and verified contributors.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs text-neutral-400 bg-neutral-900 border border-neutral-800 px-3 py-1.5 rounded-lg">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>BM TeamHub</span>
              </div>
            </div>
          </div>

          {/* Col 2: Teams & links */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[#ea580c]" />
              <span>Teams</span>
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/teamhub" className="hover:text-white transition-colors">
                  TeamHub Overview
                </Link>
              </li>
              <li>
                <Link to="/teamhub/teams" className="hover:text-white transition-colors">
                  All Teams
                </Link>
              </li>
              <li>
                <Link to="/teamhub/teams/web-development" className="hover:text-white transition-colors">
                  Web Development
                </Link>
              </li>
              <li>
                <Link to="/teamhub/teams/cyber-security" className="hover:text-white transition-colors">
                  Cyber Security
                </Link>
              </li>
              <li>
                <Link to="/teamhub/teams/mergers-and-acquisitions" className="hover:text-white transition-colors">
                  Mergers & Acquisitions
                </Link>
              </li>
              <li>
                <Link to="/teamhub/search" className="hover:text-white transition-colors">
                  Search Members
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Organizational Categories */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#ea580c]" />
              <span>Categories</span>
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/teamhub/associates" className="hover:text-white transition-colors">
                  BM Associates
                </Link>
              </li>
              <li>
                <Link to="/teamhub/alumni" className="hover:text-white transition-colors">
                  BM Alumni
                </Link>
              </li>
              <li>
                <Link to="/teamhub/partners" className="hover:text-white transition-colors">
                  BM Partners
                </Link>
              </li>
              <li>
                <Link to="/teamhub/founders" className="hover:text-white transition-colors">
                  BM Founders
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-white transition-colors flex items-center gap-1">
                  <span>Admin Management</span>
                  <ShieldCheck className="w-3 h-3 text-orange-500" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Platform & Connect */}
          <div className="space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[#ea580c]" />
              <span>BirthdayMessaging</span>
            </h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Global communications and distributed organizational operations.
            </p>

            <div className="pt-2 space-y-2">
              <p className="text-xs font-semibold text-neutral-300">Verified Channels</p>
              <div className="flex flex-wrap gap-2">
                {SOCIAL_LINKS.map((social) => (
                  <a
                    key={social.name}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-orange-500/50 hover:bg-neutral-800 text-neutral-300 hover:text-white transition-all duration-150"
                    aria-label={`Official ${social.name} page for BirthdayMessaging`}
                    title={social.name}
                  >
                    {getSocialIcon(social.name)}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <p>© {currentYear} BirthdayMessaging. BM TeamHub. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link to="/security" className="hover:text-white transition-colors">
              Security
            </Link>
            <Link to="/terms" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </PageContainer>
    </footer>
  );
};
