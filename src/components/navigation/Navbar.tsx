import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight, FileText, Share2, Copy, Check, Mail, MessageCircle, Linkedin, ExternalLink } from 'lucide-react';
import { Profile } from '../../types/portfolio';
import {
  DEFAULT_NAV_LABELS,
  DEFAULT_SECTION_ORDER,
  SectionKey,
  sectionOrderService,
} from '../../services/sectionOrderService';
import { ProfileModal } from '../profile/ProfileModal';

interface NavbarProps {
  profile: Profile;
  currentRoute?: string;
  sectionOrder?: SectionKey[];
  onNavigate: (route: string, sectionId?: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  profile,
  currentRoute = 'home',
  sectionOrder = DEFAULT_SECTION_ORDER,
  onNavigate,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [navLabels, setNavLabels] = useState<Record<SectionKey, string>>(() =>
    sectionOrderService.getNavLabels()
  );
  const [shareOpen, setShareOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const shareRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!shareOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (shareRef.current && !shareRef.current.contains(e.target as Node)) {
        setShareOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShareOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [shareOpen]);

  const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const shareTitle = `${profile.name} — Portfolio`;
  const shareMessage = `Check out ${profile.name}'s portfolio: ${shareUrl}`;

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {}
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: `Check out ${profile.name}'s portfolio`,
          url: shareUrl,
        });
        setShareOpen(false);
      } catch {}
    }
  };

  useEffect(() => {
    const syncLabels = () => setNavLabels(sectionOrderService.getNavLabels());
    window.addEventListener('portfolio-nav-labels-changed', syncLabels);
    window.addEventListener('storage', syncLabels);
    return () => {
      window.removeEventListener('portfolio-nav-labels-changed', syncLabels);
      window.removeEventListener('storage', syncLabels);
    };
  }, []);

  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const navItems = sectionOrder.map((key) => ({
    label: navLabels[key] || DEFAULT_NAV_LABELS[key],
    href: key,
  }));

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
      // Ordered from bottom to top based on current sectionOrder
      const sectionMap = [
        ...[...sectionOrder].reverse().map((id) => ({ id, navKey: id })),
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
  }, [sectionOrder]);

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

  // Intro slide-out from divider + dock-style hover magnification
  useEffect(() => {
    const nav = navRef.current;
    const wrap = wrapRef.current;
    if (!nav || !wrap) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canHover = window.matchMedia('(hover: hover)').matches;
    const links = Array.from(wrap.querySelectorAll<HTMLAnchorElement>('a.nv-l'));
    const introLines = Array.from(wrap.querySelectorAll<HTMLSpanElement>('a.nv-l span.nv-intro-line'));
    const labels = Array.from(wrap.querySelectorAll<HTMLSpanElement>('a.nv-l span.nv-txt'));

    // 1. Intro: line slides out first, text appears on the line, then line vanishes
    const animations: Animation[] = [];
    if (!reduceMotion && wrap.getBoundingClientRect().width > 0 && links.length > 0) {
      const DURATION = 3400;
      const STAGGER = 200;
      wrap.style.overflow = 'hidden';
      wrap.classList.add('nv-intro-active');
      const edge = wrap.getBoundingClientRect().right;
      let finished = 0;

      links.forEach((a, i) => {
        const delay = (links.length - 1 - i) * STAGGER;
        const dx = edge - a.getBoundingClientRect().left;
        const timing: KeyframeAnimationOptions = {
          duration: DURATION,
          delay,
          easing: 'cubic-bezier(.25,.8,.25,1)',
          fill: 'backwards',
        };

        const linkAnim = a.animate(
          [
            { transform: `translateX(${dx}px)`, opacity: 0, offset: 0 },
            { opacity: 1, offset: 0.1 },
            { transform: 'translateX(0)', opacity: 1, offset: 0.45 },
            { transform: 'translateX(0)', opacity: 1, offset: 1 },
          ],
          timing
        );

        const line = introLines[i];
        if (line) {
          animations.push(
            line.animate(
              [
                { transform: 'scaleX(0.6)', opacity: 0, offset: 0 },
                { transform: 'scaleX(1)', opacity: 1, offset: 0.1 },
                { transform: 'scaleX(1)', opacity: 1, offset: 0.72 },
                { transform: 'scaleX(0)', opacity: 0, offset: 1 },
              ],
              timing
            )
          );
        }

        const label = labels[i];
        if (label) {
          animations.push(
            label.animate(
              [
                { transform: 'translateY(6px)', opacity: 0, offset: 0 },
                { transform: 'translateY(6px)', opacity: 0, offset: 0.45 },
                { transform: 'translateY(0)', opacity: 1, offset: 0.75 },
                { transform: 'translateY(0)', opacity: 1, offset: 1 },
              ],
              timing
            )
          );
        }

        linkAnim.onfinish = () => {
          if (++finished === links.length) {
            wrap.style.overflow = 'visible';
            wrap.classList.remove('nv-intro-active');
          }
        };
        animations.push(linkAnim);
      });
    }

    // 2. Dock-style magnification on hover (desktop only)
    const handleMouseMove = (e: MouseEvent) => {
      labels.forEach((el) => {
        const r = el.getBoundingClientRect();
        const dist = Math.abs(e.clientX - (r.left + r.width / 2));
        const scale = 1 + 0.45 * Math.max(0, 1 - dist / 100);
        el.style.transform = `scale(${scale.toFixed(2)})`;
      });
    };

    const handleMouseLeave = () => {
      labels.forEach((el) => {
        el.style.transform = 'scale(1)';
      });
    };

    if (canHover && !reduceMotion) {
      nav.addEventListener('mousemove', handleMouseMove);
      nav.addEventListener('mouseleave', handleMouseLeave);
    }

    return () => {
      animations.forEach((anim) => anim.cancel());
      nav.removeEventListener('mousemove', handleMouseMove);
      nav.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [sectionOrder]);

  const handleNavClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    onNavigate('home', sectionId);
  };

  return (
    <>
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.42, delay: 0.72, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#0A0A0A]/90 backdrop-blur-md border-b border-border py-4 shadow-sm'
            : 'bg-transparent py-6 border-b border-transparent'
        }`}
      >
        <div className="w-full px-5 sm:px-8 lg:px-12 flex items-center justify-between">
          {/* Logo / Avatar & Name */}
          <div className="flex items-center gap-3 sm:gap-3.5">
            {/* Avatar Button with enlarged popover trigger */}
            <button
              onClick={() => setProfileModalOpen(true)}
              className="relative group p-0.5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-accent transition-transform duration-200 hover:scale-105 active:scale-95 cursor-pointer"
              title="Click to view profile card & bio"
              aria-label="View profile card"
            >
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full overflow-hidden border border-border-strong group-hover:border-accent bg-surface-elevated flex items-center justify-center transition-all duration-200 shadow-sm">
                {profile.profileImageUrl ? (
                  <img
                    src={profile.profileImageUrl}
                    alt={profile.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-surface-elevated flex items-center justify-center text-xs font-mono font-bold text-primary">
                    {getInitials(profile.name)}
                  </div>
                )}
              </div>
              {/* Online indicator dot */}
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 flex items-center justify-center">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-background shadow-[0_0_8px_rgba(16,185,129,0.9)] animate-subtle-pulse" />
              </span>
            </button>

            {/* Name / Title */}
            <button
              onClick={() => onNavigate('home', 'hero')}
              className="group flex flex-col items-start text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
              aria-label="Home"
            >
              <span className="font-bold tracking-widest text-sm sm:text-base text-white group-hover:text-white transition-colors">
                {profile.name}
              </span>
              <span className="text-[10px] sm:text-xs text-zinc-400 font-semibold tracking-wider group-hover:text-white transition-colors font-mono uppercase">
                {profile.navSubtitle || (profile.headline ? `${profile.headline.split('&')[0].trim()} DEV` : 'AI DEV')}
              </span>
            </button>
          </div>

          {/* Desktop Navigation */}
          <nav
            ref={navRef}
            className="hidden md:flex items-center justify-center"
            aria-label="Main Navigation"
          >
            <div ref={wrapRef} className="nv-lw">
              {navItems.map((item) => {
                const isActive = currentRoute === 'home' && activeSection === item.href;
                return (
                  <a
                    key={item.label}
                    href={`#${item.href}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveSection(item.href);
                      handleNavClick(item.href);
                    }}
                    className={`nv-l ${isActive ? 'active' : ''}`}
                  >
                    <span className="nv-txt">{item.label}</span>
                    <span className="nv-intro-line" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
            <div className="nv-dv" aria-hidden="true" />
            <a
              href={profile.resumeUrl || '#about'}
              {...(profile.resumeUrl
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {
                    onClick: (e) => {
                      e.preventDefault();
                      handleNavClick('about');
                    },
                  })}
              className="nv-bt nv-rs"
            >
              Resume ↗
            </a>

            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                setActiveSection('contact');
                handleNavClick('contact');
              }}
              className="nv-bt nv-hm"
            >
              Hire me
            </a>

            {/* Share Portfolio Button & Menu */}
            <div ref={shareRef} className="relative ml-2">
              <button
                type="button"
                onClick={() => setShareOpen((prev) => !prev)}
                aria-expanded={shareOpen}
                aria-label="Share portfolio"
                title="Share portfolio"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-white/30 text-zinc-200 hover:text-white hover:border-white hover:bg-white/10 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>

              <AnimatePresence>
                {shareOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2.5 w-56 rounded-xl bg-[#121214] border border-border shadow-2xl p-1.5 z-50"
                  >
                    <div className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-primary-dim border-b border-border/70 mb-1">
                      Share Portfolio
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyShareLink}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-mono text-primary hover:bg-[#1E1E22] transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        {copiedLink ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-primary-dim" />
                        )}
                        <span>{copiedLink ? 'Link Copied!' : 'Copy Link'}</span>
                      </span>
                    </button>

                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShareOpen(false)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-mono text-primary hover:bg-[#1E1E22] transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                        <span>WhatsApp</span>
                      </span>
                      <ExternalLink className="w-3 h-3 text-primary-dim" />
                    </a>

                    <a
                      href={`mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(shareMessage)}`}
                      onClick={() => setShareOpen(false)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-mono text-primary hover:bg-[#1E1E22] transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Email</span>
                      </span>
                      <ExternalLink className="w-3 h-3 text-primary-dim" />
                    </a>

                    <a
                      href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShareOpen(false)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-mono text-primary hover:bg-[#1E1E22] transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <Linkedin className="w-3.5 h-3.5 text-blue-400" />
                        <span>LinkedIn</span>
                      </span>
                      <ExternalLink className="w-3 h-3 text-primary-dim" />
                    </a>

                    <a
                      href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out ${profile.name}'s portfolio`)}&url=${encodeURIComponent(shareUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setShareOpen(false)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-mono text-primary hover:bg-[#1E1E22] transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <Share2 className="w-3.5 h-3.5 text-zinc-400" />
                        <span>X / Twitter</span>
                      </span>
                      <ExternalLink className="w-3 h-3 text-primary-dim" />
                    </a>

                    {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                      <button
                        type="button"
                        onClick={handleNativeShare}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-mono text-primary hover:bg-[#1E1E22] transition-colors border-t border-border/70 mt-1 pt-2"
                      >
                        <span className="flex items-center gap-2">
                          <Share2 className="w-3.5 h-3.5 text-accent-light" />
                          <span>More Options…</span>
                        </span>
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-primary-muted hover:text-primary hover:bg-surface border border-border-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-95 transition-all"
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
            className="fixed inset-x-0 top-[69px] z-40 bg-[#121214]/95 backdrop-blur-2xl border-b border-border shadow-2xl md:hidden px-6 py-8"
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
                  className="w-full text-center text-sm font-semibold tracking-wider text-primary bg-surface-elevated border border-border hover:border-accent py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 font-mono active:scale-[0.98]"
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

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCopyShareLink}
                    className="py-2.5 px-2 rounded-lg bg-[#1E1E22] border border-border text-xs font-mono text-primary flex items-center justify-center gap-1.5"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2.5 px-2 rounded-lg bg-[#1E1E22] border border-border text-xs font-mono text-primary flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(shareMessage)}`}
                    className="py-2.5 px-2 rounded-lg bg-[#1E1E22] border border-border text-xs font-mono text-primary flex items-center justify-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Email</span>
                  </a>
                </div>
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

