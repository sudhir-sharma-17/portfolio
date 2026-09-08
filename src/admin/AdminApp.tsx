import React, { useState, useEffect } from 'react';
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

  // Check auth state on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await authService.getCurrentUser();
        setCurrentUser(user);
      } catch (err) {
        console.error('Auth verification error:', err);
      } finally {
        setAuthChecked(true);
      }
    };

    checkAuth();

    const { unsubscribe } = authService.onAuthStateChange((user) => {
      setCurrentUser(user);
    });

    return () => unsubscribe();
  }, []);

  // Fetch portfolio data (includeDrafts=true for admin)
  const loadPortfolioData = async () => {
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
  };

  useEffect(() => {
    if (currentUser) {
      loadPortfolioData();
    }
  }, [currentUser]);

  const handleLogout = async () => {
    await authService.signOut();
    setCurrentUser(null);
    setActiveTab('dashboard');
  };

  const handleEditProject = (project: Project) => {
    setEditingProject(project);
    setIsCreatingProject(false);
    setActiveTab('projects');
  };

  const handleNewProject = () => {
    setEditingProject(null);
    setIsCreatingProject(true);
    setActiveTab('projects');
  };

  const handleProjectSaved = () => {
    setEditingProject(null);
    setIsCreatingProject(false);
    loadPortfolioData();
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
          <span className="text-xs font-mono text-primary-dim uppercase tracking-widest">
            Verifying Admin Credentials...
          </span>
        </div>
      </div>
    );
  }

  // Not logged in -> Show Login View
  if (!currentUser) {
    return (
      <ToastProvider>
        <Login
          onSuccess={(user) => {
            setCurrentUser(user);
          }}
          onBackToSite={onViewSite}
        />
      </ToastProvider>
    );
  }

  // Loading data for admin dashboard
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

  return (
    <ToastProvider>
      <ErrorBoundary fallbackTitle="CMS Dashboard Error" fallbackMessage="An error occurred inside the admin panel. Please reload or return to the website.">
        <AdminLayout
          activeTab={activeTab}
          onSelectTab={(tab) => {
            setActiveTab(tab);
            setEditingProject(null);
            setIsCreatingProject(false);
          }}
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
              onNavigateTab={(tab) => {
                setActiveTab(tab);
                setEditingProject(null);
                setIsCreatingProject(false);
              }}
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
