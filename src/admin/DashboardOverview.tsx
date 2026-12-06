import React, { useState } from 'react';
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
  Layers,
  GripVertical,
  User,
  Mail,
  RotateCcw,
  Save,
  Pencil,
  Check
} from 'lucide-react';
import { AdminTab } from './AdminLayout';
import { Project, Profile, SkillCategory, Certification, Experience, Education, CustomSection } from '../types/portfolio';
import { isSupabaseConfigured } from '../services/supabase';
import {
  DEFAULT_DASHBOARD_CARD_ORDER,
  DEFAULT_NAV_LABELS,
  SectionKey,
  sectionOrderService,
} from '../services/sectionOrderService';
import { useToast } from '../components/common/Toast';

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
  const toast = useToast();
  const isConnected = isSupabaseConfigured();
  const totalSkillsCount = skills.reduce((acc, cat) => acc + cat.skills.length, 0);
  const featuredCount = projects.filter((p) => p.featured).length;

  const [savedOrder, setSavedOrder] = useState<string[]>(() =>
    sectionOrderService.getDashboardCardOrder()
  );
  const [cardOrder, setCardOrder] = useState<string[]>(() =>
    sectionOrderService.getDashboardCardOrder()
  );
  const [savedLabels, setSavedLabels] = useState<Record<SectionKey, string>>(() =>
    sectionOrderService.getNavLabels()
  );
  const [navLabels, setNavLabels] = useState<Record<SectionKey, string>>(() =>
    sectionOrderService.getNavLabels()
  );
  const [editingLabelKey, setEditingLabelKey] = useState<SectionKey | null>(null);
  const [editingLabelValue, setEditingLabelValue] = useState<string>('');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  const hasUnsavedChanges =
    JSON.stringify(cardOrder) !== JSON.stringify(savedOrder) ||
    JSON.stringify(navLabels) !== JSON.stringify(savedLabels);

  const cardMap: Record<
    string,
    {
      id: string;
      navKey?: SectionKey;
      title: string;
      navLabel: string;
      value: number | string;
      subtitle: string;
      icon: React.ReactNode;
      tab: AdminTab;
      badgeColor: string;
    }
  > = {
    work: {
      id: 'work',
      navKey: 'work',
      title: 'TOTAL PROJECTS',
      navLabel: `NAV: ${navLabels.work}`,
      value: projects.length,
      subtitle: `${featuredCount} featured on homepage`,
      icon: <FolderGit2 className="w-5 h-5 text-indigo-400" />,
      tab: 'projects',
      badgeColor: 'bg-indigo-950/50 border-indigo-800/50 text-indigo-300',
    },
    about: {
      id: 'about',
      navKey: 'about',
      title: 'ABOUT ME',
      navLabel: `NAV: ${navLabels.about}`,
      value: profile.aboutHighlights?.length || 3,
      subtitle: 'Bio & highlight cards',
      icon: <User className="w-5 h-5 text-zinc-300" />,
      tab: 'profile',
      badgeColor: 'bg-zinc-800/70 border-zinc-700 text-zinc-300',
    },
    skills: {
      id: 'skills',
      navKey: 'skills',
      title: 'ACTIVE SKILLS',
      navLabel: `NAV: ${navLabels.skills}`,
      value: totalSkillsCount,
      subtitle: `Across ${skills.length} categories`,
      icon: <Cpu className="w-5 h-5 text-purple-400" />,
      tab: 'skills',
      badgeColor: 'bg-purple-950/50 border-purple-800/50 text-purple-300',
    },
    certifications: {
      id: 'certifications',
      title: 'CERTIFICATIONS',
      navLabel: `IN: ${navLabels.skills}`,
      value: certifications.length,
      subtitle: 'Verified credentials',
      icon: <Award className="w-5 h-5 text-amber-400" />,
      tab: 'certifications',
      badgeColor: 'bg-amber-950/50 border-amber-800/50 text-amber-300',
    },
    experience: {
      id: 'experience',
      navKey: 'experience',
      title: 'WORK EXPERIENCE',
      navLabel: `NAV: ${navLabels.experience}`,
      value: experience.length,
      subtitle: 'Career milestones',
      icon: <Briefcase className="w-5 h-5 text-emerald-400" />,
      tab: 'experience',
      badgeColor: 'bg-emerald-950/50 border-emerald-800/50 text-emerald-300',
    },
    education: {
      id: 'education',
      navKey: 'education',
      title: 'EDUCATION',
      navLabel: `NAV: ${navLabels.education}`,
      value: education.length,
      subtitle: 'Academic qualifications',
      icon: <GraduationCap className="w-5 h-5 text-cyan-400" />,
      tab: 'education',
      badgeColor: 'bg-cyan-950/50 border-cyan-800/50 text-cyan-300',
    },
    'hero-modules': {
      id: 'hero-modules',
      title: 'HERO MODULES',
      navLabel: 'HOME HERO',
      value: 5,
      subtitle: 'SYS.01 to SYS.05 boxes',
      icon: <Boxes className="w-5 h-5 text-emerald-400" />,
      tab: 'hero-modules',
      badgeColor: 'bg-emerald-950/50 border-emerald-800/50 text-emerald-300',
    },
    contact: {
      id: 'contact',
      navKey: 'contact',
      title: 'CONTACT',
      navLabel: `NAV: ${navLabels.contact}`,
      value: profile.email ? '1' : '0',
      subtitle: 'Email & social links',
      icon: <Mail className="w-5 h-5 text-teal-400" />,
      tab: 'social-links',
      badgeColor: 'bg-teal-950/50 border-teal-800/50 text-teal-300',
    },
  };

  const orderedCards = cardOrder
    .map((id) => cardMap[id])
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const handleDropCard = (targetId: string) => {
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    const next = [...cardOrder];
    const fromIdx = next.indexOf(draggedId);
    const toIdx = next.indexOf(targetId);
    if (fromIdx === -1 || toIdx === -1) return;
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    setCardOrder(next);
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleResetOrder = () => {
    setCardOrder(DEFAULT_DASHBOARD_CARD_ORDER);
    setNavLabels({ ...DEFAULT_NAV_LABELS });
    setEditingLabelKey(null);
  };

  const handleSaveOrder = () => {
    sectionOrderService.saveDashboardCardOrder(cardOrder);
    sectionOrderService.saveNavLabels(navLabels);
    setSavedOrder(cardOrder);
    setSavedLabels({ ...navLabels });
    toast.success('Section order & navbar labels saved!');
  };

  const commitLabelEdit = (key: SectionKey) => {
    const trimmed = editingLabelValue.trim();
    if (trimmed) {
      setNavLabels((prev) => ({ ...prev, [key]: trimmed.toUpperCase() }));
    }
    setEditingLabelKey(null);
  };

  return (
    <div className="space-y-8">
      {/* Top Banner / Welcome */}
      <div className="card-silver-beam bg-surface border border-border rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-widest text-accent-light uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            <span>PORTFOLIO CONTENT MANAGEMENT</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight">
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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-white hover:bg-accent-hover font-semibold text-xs tracking-wider uppercase transition-colors"
          >
            <span>VIEW WEBSITE</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Database Status Alert */}
      {!isConnected && (
        <div className="bg-amber-950/50 border border-amber-800/50 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Database className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-amber-300">
                Operating in Local Storage Fallback Mode
              </h3>
              <p className="text-xs text-amber-300/70 leading-relaxed">
                Supabase credentials not yet supplied in `.env`. Your edits in this dashboard will persist locally in your browser. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to connect to your live PostgreSQL database.
              </p>
            </div>
          </div>
          <div className="flex-shrink-0">
            <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-amber-900/50 border border-amber-800/50 text-amber-300 uppercase">
              LOCAL MOCK ENGINE
            </span>
          </div>
        </div>
      )}

      {/* Metric Stat Cards (Drag & Drop to Reorder Page & Navbar Sequence) */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono text-primary-dim">
            <GripVertical className="w-3.5 h-3.5" />
            <span>Drag &amp; drop boxes to reorder both your Home page sections and Navbar links</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetOrder}
              className="inline-flex items-center gap-1.5 text-[11px] font-mono text-primary-muted hover:text-primary px-2.5 py-1.5 rounded border border-border bg-surface hover:bg-surface-elevated transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Order</span>
            </button>
            <button
              type="button"
              onClick={handleSaveOrder}
              disabled={!hasUnsavedChanges}
              className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider px-3.5 py-1.5 rounded transition-colors ${
                hasUnsavedChanges
                  ? 'bg-accent hover:bg-accent-hover text-white shadow-sm'
                  : 'bg-surface-elevated text-primary-dim border border-border cursor-not-allowed'
              }`}
            >
              <Save className="w-3 h-3" />
              <span>{hasUnsavedChanges ? 'Save Changes' : 'Saved'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {orderedCards.map((card) => (
            <div
              key={card.id}
              draggable
              onDragStart={() => setDraggedId(card.id)}
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOverId !== card.id) setDragOverId(card.id);
              }}
              onDrop={() => handleDropCard(card.id)}
              onDragEnd={() => {
                setDraggedId(null);
                setDragOverId(null);
              }}
              onClick={() => onNavigateTab(card.tab)}
              className={`card-silver-beam bg-surface border rounded-xl p-5 transition-all cursor-grab active:cursor-grabbing group flex flex-col justify-between ${
                dragOverId === card.id && draggedId !== card.id
                  ? 'border-accent ring-2 ring-accent/25 scale-[1.02]'
                  : draggedId === card.id
                    ? 'opacity-50 border-dashed border-accent'
                    : 'border-border hover:border-accent/40'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <GripVertical className="w-3.5 h-3.5 text-primary-dim/70 group-hover:text-primary transition-colors flex-shrink-0" />
                    <span className="text-[11px] font-mono text-primary-dim tracking-wider uppercase">
                      {card.title}
                    </span>
                  </div>
                  {card.navKey && editingLabelKey === card.navKey ? (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1"
                    >
                      <span className="text-[9px] font-mono text-primary-dim uppercase">NAV:</span>
                      <input
                        type="text"
                        autoFocus
                        value={editingLabelValue}
                        maxLength={18}
                        onChange={(e) => setEditingLabelValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            commitLabelEdit(card.navKey!);
                          } else if (e.key === 'Escape') {
                            setEditingLabelKey(null);
                          }
                        }}
                        onBlur={() => commitLabelEdit(card.navKey!)}
                        className="w-24 px-1.5 py-0.5 text-[10px] font-mono font-semibold uppercase rounded bg-[#0A0A0A] border border-accent text-primary outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => commitLabelEdit(card.navKey!)}
                        className="p-0.5 rounded bg-accent/20 text-accent-light hover:text-white"
                        title="Apply label"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                    </div>
                  ) : card.navKey ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingLabelKey(card.navKey!);
                        setEditingLabelValue(navLabels[card.navKey!]);
                      }}
                      title="Click to rename Navbar label"
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[9px] font-mono font-semibold tracking-wider uppercase rounded bg-surface-elevated border border-border hover:border-accent/60 text-primary-muted hover:text-primary transition-colors"
                    >
                      <span>{card.navLabel}</span>
                      <Pencil className="w-2.5 h-2.5 opacity-70" />
                    </button>
                  ) : (
                    <span className="inline-block px-2 py-0.5 text-[9px] font-mono font-semibold tracking-wider uppercase rounded bg-surface-elevated border border-border text-primary-muted">
                      {card.navLabel}
                    </span>
                  )}
                </div>
                <div className={`p-2 rounded-lg border ${card.badgeColor}`}>
                  {card.icon}
                </div>
              </div>

              <div>
                <div className="text-3xl font-extrabold text-primary tracking-tight group-hover:text-accent-light transition-colors">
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
            className="card-silver-beam bg-surface border border-border rounded-xl p-5 transition-all cursor-pointer group flex flex-col justify-between"
          >
            <div className="flex items-start justify-between mb-4">
              <span className="text-[11px] font-mono text-primary-dim tracking-wider uppercase pr-2">
                {sec.title}
              </span>
              <div className="p-2 rounded-lg border bg-rose-950/50 border-rose-800/50 text-rose-300">
                <Layers className="w-5 h-5 text-rose-400" />
              </div>
            </div>

            <div>
              <div className="text-3xl font-extrabold text-primary tracking-tight group-hover:text-accent-light transition-colors">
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
          className="card-silver-beam bg-[#121214]/40 border border-dashed border-border rounded-xl p-5 transition-all cursor-pointer group flex flex-col items-center justify-center text-center min-h-[132px]"
        >
          <div className="w-9 h-9 rounded-lg bg-surface-elevated border border-border group-hover:border-accent/40 flex items-center justify-center text-primary-muted group-hover:text-accent-light transition-colors mb-2.5">
            <Plus className="w-4 h-4" />
          </div>
          <span className="text-xs font-mono font-semibold tracking-wider text-primary group-hover:text-primary uppercase">
            Add Box / Section
          </span>
          <span className="text-[11px] text-primary-dim mt-1">
            Add section to Home screen
          </span>
        </button>
        </div>
      </div>

      {/* Recent Projects Table / Overview */}
      <div className="card-silver-beam bg-surface border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-base font-bold text-primary uppercase tracking-wider">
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
                  <span className="text-sm font-bold text-primary">{project.title}</span>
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
                  className="px-3 py-1.5 rounded text-xs font-mono font-semibold text-primary hover:text-primary bg-surface border border-border hover:border-primary-dim transition-colors"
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
