import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight, FileText } from 'lucide-react';
import { Profile } from '../../types/portfolio';
import { ProfileModal } from '../profile/ProfileModal';

interface NavbarProps {
  profile: Profile;
  currentRoute?: string;
  onNavigate: (route: string, sectionId?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ profile, currentRoute = 'home', onNavigate }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');

  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const navItems = [
    { label: 'WORK', href: 'work' },
    { label: 'ABOUT', href: 'about' },
    { label: 'SKILLS', href: 'skills' },
    { label: 'EXPERIENCE', href: 'experience' },
    { label: 'CONTACT', href: 'contact' },
  ];

  // Scroll header background and active section scroll spy
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      // Check if user is near the very bottom of the page -> activate contact
      const isAtBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 120;

      if (isAtBottom) {
        setActiveSection('contact');
        return;
      }

      // Scroll spy for active section using viewport-relative getBoundingClientRect
      // Ordered from bottom to top to identify the current in-view section
      const sectionMap = [
        { id: 'contact', navKey: 'contact' },
        { id: 'education', navKey: 'experience' },
        { id: 'experience', navKey: 'experience' },
        { id: 'skills', navKey: 'skills' },
        { id: 'about', navKey: 'about' },
        { id: 'work', navKey: 'work' },
        { id: 'hero', navKey: 'hero' },
      ];

      const triggerPoint = window.innerHeight * 0.35;

      for (const item of sectionMap) {
        const el = document.getElementById(item.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= triggerPoint && rect.bottom > 0) {
            setActiveSection(item.navKey);
            return;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigate('home', sectionId);
  };

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.55, delay: 1.50, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-background/85 backdrop-blur-md border-b border-border py-4 shadow-lg shadow-black/25'
            : 'bg-transparent py-6 border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo / Avatar & Name */}
          <div className="flex items-center gap-3 sm:gap-3.5">
            {/* Avatar Button with enlarged popover trigger */}
            <button
              onClick={() => setProfileModalOpen(true)}
              className="relative group p-0.5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
              title="Click to view profile card & bio"
              aria-label="View profile card"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-border-strong group-hover:border-accent-light/80 bg-surface-elevated flex items-center justify-center transition-all duration-200 shadow-md shadow-black/40 group-hover:shadow-[0_0_12px_rgba(94,106,210,0.35)]">
                {profile.profileImageUrl ? (
                  <img
                    src={profile.profileImageUrl}
                    alt={profile.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-accent/40 via-surface-elevated to-cyan-500/30 flex items-center justify-center text-xs font-mono font-bold text-white">
                    {getInitials(profile.name)}
                  </div>
                )}
              </div>
              {/* Online indicator dot */}
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#08090C] shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
            </button>

            {/* Name / Title */}
            <button
              onClick={() => onNavigate('home', 'hero')}
              className="group flex flex-col items-start text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
              aria-label="Home"
            >
              <span className="font-bold tracking-widest text-sm sm:text-base text-primary group-hover:text-white transition-colors">
                {profile.name}
              </span>
              <span className="text-[10px] sm:text-xs text-primary-muted tracking-wider group-hover:text-accent-light transition-colors font-mono uppercase">
                {profile.navSubtitle || (profile.headline ? `${profile.headline.split('&')[0].trim()} DEV` : 'AI DEV')}
              </span>
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-7" aria-label="Main Navigation">
            {navItems.map((item) => {
              const isActive = currentRoute === 'home' && activeSection === item.href;
              return (
                <button
                  key={item.label}
                  onClick={() => handleNavClick(item.href)}
                  className={`relative text-xs font-mono tracking-widest uppercase py-1.5 transition-colors duration-150 ${
                    isActive ? 'text-white font-semibold' : 'text-primary-muted hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="activeNavIndicator"
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-accent-light rounded-full"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
            <a
              href={profile.resumeUrl || '#about'}
              {...(profile.resumeUrl ? { target: '_blank', rel: 'noopener noreferrer' } : { onClick: (e) => { e.preventDefault(); handleNavClick('about'); } })}
              className="inline-flex items-center gap-1.5 text-xs font-semibold font-mono tracking-wider text-white bg-surface-elevated hover:bg-surface-elevated/80 hover:border-accent/60 border border-border px-3.5 py-1.5 rounded-full transition-all duration-200 active:scale-95"
            >
              <FileText className="w-3.5 h-3.5 text-accent-light" />
              <span>RESUME</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-primary-dim" />
            </a>

            <a
              href={`mailto:${profile.email}`}
              className="inline-flex items-center gap-1 text-xs font-semibold font-mono tracking-wider text-white bg-surface-elevated hover:bg-accent hover:border-accent border border-border px-3.5 py-1.5 rounded-full transition-all duration-200 active:scale-95"
            >
              <span>HIRE ME</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-primary-muted hover:text-white hover:bg-surface border border-border-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-95 transition-all"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle Navigation Menu"
            >
              <span className="sr-only">Open main menu</span>
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <span className="text-xs font-mono font-semibold tracking-widest flex items-center gap-1.5">
                  <Menu className="w-4 h-4" /> MENU
                </span>
              )}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-x-0 top-[69px] z-40 bg-surface/98 backdrop-blur-2xl border-b border-border shadow-2xl md:hidden px-6 py-8"
          >
            <nav className="flex flex-col space-y-4" aria-label="Mobile Navigation">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleNavClick(item.href)}
                  className="text-left text-base font-semibold tracking-wider text-primary hover:text-accent-light transition-colors py-2 border-b border-border-subtle flex items-center justify-between font-mono"
                >
                  <span>{item.label}</span>
                  <span className="text-xs font-mono text-primary-dim">→</span>
                </button>
              ))}
              <div className="pt-4 flex flex-col gap-3">
                <a
                  href={profile.resumeUrl || '#about'}
                  {...(profile.resumeUrl ? { target: '_blank', rel: 'noopener noreferrer' } : { onClick: (e) => { e.preventDefault(); handleNavClick('about'); } })}
                  className="w-full text-center text-sm font-semibold tracking-wider text-white bg-surface-elevated border border-border hover:border-accent py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 font-mono active:scale-[0.98]"
                >
                  <FileText className="w-4 h-4 text-accent-light" />
                  <span>VIEW RESUME (PDF)</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <a
                  href={`mailto:${profile.email}`}
                  className="w-full text-center text-sm font-semibold tracking-wider text-white bg-accent hover:bg-accent-hover py-3 rounded-lg transition-colors flex items-center justify-center gap-2 font-mono active:scale-[0.98]"
                >
                  <span>GET IN TOUCH</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Profile Modal Card Triggered by Avatar */}
      <ProfileModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        profile={profile}
        onNavigateToContact={() => handleNavClick('contact')}
      />
    </>
  );
};

