import React, { useState, useEffect, useCallback } from 'react';
import { portfolioService } from './services/portfolioService';
import { Profile, Project, SkillCategory, Certification, Experience, Education, SocialLink } from './types/portfolio';
import { Navbar } from './components/navigation/Navbar';
import { Footer } from './components/layout/Footer';
import { Home } from './pages/Home';
import { ProjectDetail } from './pages/ProjectDetail';
import { AdminApp } from './admin/AdminApp';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { AmbientBackground } from './components/common/AmbientBackground';
import { RefreshCw, AlertCircle } from 'lucide-react';

export const App: React.FC = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<SkillCategory[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  
  const [currentRoute, setCurrentRoute] = useState<'home' | 'project' | 'admin'>('home');
  const [selectedProjectSlug, setSelectedProjectSlug] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Initial Data Fetching from Service Layer (connected to Supabase with fallback)
  const loadData = useCallback(async () => {
    setLoading(true);
    setFetchError(null);
    try {
      const [prof, projs, skls, certs, exp, edu, soc] = await Promise.all([
        portfolioService.getProfile(),
        portfolioService.getProjects(), // returns only published projects
        portfolioService.getSkills(),
        portfolioService.getCertifications(),
        portfolioService.getExperience(),
        portfolioService.getEducation(),
        portfolioService.getSocialLinks(),
      ]);

      setProfile(prof);
      setProjects(projs);
      setSkills(skls);
      setCertifications(certs);
      setExperience(exp);
      setEducation(edu);
      setSocialLinks(soc);
    } catch (err: any) {
      console.error('Failed to load portfolio data:', err);
      setFetchError('Unable to load portfolio content. Please check your connection or retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Hash/History Navigation Listener
  useEffect(() => {
    const handlePopState = () => {
      const hash = window.location.hash;
      const pathname = window.location.pathname;

      if (
        hash.startsWith('#/admin') ||
        pathname === '/admin' ||
        pathname.startsWith('/admin/')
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
      }
    };

    handlePopState();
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
    if (route === 'home') {
      setCurrentRoute('home');
      setSelectedProjectSlug(null);
      window.history.pushState(null, '', '#/');
      loadData();

      if (sectionId) {
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        }, 100);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else if (route === 'admin') {
      setCurrentRoute('admin');
      window.history.pushState(null, '', '#/admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectProject = (project: Project) => {
    setSelectedProjectSlug(project.slug);
    setCurrentRoute('project');
    window.history.pushState(null, '', `#/project/${project.slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToWork = () => {
    setCurrentRoute('home');
    setSelectedProjectSlug(null);
    window.history.pushState(null, '', '#/');
    setTimeout(() => {
      const el = document.getElementById('work');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 50);
  };

  const handleBackToHome = () => {
    setCurrentRoute('home');
    setSelectedProjectSlug(null);
    window.history.pushState(null, '', '#/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    loadData();
  };

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Dedicated Admin Portal View
  if (currentRoute === 'admin') {
    return (
      <ErrorBoundary fallbackTitle="Admin Portal Error" fallbackMessage="An error occurred inside the Admin Portal.">
        <AdminApp onViewSite={handleBackToHome} />
      </ErrorBoundary>
    );
  }

  // Graceful Error State
  if (fetchError && !profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="bg-surface border border-red-800/60 rounded-2xl p-8 max-w-md w-full shadow-2xl text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-red-950/60 border border-red-800/60 flex items-center justify-center mx-auto text-red-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-white uppercase">Content Loading Error</h2>
          <p className="text-xs text-primary-muted font-mono leading-relaxed">{fetchError}</p>
          <button
            onClick={() => loadData()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-mono font-semibold uppercase transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry Connection</span>
          </button>
        </div>
      </div>
    );
  }

  // Subtle Loading State (No blank screen)
  if (loading || !profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          <span className="text-xs font-mono text-primary-dim uppercase tracking-widest">
            Loading System Architecture...
          </span>
        </div>
      </div>
    );
  }

  const selectedProject = projects.find((p) => p.slug === selectedProjectSlug) || projects[0];

  return (
    <ErrorBoundary fallbackTitle="Portfolio Layout Error" fallbackMessage="An error occurred rendering this section.">
      <div className="min-h-screen bg-background text-primary flex flex-col justify-between selection:bg-accent/30 selection:text-white relative">
        {/* Multi-Layered Technical Background Atmosphere */}
        <AmbientBackground />

        <Navbar
          profile={profile}
          currentRoute={currentRoute}
          onNavigate={handleNavigate}
        />

        <div className="flex-1 relative z-10">
          {currentRoute === 'home' ? (
            <Home
              profile={profile}
              projects={projects}
              skills={skills}
              certifications={certifications}
              experience={experience}
              education={education}
              socialLinks={socialLinks}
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
                <h2 className="text-xl font-bold text-white uppercase">Project Not Found</h2>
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
        </div>

        <Footer
          profile={profile}
          socialLinks={socialLinks}
          onScrollToTop={handleScrollToTop}
          onAdminNavigate={() => handleNavigate('admin')}
        />
      </div>
    </ErrorBoundary>
  );
};
