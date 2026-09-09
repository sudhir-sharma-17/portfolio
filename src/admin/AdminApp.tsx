import React, { useState, useEffect, useCallback } from 'react';
import { AdminLayout, AdminTab } from './AdminLayout';
import { Login } from './Login';
import { DashboardOverview } from './DashboardOverview';
import { ProfileEditor } from './ProfileEditor';
import { ProjectsManager } from './ProjectsManager';
import { ProjectEditor } from './ProjectEditor';
import { SkillsManager } from './SkillsManager';
import { CertificationsManager } from './CertificationsManager';
import { ExperienceManager } from './ExperienceManager';
import { EducationManager } from './EducationManager';
import { SocialLinksManager } from './SocialLinksManager';
import { authService } from '../services/supabase';
import { portfolioService } from '../services/portfolioService';
import { projectService } from '../services/projectService';
import { Profile, Project, SkillCategory, Certification, Experience, Education, SocialLink } from '../types/portfolio';
import { ToastProvider } from '../components/common/Toast';
import { ErrorBoundary } from '../components/common/ErrorBoundary';

interface AdminAppProps {
  onViewSite: () => void;
}

const parseSubroute = (): { isLogin: boolean; tab: AdminTab } => {
  const hash = window.location.hash;
  const path = window.location.pathname;

  let target = '';
  if (hash.startsWith('#/admin')) {
    target = hash.replace('#/admin', '').replace(/^\//, '');
  } else if (path.startsWith('/admin')) {
    target = path.replace('/admin', '').replace(/^\//, '');
  }

  // Remove trailing slashes or query params if any
  target = target.split('?')[0].replace(/\/$/, '');

  if (target === 'login') {
    return { isLogin: true, tab: 'dashboard' };
  }

  const tabMap: Record<string, AdminTab> = {
    '': 'dashboard',
    dashboard: 'dashboard',
    projects: 'projects',
    skills: 'skills',
    certifications: 'certifications',
    experience: 'experience',
    education: 'education',
    profile: 'profile',
    resume: 'profile',
    'social-links': 'social-links',
    settings: 'dashboard',
  };

  const tab = tabMap[target] || 'dashboard';
  return { isLogin: false, tab };
};

export const AdminApp: React.FC<AdminAppProps> = ({ onViewSite }) => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');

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
  const [loadingData, setLoadingData] = useState(true);

  // Check auth state and enforce route protection on mount
  useEffect(() => {
    let isMounted = true;

    const checkAuth = async () => {
      try {
        const user = await authService.getCurrentUser();
        if (!isMounted) return;

        setCurrentUser(user);
        const { isLogin, tab } = parseSubroute();

        if (!user) {
          // Unauthenticated users trying to access protected routes are redirected to /admin/login
          window.history.replaceState(null, '', '#/admin/login');
        } else {
          // Authenticated users on /admin/login are redirected to /admin or requested tab
          if (isLogin) {
            window.history.replaceState(null, '', '#/admin');
            setActiveTab('dashboard');
          } else {
            setActiveTab(tab);
          }
        }
      } catch (err) {
        console.error('Auth verification error:', err);
        if (isMounted) {
          window.history.replaceState(null, '', '#/admin/login');
        }
      } finally {
        if (isMounted) {
          setAuthChecked(true);
        }
      }
    };

    checkAuth();

    const { unsubscribe } = authService.onAuthStateChange((user) => {
      if (!isMounted) return;
      setCurrentUser(user);
      if (!user) {
        window.history.replaceState(null, '', '#/admin/login');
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
      const { isLogin, tab } = parseSubroute();
      if (!currentUser && !isLogin) {
        window.history.replaceState(null, '', '#/admin/login');
      } else if (currentUser) {
        if (isLogin) {
          window.history.replaceState(null, '', '#/admin');
          setActiveTab('dashboard');
        } else {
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
      const [prof, projs, skls, certs, exp, edu, soc] = await Promise.all([
        portfolioService.getProfile(),
        projectService.getProjects(true), // Include draft projects in admin view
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

  const handleLoginSuccess = (user: any) => {
    setCurrentUser(user);
    setActiveTab('dashboard');
    window.history.replaceState(null, '', '#/admin');
  };

  const handleLogout = async () => {
    await authService.signOut();
    setCurrentUser(null);
    setActiveTab('dashboard');
    setEditingProject(null);
    setIsCreatingProject(false);
    window.history.pushState(null, '', '#/admin/login');
  };

  const handleSelectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setEditingProject(null);
    setIsCreatingProject(false);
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

  // 2. Unauthenticated -> Show Login View
  if (!currentUser) {
    return (
      <ToastProvider>
        <Login
          onSuccess={handleLoginSuccess}
          onBackToSite={onViewSite}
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
          {activeTab === 'dashboard' && (
            <DashboardOverview
              profile={profile}
              projects={projects}
              skills={skills}
              certifications={certifications}
              experience={experience}
              education={education}
              onNavigateTab={handleSelectTab}
              onViewSite={onViewSite}
              onEditProject={handleEditProject}
              onNewProject={handleNewProject}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileEditor
              initialProfile={profile}
              onProfileUpdated={(updated) => {
                setProfile(updated);
              }}
            />
          )}

          {activeTab === 'projects' && (
            <>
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
            </>
          )}

          {activeTab === 'skills' && (
            <SkillsManager
              categories={skills}
              onRefresh={loadPortfolioData}
            />
          )}

          {activeTab === 'certifications' && (
            <CertificationsManager
              certifications={certifications}
              onRefresh={loadPortfolioData}
            />
          )}

          {activeTab === 'experience' && (
            <ExperienceManager
              experienceList={experience}
              onRefresh={loadPortfolioData}
            />
          )}

          {activeTab === 'education' && (
            <EducationManager
              educationList={education}
              onRefresh={loadPortfolioData}
            />
          )}

          {activeTab === 'social-links' && (
            <SocialLinksManager
              links={socialLinks}
              onRefresh={loadPortfolioData}
            />
          )}
        </AdminLayout>
      </ErrorBoundary>
    </ToastProvider>
  );
};
