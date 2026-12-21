import React, { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { portfolioService } from './services/portfolioService';
import { profileService } from './services/profileService';
import { customSectionService, getInitialCustomSections } from './services/customSectionService';
import { sectionOrderService, SectionKey } from './services/sectionOrderService';
import { Profile, Project, SkillCategory, Certification, Experience, Education, SocialLink, HeroModule, CustomSection } from './types/portfolio';
import { Navbar } from './components/navigation/Navbar';
import { Footer } from './components/layout/Footer';
import { Home } from './pages/Home';
import { ProjectDetail } from './pages/ProjectDetail';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AmbientBackground } from './components/common/AmbientBackground';
import { ScrollProgress } from './components/common/ScrollProgress';
import { profileData } from './data/profile';
import { defaultHeroModules } from './data/heroModules';

// Code-split Admin CMS so visitors only download the lightweight portfolio bundle
const AdminApp = React.lazy(() =>
  import('./admin/AdminApp').then((mod) => ({ default: mod.AdminApp }))
);

// Synchronous initial data getters for instant 0ms rendering
const getInitialProfile = (): Profile => {
  const cached = localStorage.getItem('portfolio_local_profile');
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch {}
  }
  return profileData;
};

const getInitialProjects = (): Project[] => {
  const cached = localStorage.getItem('portfolio_local_projects');
  if (cached) {
    try {
      const list: Project[] = JSON.parse(cached);
      if (Array.isArray(list)) {
        return list
          .filter((p) => p.status !== 'draft')
          .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
      }
    } catch {}
  }
  return [];
};

const getInitialSkills = (): SkillCategory[] => {
  const cached = localStorage.getItem('portfolio_local_skills');
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  return [];
};

const getInitialCertifications = (): Certification[] => {
  const cached = localStorage.getItem('portfolio_local_certifications');
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  return [];
};

const getInitialExperience = (): Experience[] => {
  const cached = localStorage.getItem('portfolio_local_experience');
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  return [];
};

const getInitialEducation = (): Education[] => {
  const cached = localStorage.getItem('portfolio_local_education');
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  return [];
};

const getInitialSocialLinks = (): SocialLink[] => {
  const cached = localStorage.getItem('portfolio_local_social_links');
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  return [];
};

const getInitialHeroModules = (): HeroModule[] => {
  const cached = localStorage.getItem('portfolio_local_hero_modules');
  if (cached) {
    try {
      const parsed = JSON.parse(cached);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {}
  }
  return defaultHeroModules;
};

const getInitialRoute = (): 'home' | 'project' | 'admin' => {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash;
  const pathname = window.location.pathname;
  const search = window.location.search;

  if (
    hash.startsWith('#/admin') ||
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    hash.includes('type=recovery') ||
    hash.includes('access_token=') ||
    hash.includes('error_code=') ||
    search.includes('type=recovery') ||
    search.includes('code=')
  ) {
    return 'admin';
  }
  if (hash.startsWith('#/project/')) {
    return 'project';
  }
  return 'home';
};

const getInitialProjectSlug = (): string | null => {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  if (hash.startsWith('#/project/')) {
    return hash.replace('#/project/', '');
  }
  return null;
};

export const App: React.FC = () => {
  const [profile, setProfile] = useState<Profile>(getInitialProfile);
  const [projects, setProjects] = useState<Project[]>(getInitialProjects);
  const [skills, setSkills] = useState<SkillCategory[]>(getInitialSkills);
  const [certifications, setCertifications] = useState<Certification[]>(getInitialCertifications);
  const [experience, setExperience] = useState<Experience[]>(getInitialExperience);
  const [education, setEducation] = useState<Education[]>(getInitialEducation);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(getInitialSocialLinks);
  const [heroModules, setHeroModules] = useState<HeroModule[]>(getInitialHeroModules);
  const [customSections, setCustomSections] = useState<CustomSection[]>(getInitialCustomSections);
  
  const [heroKey, setHeroKey] = useState(0);
  const [sectionOrder, setSectionOrder] = useState<SectionKey[]>(() =>
    sectionOrderService.getSectionOrder()
  );
  const [isEditingHeroLayout, setIsEditingHeroLayout] = useState(false);
  const [currentRoute, setCurrentRoute] = useState<'home' | 'project' | 'admin'>(getInitialRoute);
  const [hasVisitedAdmin, setHasVisitedAdmin] = useState(() => getInitialRoute() === 'admin');
  const [selectedProjectSlug, setSelectedProjectSlug] = useState<string | null>(getInitialProjectSlug);

  useEffect(() => {
    if (currentRoute === 'admin') {
      setHasVisitedAdmin(true);
    }
  }, [currentRoute]);
  const [navTransitioning, setNavTransitioning] = useState(false);
  const navTimerRef = useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const updateViewport = () => setIsMobileViewport(window.innerWidth < 768);
    updateViewport();
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  // Background Data Revalidation from Service Layer
  const loadData = useCallback(async () => {
    try {
      const [prof, projs, skls, certs, exp, edu, soc, hMods, custSecs] = await Promise.all([
        portfolioService.getProfile(),
        portfolioService.getProjects(), // returns only published projects
        portfolioService.getSkills(),
        portfolioService.getCertifications(),
        portfolioService.getExperience(),
        portfolioService.getEducation(),
        portfolioService.getSocialLinks(),
        portfolioService.getHeroModules(),
        customSectionService.getCustomSections(),
      ]);

      if (prof) setProfile(prof);
      setProjects(projs || []);
      setSkills(skls || []);
      setCertifications(certs || []);
      setExperience(exp || []);
      setEducation(edu || []);
      setSocialLinks(soc || []);
      if (hMods && hMods.length > 0) setHeroModules(hMods);
      if (custSecs) setCustomSections(custSecs);
    } catch (err: any) {
      console.warn('Background portfolio data sync note:', err);
    }
  }, []);

  useEffect(() => {
    loadData();
    const handleOrderChange = () => {
      setSectionOrder(sectionOrderService.getSectionOrder());
    };
    window.addEventListener('portfolio-section-order-changed', handleOrderChange);
    return () => window.removeEventListener('portfolio-section-order-changed', handleOrderChange);
  }, [loadData]);

  // Hash/History Navigation Listener
  useEffect(() => {
    const handlePopState = () => {
      const hash = window.location.hash;
      const pathname = window.location.pathname;

      if (
        hash.startsWith('#/admin') ||
        pathname === '/admin' ||
        pathname.startsWith('/admin/') ||
        hash.includes('type=recovery') ||
        hash.includes('access_token=') ||
        hash.includes('error_code=') ||
        window.location.search.includes('type=recovery') ||
        window.location.search.includes('code=')
      ) {
        setCurrentRoute('admin');
        setSelectedProjectSlug(null);
      } else if (hash.startsWith('#/project/')) {
        const slug = hash.replace('#/project/', '');
        setSelectedProjectSlug(slug);
        setCurrentRoute('project');
      } else {
        setCurrentRoute('home');
        setSelectedProjectSlug(null);

        // On browser Back/Forward, jump to section if hash points to one
        if (hash && hash.startsWith('#') && !hash.startsWith('#/')) {
          const sectionId = hash.replace('#', '');
          if (['work', 'about', 'skills', 'experience', 'education', 'contact'].includes(sectionId)) {
            setTimeout(() => {
              const el = document.getElementById(sectionId);
              if (el) {
                const headerOffset = sectionId === 'contact' ? 80 : 10;
                const offsetPosition = el.getBoundingClientRect().top + window.pageYOffset - headerOffset;
                window.scrollTo({ top: Math.max(0, offsetPosition), behavior: 'instant' as ScrollBehavior });
              }
            }, 60);
            return;
          }
        }
      }
    };

    // On initial page load / browser refresh, always reset section hash back to Home screen
    const initialHash = window.location.hash;
    if (
      initialHash &&
      initialHash.startsWith('#') &&
      !initialHash.startsWith('#/') &&
      ['work', 'about', 'skills', 'experience', 'education', 'contact'].includes(initialHash.replace('#', ''))
    ) {
      window.history.replaceState(null, '', '#/');
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      handlePopState();
    }

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Dynamic Document Title and SEO Meta Updater
  useEffect(() => {
    if (currentRoute === 'admin') {
      document.title = 'CMS Admin Dashboard — Sudhir Sharma Portfolio';
    } else if (currentRoute === 'project' && selectedProjectSlug) {
      const activeProject = projects.find((p) => p.slug === selectedProjectSlug);
      if (activeProject) {
        document.title = `${activeProject.title} — Sudhir Sharma Case Study`;
      } else {
        document.title = 'Project Case Study — Sudhir Sharma Portfolio';
      }
    } else {
      document.title = 'Sudhir Sharma — AI & Software Developer';
    }
  }, [currentRoute, selectedProjectSlug, projects]);

  const handleNavigate = (route: string, sectionId?: string) => {
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }

    if (route === 'home') {
      const isSwitchingRoute = currentRoute !== 'home' || selectedProjectSlug !== null;

      const performNavigation = () => {
        setCurrentRoute('home');
        setSelectedProjectSlug(null);

        if (!sectionId || sectionId === 'hero') {
          setHeroKey((k) => k + 1);
        }

        const hash = sectionId && sectionId !== 'hero' ? `#${sectionId}` : '#/';
        window.history.pushState(null, '', hash);

        const jumpToTarget = () => {
          if (sectionId && sectionId !== 'hero') {
            const el = document.getElementById(sectionId);
            if (el) {
              const headerOffset = sectionId === 'contact' ? 80 : 10;
              const offsetPosition = el.getBoundingClientRect().top + window.pageYOffset - headerOffset;
              window.scrollTo({
                top: Math.max(0, offsetPosition),
                behavior: 'instant' as ScrollBehavior,
              });
            }
          } else {
            window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          }
        };

        if (isSwitchingRoute) {
          setTimeout(jumpToTarget, 40);
        } else {
          jumpToTarget();
        }
      };

      if (shouldReduceMotion) {
        performNavigation();
        return;
      }

      setNavTransitioning(true);
      navTimerRef.current = window.setTimeout(() => {
        performNavigation();
        requestAnimationFrame(() => setNavTransitioning(false));
        navTimerRef.current = null;
      }, 150);
    } else if (route === 'admin') {
      setNavTransitioning(false);
      setCurrentRoute('admin');
      window.history.pushState(null, '', '#/admin');
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleSelectProject = (project: Project) => {
    setSelectedProjectSlug(project.slug);
    setCurrentRoute('project');
    window.history.pushState(null, '', `#/project/${project.slug}`);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleBackToWork = () => {
    setCurrentRoute('home');
    setSelectedProjectSlug(null);
    window.history.pushState(null, '', '#work');
    setTimeout(() => {
      const el = document.getElementById('work');
      if (el) {
        const headerOffset = 10;
        const offsetPosition = el.getBoundingClientRect().top + window.pageYOffset - headerOffset;
        window.scrollTo({ top: Math.max(0, offsetPosition), behavior: 'instant' as ScrollBehavior });
      }
    }, 60);
  };

  const handleBackToHome = () => {
    setCurrentRoute('home');
    setSelectedProjectSlug(null);
    setHeroKey((k) => k + 1);
    setSectionOrder(sectionOrderService.getSectionOrder());
    window.history.pushState(null, '', '#/');
    window.scrollTo({ top: 0, behavior: 'auto' });
    loadData();
  };

  const handleScrollToTop = () => {
    setHeroKey((k) => k + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedProject = projects.find((p) => p.slug === selectedProjectSlug) || projects[0];

  return (
    <>
      {hasVisitedAdmin && (
        <div className={currentRoute === 'admin' ? 'block' : 'hidden'}>
          <ErrorBoundary fallbackTitle="Admin Portal Error" fallbackMessage="An error occurred inside the Admin Portal.">
            <Suspense
              fallback={
                <div className="min-h-screen bg-background flex items-center justify-center">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
                    <span className="text-xs font-mono text-primary-dim uppercase tracking-widest">
                      Loading Admin Dashboard...
                    </span>
                  </div>
                </div>
              }
            >
              <AdminApp
                onViewSite={handleBackToHome}
                onOpenHeroLayoutEditor={() => {
                  loadData();
                  setCurrentRoute('home');
                  setIsEditingHeroLayout(true);
                  window.history.pushState(null, '', '#/');
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
              />
            </Suspense>
          </ErrorBoundary>
        </div>
      )}

      {currentRoute !== 'admin' && (
        <ErrorBoundary fallbackTitle="Portfolio Layout Error" fallbackMessage="An error occurred rendering this section.">
          <div className="min-h-screen bg-background text-primary flex flex-col justify-between selection:bg-accent/30 selection:text-white relative overflow-x-clip">
        {/* Multi-Layered Technical Background Atmosphere */}
        <AmbientBackground
          showWebAnimation={
            isMobileViewport
              ? profile.showWebAnimationMobile !== false
              : profile.showWebAnimation !== false
          }
        />
        <ScrollProgress />

        <Navbar
          profile={profile}
          currentRoute={currentRoute}
          sectionOrder={sectionOrder.filter((key) => {
            if (key === 'work') return projects.length > 0;
            if (key === 'skills') return skills.length > 0 || certifications.length > 0;
            if (key === 'experience') return experience.length > 0;
            if (key === 'education') return education.length > 0;
            return true;
          })}
          onNavigate={handleNavigate}
        />

        <motion.div
          animate={
            shouldReduceMotion
              ? { opacity: 1, y: 0 }
              : navTransitioning
                ? { opacity: 0, y: -8 }
                : { opacity: 1, y: 0 }
          }
          transition={{
            duration: navTransitioning ? 0.14 : 0.28,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="flex-1 relative z-10"
        >
          {currentRoute === 'home' ? (
            <Home
              profile={profile}
              projects={projects}
              skills={skills}
              certifications={certifications}
              experience={experience}
              education={education}
              socialLinks={socialLinks}
              heroModules={heroModules}
              customSections={customSections}
              sectionOrder={sectionOrder}
              heroKey={heroKey}
              isEditingHeroLayout={isEditingHeroLayout}
              onUpdateHeroProfile={(updated) => setProfile(updated)}
              onSaveHeroProfile={async (updated) => {
                const res = await profileService.updateProfile(updated);
                if (res.success) {
                  setProfile(updated);
                  setIsEditingHeroLayout(false);
                }
                return res;
              }}
              onCloseHeroLayoutEditor={() => {
                setIsEditingHeroLayout(false);
                loadData();
                setCurrentRoute('admin');
                window.history.pushState(null, '', '#/admin/profile');
              }}
              onSelectProject={handleSelectProject}
              onNavigate={handleNavigate}
            />
          ) : selectedProject ? (
            <ProjectDetail
              project={selectedProject}
              onBack={handleBackToWork}
              onSelectProject={handleSelectProject}
              allProjects={projects}
            />
          ) : (
            <div className="min-h-[60vh] flex items-center justify-center p-8 text-center">
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-primary uppercase">Project Not Found</h2>
                <p className="text-xs text-primary-muted font-mono">
                  The requested case study could not be located or is in draft mode.
                </p>
                <button
                  onClick={handleBackToWork}
                  className="px-4 py-2 rounded bg-surface border border-border text-xs font-mono text-accent-light"
                >
                  Return to Portfolio
                </button>
              </div>
            </div>
          )}
        </motion.div>

        <Footer
          profile={profile}
          socialLinks={socialLinks}
          onScrollToTop={handleScrollToTop}
          onAdminNavigate={() => handleNavigate('admin')}
        />
      </div>
    </ErrorBoundary>
      )}
    </>
  );
};
