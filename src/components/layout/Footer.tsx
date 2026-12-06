import React from 'react';
import { ArrowUp, Lock } from 'lucide-react';
import { Profile, SocialLink } from '../../types/portfolio';

interface FooterProps {
  profile: Profile;
  socialLinks: SocialLink[];
  onScrollToTop: () => void;
  onAdminNavigate?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ profile, socialLinks, onScrollToTop, onAdminNavigate }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-background/75 backdrop-blur-sm border-t border-border py-4 sm:py-5 px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left: Branding */}
        <div className="text-center md:text-left">
          <div className="font-bold text-sm sm:text-base text-primary tracking-widest uppercase">
            {profile.name}
          </div>
          <div className="text-xs font-mono text-primary-dim tracking-wider uppercase mt-0.5">
            {profile.headline}
          </div>
        </div>

        {/* Center: Social Links & Resume */}
        <div className="flex items-center space-x-6">
          {profile.resumeUrl && (
            <a
              href={profile.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono text-accent-light hover:text-primary transition-colors uppercase font-semibold"
            >
              Resume (PDF)
            </a>
          )}
          {socialLinks.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono text-primary-muted hover:text-primary transition-colors uppercase"
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* Right: Copyright, Admin Link & Scroll to Top */}
        <div className="flex items-center gap-4 text-xs font-mono text-primary-dim">
          <span>&copy; {currentYear} All rights reserved.</span>
          {onAdminNavigate && (
            <button
              onClick={onAdminNavigate}
              className="hover:text-accent-light transition-colors flex items-center gap-1 text-[11px]"
              title="CMS Admin Portal"
            >
              <Lock className="w-3 h-3" />
              <span>CMS</span>
            </button>
          )}
          <button
            onClick={onScrollToTop}
            className="p-2 rounded-md bg-surface border border-border hover:border-primary-dim text-primary-dim hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            aria-label="Scroll to top of page"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
