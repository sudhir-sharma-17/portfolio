import React, { useState, useEffect, useCallback } from 'react';
import { AdminLayout, AdminTab } from './AdminLayout';
import { Login } from './Login';
import { ForgotPassword } from './ForgotPassword';
import { ResetPassword } from './ResetPassword';
import { DashboardOverview } from './DashboardOverview';
import { ProfileEditor } from './ProfileEditor';
import { ProjectsManager } from './ProjectsManager';
import { ProjectEditor } from './ProjectEditor';
import { SkillsManager } from './SkillsManager';
import { CertificationsManager } from './CertificationsManager';
import { ExperienceManager } from './ExperienceManager';
import { EducationManager } from './EducationManager';
import { SocialLinksManager } from './SocialLinksManager';
import { HeroModulesManager } from './HeroModulesManager';
import { CustomSectionsManager } from './CustomSectionsManager';
import { authService } from '../services/supabase';
import { portfolioService } from '../services/portfolioService';
import { projectService } from '../services/projectService';
import { customSectionService } from '../services/customSectionService';
import { Profile, Project, SkillCategory, Certification, Experience, Education, SocialLink, CustomSection } from '../types/portfolio';
import { ToastProvider } from '../components/common/Toast';
import { ErrorBoundary } from '../components/common/ErrorBoundary';

interface AdminAppProps {
  onViewSite: () => void;
  onOpenHeroLayoutEditor?: () => void;
}

export type AdminAuthView = 'login' | 'forgot-password' | 'reset-password';

interface ParsedSubroute {
  isAuthView: boolean;
  authView: AdminAuthView;
  tab: AdminTab;
}

const parseSubroute = (): ParsedSubroute => {
  const hash = window.location.hash;
  const path = window.location.pathname;
  const search = window.location.search;

  // Supabase password recovery detection
  if (
    search.includes('code=') ||
    search.includes('type=recovery') ||
    search.includes('error=') ||
    hash.includes('code=') ||
    hash.includes('type=recovery') ||
    hash.includes('access_token=') ||
    hash.includes('error=') ||
    hash.includes('error_code=') ||
    hash.startsWith('#/admin/reset-password') ||
    path.startsWith('/admin/reset-password')
  ) {
    return { isAuthView: true, authView: 'reset-password', tab: 'dashboard' };
  }

  let target = '';
  if (hash.startsWith('#/admin')) {
    target = hash.replace('#/admin', '').replace(/^\//, '');
  } else if (path.startsWith('/admin')) {
    target = path.replace('/admin', '').replace(/^\//, '');
  }

  // Remove trailing slashes or query params if any
  target = target.split('?')[0].replace(/\/$/, '');

  if (target === 'login') {
    return { isAuthView: true, authView: 'login', tab: 'dashboard' };
  }
  if (target === 'forgot-password') {
    return { isAuthView: true, authView: 'forgot-password', tab: 'dashboard' };
  }
  if (target === 'reset-password') {
    return { isAuthView: true, authView: 'reset-password', tab: 'dashboard' };
  }

  const tabMap: Record<string, AdminTab> = {
    '': 'dashboard',
    dashboard: 'dashboard',
    projects: 'projects',
    skills: 'skills',
    certifications: 'certifications',
    experience: 'experience',
    education: 'education',
    'custom-sections': 'custom-sections',
    profile: 'profile',
    resume: 'profile',
    'social-links': 'social-links',
    settings: 'dashboard',
  };

  const tab = tabMap[target] || 'dashboard';
  return { isAuthView: false, authView: 'login', tab };
};

export const AdminApp: React.FC<AdminAppProps> = ({ onViewSite, onOpenHeroLayoutEditor }) => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [visitedTabs, setVisitedTabs] = useState<Set<AdminTab>>(() => new Set(['dashboard']));
  const [authView, setAuthView] = useState<AdminAuthView | null>('login');

  useEffect(() => {
    setVisitedTabs((prev) => {
      if (prev.has(activeTab)) return prev;
      const next = new Set(prev);
      next.add(activeTab);
      return next;
    });
  }, [activeTab]);

  // Sub-view for project editing
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isCreatingProject, setIsCreatingProject] = useState(false);

  // Portfolio Data State
  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<SkillCategory[]>([]);
  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [customSections, setCustomSections] = useState<CustomSection[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Check auth state and enforce route protection on mount
  useEffect(() => {
    let isMounted = true;

    const checkAuth = async () => {
      try {
        const user = await authService.getCurrentUser();
        if (!isMounted) return;

        setCurrentUser(user);
        const { isAuthView, authView: parsedAuthView, tab } = parseSubroute();

        if (parsedAuthView === 'reset-password') {
          setAuthView('reset-password');
        } else if (parsedAuthView === 'forgot-password') {
          setAuthView('forgot-password');
        } else if (!user) {
          // Unauthenticated users trying to access protected routes are redirected to /admin/login
          setAuthView('login');
          window.history.replaceState(null, '', '#/admin/login');
        } else {
          // Authenticated users on /admin/login are redirected to /admin or requested tab
          if (isAuthView) {
            setAuthView(null);
            window.history.replaceState(null, '', '#/admin');
            setActiveTab('dashboard');
          } else {
            setAuthView(null);
            setActiveTab(tab);
          }
        }
      } catch (err) {
        console.error('Auth verification error:', err);
        if (isMounted) {
          setAuthView('login');
          window.history.replaceState(null, '', '#/admin/login');
        }
      } finally {
        if (isMounted) {
          setAuthChecked(true);
        }
      }
    };

    checkAuth();

    const { unsubscribe } = authService.onAuthStateChange((user, event) => {
      if (!isMounted) return;
      setCurrentUser(user);

      if (event === 'PASSWORD_RECOVERY') {
        setAuthView('reset-password');
        window.history.replaceState(null, '', '#/admin/reset-password');
      } else if (!user) {
        const { authView: parsedAuthView } = parseSubroute();
        if (parsedAuthView === 'forgot-password' || parsedAuthView === 'reset-password') {
          setAuthView(parsedAuthView);
        } else {
          setAuthView('login');
          window.history.replaceState(null, '', '#/admin/login');
        }
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  // Listen to popstate changes within admin portal
  useEffect(() => {
    const handleAdminPopState = () => {
      const { isAuthView, authView: parsedAuthView, tab } = parseSubroute();
      if (!currentUser) {
        if (parsedAuthView === 'forgot-password' || parsedAuthView === 'reset-password') {
          setAuthView(parsedAuthView);
        } else {
          setAuthView('login');
          window.history.replaceState(null, '', '#/admin/login');
        }
      } else if (currentUser) {
        if (parsedAuthView === 'reset-password') {
          setAuthView('reset-password');
        } else if (isAuthView) {
          setAuthView(null);
          window.history.replaceState(null, '', '#/admin');
          setActiveTab('dashboard');
        } else {
          setAuthView(null);
          setActiveTab(tab);
        }
      }
    };

    window.addEventListener('popstate', handleAdminPopState);
    return () => window.removeEventListener('popstate', handleAdminPopState);
  }, [currentUser]);

  // Fetch portfolio data (includeDrafts=true for admin view)
  const loadPortfolioData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [prof, projs, skls, certs, exp, edu, soc, custSecs] = await Promise.all([
        portfolioService.getProfile(),
        projectService.getProjects(true), // Include draft projects in admin view
        portfolioService.getSkills(),
        portfolioService.getCertifications(),
        portfolioService.getExperience(),
        portfolioService.getEducation(),
        portfolioService.getSocialLinks(),
        customSectionService.getCustomSections(),
      ]);

      setProfile(prof);
      setProjects(projs);
      setSkills(skls);
      setCertifications(certs);
      setExperience(exp);
      setEducation(edu);
      setSocialLinks(soc);
      setCustomSections(custSecs);
    } catch (err) {
      console.error('Failed to load portfolio CMS state:', err);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadPortfolioData();
    }
  }, [currentUser, loadPortfolioData]);

  const navigateToAuth = (view: AdminAuthView) => {
    setAuthView(view);
    const hash =
      view === 'forgot-password'
        ? '#/admin/forgot-password'
        : view === 'reset-password'
        ? '#/admin/reset-password'
        : '#/admin/login';
    window.history.pushState(null, '', hash);
  };

  const handlePasswordResetSuccess = () => {
    if (currentUser) {
      setAuthView(null);
      setActiveTab('dashboard');
      window.history.replaceState(null, '', '#/admin');
    } else {
      navigateToAuth('login');
    }
  };

  const handleLoginSuccess = (user: any) => {
    setCurrentUser(user);
    setAuthView(null);
    setActiveTab('dashboard');
    window.history.replaceState(null, '', '#/admin');
  };

  const handleLogout = async () => {
    await authService.signOut();
    setCurrentUser(null);
    setAuthView('login');
    setActiveTab('dashboard');
    setEditingProject(null);
    setIsCreatingProject(false);
    window.history.pushState(null, '', '#/admin/login');
  };

  const handleSelectTab = (tab: AdminTab) => {
    // Clicking "Projects" while already on Projects returns to list; switching to another tab preserves unsaved ProjectEditor state
    if (tab === 'projects' && activeTab === 'projects') {
      setEditingProject(null);
      setIsCreatingProject(false);
    }
    setActiveTab(tab);
    setAuthView(null);
    const newHash = tab === 'dashboard' ? '#/admin' : `#/admin/${tab}`;
    window.history.pushState(null, '', newHash);
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setIsCreatingProject(false);
    setActiveTab('projects');
    window.history.pushState(null, '', '#/admin/projects');
  };

  const handleNewProject = () => {
    setEditingProject(null);
    setIsCreatingProject(true);
    setActiveTab('projects');
    window.history.pushState(null, '', '#/admin/projects');
  };

  const handleProjectSaved = () => {
    setEditingProject(null);
    setIsCreatingProject(false);
    loadPortfolioData();
  };

  // 1. Session check in progress — Avoid screen flashing
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          <span className="text-xs font-mono text-primary-dim uppercase tracking-widest">
            Verifying Admin Authentication...
          </span>
        </div>
      </div>
    );
  }

  // 2. Dedicated Auth Views (Forgot Password, Reset Password, or Login)
  if (authView === 'forgot-password') {
    return (
      <ToastProvider>
        <ForgotPassword
          onBackToLogin={() => navigateToAuth('login')}
          onBackToSite={onViewSite}
        />
      </ToastProvider>
    );
  }

  if (authView === 'reset-password') {
    return (
      <ToastProvider>
        <ResetPassword
          onSuccess={handlePasswordResetSuccess}
          onBackToLogin={() => navigateToAuth('login')}
          onBackToSite={onViewSite}
          onRequestNewLink={() => navigateToAuth('forgot-password')}
        />
      </ToastProvider>
    );
  }

  if (!currentUser || authView === 'login') {
    return (
      <ToastProvider>
        <Login
          onSuccess={handleLoginSuccess}
          onBackToSite={onViewSite}
          onForgotPassword={() => navigateToAuth('forgot-password')}
        />
      </ToastProvider>
    );
  }

  // 3. Authenticated -> Loading portfolio data
  if (loadingData || !profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          <span className="text-xs font-mono text-primary-dim uppercase tracking-widest">
            Loading CMS Dashboard...
          </span>
        </div>
      </div>
    );
  }

  // 4. Authenticated -> Render Full Protected CMS Admin Layout
  return (
    <ToastProvider>
      <ErrorBoundary fallbackTitle="CMS Dashboard Error" fallbackMessage="An error occurred inside the admin panel. Please reload or return to the website.">
        <AdminLayout
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onLogout={handleLogout}
          onViewSite={onViewSite}
          userEmail={currentUser.email}
        >
          {visitedTabs.has('dashboard') && (
            <div className={activeTab === 'dashboard' ? 'block' : 'hidden'}>
              <DashboardOverview
                profile={profile}
                projects={projects}
                skills={skills}
                certifications={certifications}
                experience={experience}
                education={education}
                customSections={customSections}
                onNavigateTab={handleSelectTab}
                onViewSite={onViewSite}
                onEditProject={handleEditProject}
                onNewProject={handleNewProject}
              />
            </div>
          )}

          {visitedTabs.has('profile') && (
            <div className={activeTab === 'profile' ? 'block' : 'hidden'}>
              <ProfileEditor
                initialProfile={profile}
                onProfileUpdated={(updated) => {
                  setProfile(updated);
                }}
                onOpenVisualEditor={onOpenHeroLayoutEditor}
              />
            </div>
          )}

          {visitedTabs.has('hero-modules') && (
            <div className={activeTab === 'hero-modules' ? 'block' : 'hidden'}>
              <HeroModulesManager
                onRefresh={loadPortfolioData}
              />
            </div>
          )}

          {visitedTabs.has('projects') && (
            <div className={activeTab === 'projects' ? 'block' : 'hidden'}>
              {editingProject !== null || isCreatingProject ? (
                <ProjectEditor
                  initialProject={editingProject}
                  onBack={() => {
                    setEditingProject(null);
                    setIsCreatingProject(false);
                  }}
                  onSaved={handleProjectSaved}
                />
              ) : (
                <ProjectsManager
                  projects={projects}
                  onRefreshProjects={loadPortfolioData}
                  onEditProject={handleEditProject}
                  onNewProject={handleNewProject}
                />
              )}
            </div>
          )}

          {visitedTabs.has('skills') && (
            <div className={activeTab === 'skills' ? 'block' : 'hidden'}>
              <SkillsManager
                categories={skills}
                onRefresh={loadPortfolioData}
              />
            </div>
          )}

          {visitedTabs.has('certifications') && (
            <div className={activeTab === 'certifications' ? 'block' : 'hidden'}>
              <CertificationsManager
                certifications={certifications}
                onRefresh={loadPortfolioData}
              />
            </div>
          )}

          {visitedTabs.has('experience') && (
            <div className={activeTab === 'experience' ? 'block' : 'hidden'}>
              <ExperienceManager
                experienceList={experience}
                onRefresh={loadPortfolioData}
              />
            </div>
          )}

          {visitedTabs.has('education') && (
            <div className={activeTab === 'education' ? 'block' : 'hidden'}>
              <EducationManager
                educationList={education}
                onRefresh={loadPortfolioData}
              />
            </div>
          )}

          {visitedTabs.has('custom-sections') && (
            <div className={activeTab === 'custom-sections' ? 'block' : 'hidden'}>
              <CustomSectionsManager
                initialSections={customSections}
                onSectionsUpdated={(updated) => setCustomSections(updated)}
              />
            </div>
          )}

          {visitedTabs.has('social-links') && (
            <div className={activeTab === 'social-links' ? 'block' : 'hidden'}>
              <SocialLinksManager
                links={socialLinks}
                onRefresh={loadPortfolioData}
              />
            </div>
          )}
        </AdminLayout>
      </ErrorBoundary>
    </ToastProvider>
  );
};
