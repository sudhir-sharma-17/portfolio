import React from 'react';
import {
  FolderGit2,
  Cpu,
  Award,
  Briefcase,
  GraduationCap,
  Sparkles,
  ArrowUpRight,
  Plus,
  UserCheck,
  Database,
  ExternalLink,
  Boxes,
  Layers
} from 'lucide-react';
import { AdminTab } from './AdminLayout';
import { Project, Profile, SkillCategory, Certification, Experience, Education, CustomSection } from '../types/portfolio';
import { isSupabaseConfigured } from '../services/supabase';

interface DashboardOverviewProps {
  profile: Profile;
  projects: Project[];
  skills: SkillCategory[];
  certifications?: Certification[];
  experience: Experience[];
  education: Education[];
  customSections?: CustomSection[];
  onNavigateTab: (tab: AdminTab) => void;
  onViewSite: () => void;
  onEditProject: (project: Project) => void;
  onNewProject: () => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  profile,
  projects,
  skills,
  certifications = [],
  experience,
  education,
  customSections = [],
  onNavigateTab,
  onViewSite,
  onEditProject,
  onNewProject,
}) => {
  const isConnected = isSupabaseConfigured();
  const totalSkillsCount = skills.reduce((acc, cat) => acc + cat.skills.length, 0);
  const featuredCount = projects.filter((p) => p.featured).length;

  const statCards = [
    {
      title: 'TOTAL PROJECTS',
      value: projects.length,
      subtitle: `${featuredCount} featured on homepage`,
      icon: <FolderGit2 className="w-5 h-5 text-indigo-400" />,
      tab: 'projects' as AdminTab,
      badgeColor: 'bg-indigo-950/60 border-indigo-800/40 text-indigo-300',
    },
    {
      title: 'ACTIVE SKILLS',
      value: totalSkillsCount,
      subtitle: `Across ${skills.length} categories`,
      icon: <Cpu className="w-5 h-5 text-purple-400" />,
      tab: 'skills' as AdminTab,
      badgeColor: 'bg-purple-950/60 border-purple-800/40 text-purple-300',
    },
    {
      title: 'CERTIFICATIONS',
      value: certifications.length,
      subtitle: 'Verified credentials',
      icon: <Award className="w-5 h-5 text-amber-400" />,
      tab: 'certifications' as AdminTab,
      badgeColor: 'bg-amber-950/60 border-amber-800/40 text-amber-300',
    },
    {
      title: 'WORK EXPERIENCE',
      value: experience.length,
      subtitle: 'Career milestones',
      icon: <Briefcase className="w-5 h-5 text-emerald-400" />,
      tab: 'experience' as AdminTab,
      badgeColor: 'bg-emerald-950/60 border-emerald-800/40 text-emerald-300',
    },
    {
      title: 'EDUCATION',
      value: education.length,
      subtitle: 'Academic qualifications',
      icon: <GraduationCap className="w-5 h-5 text-cyan-400" />,
      tab: 'education' as AdminTab,
      badgeColor: 'bg-cyan-950/60 border-cyan-800/40 text-cyan-300',
    },
    {
      title: 'HERO MODULES',
      value: 5,
      subtitle: 'SYS.01 to SYS.05 boxes',
      icon: <Boxes className="w-5 h-5 text-emerald-400" />,
      tab: 'hero-modules' as AdminTab,
      badgeColor: 'bg-emerald-950/60 border-emerald-800/40 text-emerald-300',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Top Banner / Welcome */}
      <div className="bg-surface border border-border rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-widest text-accent-light uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>PORTFOLIO CONTENT MANAGEMENT</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Welcome back, {profile.name}
          </h2>
          <p className="text-sm text-primary-muted max-w-xl leading-relaxed">
            Update your public portfolio in real-time. Changes are stored in Supabase and served dynamically to visitors worldwide.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="relative z-10 flex flex-wrap gap-3">
          <button
            onClick={onNewProject}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold text-xs tracking-wider uppercase transition-colors shadow-lg shadow-accent/20"
          >
            <Plus className="w-4 h-4" />
            <span>ADD PROJECT</span>
          </button>

          <button
            onClick={() => onNavigateTab('profile')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 border border-border text-primary font-semibold text-xs tracking-wider uppercase transition-colors"
          >
            <UserCheck className="w-4 h-4 text-accent-light" />
            <span>EDIT PROFILE</span>
          </button>

          <button
            onClick={onViewSite}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white text-black hover:bg-primary-muted font-semibold text-xs tracking-wider uppercase transition-colors"
          >
            <span>VIEW WEBSITE</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Database Status Alert */}
      {!isConnected && (
        <div className="bg-amber-950/20 border border-amber-800/40 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-amber-200">
                Operating in Local Storage Fallback Mode
              </h3>
              <p className="text-xs text-amber-200/70 leading-relaxed">
                Supabase credentials not yet supplied in `.env`. Your edits in this dashboard will persist locally in your browser. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to connect to your live PostgreSQL database.
              </p>
            </div>
          </div>
          <div className="flex-shrink-0">
            <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-amber-900/40 border border-amber-700/50 text-amber-300 uppercase">
              LOCAL MOCK ENGINE
            </span>
          </div>
        </div>
      )}

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => (
          <div
            key={idx}
            onClick={() => onNavigateTab(card.tab)}
            className="bg-surface border border-border hover:border-accent/40 rounded-xl p-5 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-start justify-between mb-4">
              <span className="text-[11px] font-mono text-primary-dim tracking-wider uppercase">
                {card.title}
              </span>
              <div className={`p-2 rounded-lg border ${card.badgeColor}`}>
                {card.icon}
              </div>
            </div>

            <div>
              <div className="text-3xl font-extrabold text-white tracking-tight group-hover:text-accent-light transition-colors">
                {card.value}
              </div>
              <div className="text-xs text-primary-muted mt-1 flex items-center justify-between">
                <span>{card.subtitle}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-primary-dim group-hover:text-accent-light transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          </div>
        ))}

        {customSections.map((sec) => (
          <div
            key={sec.id}
            onClick={() => onNavigateTab('custom-sections')}
            className="bg-surface border border-border hover:border-accent/40 rounded-xl p-5 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-start justify-between mb-4">
              <span className="text-[11px] font-mono text-primary-dim tracking-wider uppercase pr-2">
                {sec.title}
              </span>
              <div className="p-2 rounded-lg border bg-rose-950/60 border-rose-800/40 text-rose-300">
                <Layers className="w-5 h-5 text-rose-400" />
              </div>
            </div>

            <div>
              <div className="text-3xl font-extrabold text-white tracking-tight group-hover:text-accent-light transition-colors">
                {sec.items.length}
              </div>
              <div className="text-xs text-primary-muted mt-1 flex items-center justify-between">
                <span>{sec.visible !== false ? 'Live on Home screen' : 'Hidden on Home'}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-primary-dim group-hover:text-accent-light transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          </div>
        ))}

        {/* Add New Home Screen Section Trigger */}
        <button
          type="button"
          onClick={() => onNavigateTab('custom-sections')}
          className="bg-surface/40 border border-dashed border-border hover:border-accent/60 hover:bg-surface rounded-xl p-5 transition-all cursor-pointer group flex flex-col items-center justify-center text-center min-h-[132px]"
        >
          <div className="w-9 h-9 rounded-lg bg-surface-elevated border border-border group-hover:border-accent/40 flex items-center justify-center text-primary-muted group-hover:text-accent-light transition-colors mb-2.5">
            <Plus className="w-4 h-4" />
          </div>
          <span className="text-xs font-mono font-semibold tracking-wider text-primary group-hover:text-white uppercase">
            Add Box / Section
          </span>
          <span className="text-[11px] text-primary-dim mt-1">
            Add section to Home screen
          </span>
        </button>
      </div>

      {/* Recent Projects Table / Overview */}
      <div className="bg-surface border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-bold text-white uppercase tracking-wider">
              Portfolio Projects &amp; Case Studies
            </h3>
            <p className="text-xs text-primary-dim font-mono mt-0.5">
              Manage showcase projects, case studies, and live links
            </p>
          </div>

          <button
            onClick={() => onNavigateTab('projects')}
            className="text-xs font-mono text-accent-light hover:underline flex items-center gap-1"
          >
            <span>Manage All ({projects.length})</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-surface-elevated border border-border hover:border-border-strong rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">{project.title}</span>
                  {project.featured && (
                    <span className="px-2 py-0.5 text-[10px] font-mono font-semibold text-accent-light bg-accent/15 border border-accent/30 rounded uppercase">
                      Featured
                    </span>
                  )}
                </div>
                <p className="text-xs text-primary-muted line-clamp-1">
                  {project.shortDescription}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {project.technologies.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 text-[10px] font-mono bg-surface text-primary-dim rounded border border-border"
                    >
                      {tech}
                    </span>
                  ))}
                  {project.technologies.length > 4 && (
                    <span className="text-[10px] font-mono text-primary-dim self-center">
                      +{project.technologies.length - 4} more
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center flex-shrink-0">
                <button
                  onClick={() => onEditProject(project)}
                  className="px-3 py-1.5 rounded text-xs font-mono font-semibold text-primary hover:text-white bg-surface border border-border hover:border-primary-dim transition-colors"
                >
                  Edit Project
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
