import React, { useState, useMemo } from 'react';
import {
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  Star,
  ChevronUp,
  ChevronDown,
  FolderGit2,
  Globe,
  EyeOff,
  Tag
} from 'lucide-react';
import { Project, ProjectStatus } from '../types/portfolio';
import { projectService } from '../services/projectService';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useToast } from '../components/common/Toast';
import { TechBadgeIcon } from '../utils/techIcons';

interface ProjectsManagerProps {
  projects: Project[];
  onRefreshProjects: () => void;
  onEditProject: (project: Project) => void;
  onNewProject: () => void;
}

export const ProjectsManager: React.FC<ProjectsManagerProps> = ({
  projects,
  onRefreshProjects,
  onEditProject,
  onNewProject,
}) => {
  const toast = useToast();
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [categories, setCategories] = useState<string[]>(() =>
    projectService.getProjectCategories(projects)
  );
  const [orderInputs, setOrderInputs] = useState<{ [id: string]: number }>({});
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);

  const allCategories = useMemo(
    () => Array.from(new Set([...categories, ...projects.map((p) => p.category).filter(Boolean)])),
    [categories, projects]
  );

  const handleAddCategory = () => {
    const trimmed = newCategoryInput.trim();
    if (!trimmed) return;
    const next = projectService.addProjectCategory(trimmed);
    setCategories(next);
    setNewCategoryInput('');
    setCategoryFilter(trimmed);
    toast.success(`Category "${trimmed}" added!`);
  };

  const handleRemoveCategory = (cat: string) => {
    const inUseCount = projects.filter((p) => p.category === cat).length;
    if (inUseCount > 0) {
      toast.info(`Reassign the ${inUseCount} project(s) in "${cat}" before removing it.`);
      return;
    }
    const next = projectService.removeProjectCategory(cat);
    setCategories(next);
    if (categoryFilter === cat) {
      setCategoryFilter('ALL');
    }
    toast.success(`Category "${cat}" removed.`);
  };

  const handleChangeProjectCategory = async (project: Project, nextCategory: string) => {
    if (project.category === nextCategory) return;
    const updated = { ...project, category: nextCategory };
    const res = await projectService.saveProject(updated);
    if (res.success) {
      onRefreshProjects();
      toast.success(`Moved "${project.title}" to "${nextCategory}".`);
    } else {
      toast.error(res.error || 'Failed to update category.');
    }
  };

  const handleToggleFeatured = async (project: Project) => {
    const updated = { ...project, featured: !project.featured };
    const res = await projectService.saveProject(updated);
    if (res.success) {
      onRefreshProjects();
      toast.success(`"${project.title}" ${updated.featured ? 'marked as featured' : 'unmarked from featured'}.`);
    } else {
      toast.error(res.error || 'Failed to update featured status.');
    }
  };

  const handleToggleStatus = async (project: Project) => {
    const nextStatus: ProjectStatus = project.status === 'published' ? 'draft' : 'published';
    const updated: Project = { ...project, status: nextStatus };
    const res = await projectService.saveProject(updated);
    if (res.success) {
      onRefreshProjects();
      toast.success(`"${project.title}" is now ${nextStatus === 'published' ? 'Published' : 'saved as Draft'}.`);
    } else {
      toast.error(res.error || 'Failed to update publishing status.');
    }
  };

  const handleSaveDirectOrder = async (project: Project) => {
    const targetOrder = orderInputs[project.id] ?? project.displayOrder ?? 1;
    setSavingOrderId(project.id);
    try {
      const currentList = [...projects].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
      const filtered = currentList.filter((p) => p.id !== project.id);
      const targetIndex = Math.max(0, Math.min(targetOrder - 1, filtered.length));
      filtered.splice(targetIndex, 0, project);

      const res = await projectService.reorderProjects(filtered);
      if (res.success) {
        onRefreshProjects();
        toast.success(`Display order saved as #${targetOrder} for "${project.title}".`);
      } else {
        toast.error(res.error || 'Failed to update order.');
      }
    } finally {
      setSavingOrderId(null);
    }
  };

  const handleMoveOrder = async (projectId: string, direction: 'up' | 'down') => {
    const currentList = [...projects].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
    const index = currentList.findIndex((p) => p.id === projectId);
    if (
      index === -1 ||
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === currentList.length - 1)
    ) {
      return;
    }

    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const temp = currentList[index];
    currentList[index] = currentList[targetIdx];
    currentList[targetIdx] = temp;

    const res = await projectService.reorderProjects(currentList);
    if (res.success) {
      onRefreshProjects();
      toast.success('Display order updated.');
    } else {
      toast.error(res.error || 'Failed to update display order.');
    }
  };

  const confirmDelete = async () => {
    if (!deletingProject) return;

    setActionLoading(true);
    try {
      const res = await projectService.deleteProject(deletingProject.id);
      if (res.success) {
        await onRefreshProjects();
        toast.success(`Deleted "${deletingProject.title}" and its case study.`);
      } else {
        toast.error(res.error || 'Failed to delete project.');
      }
    } finally {
      setActionLoading(false);
      setDeletingProject(null);
    }
  };

  const filteredProjects = projects.filter((p) => {
    if (statusFilter === 'published' && p.status === 'draft') return false;
    if (statusFilter === 'draft' && p.status !== 'draft') return false;
    if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight uppercase">
            Projects Manager
          </h2>
          <p className="text-xs text-primary-muted font-mono mt-1">
            Categorize, publish, reorder, and manage your project cards and snapshots.
          </p>
        </div>

        <button
          onClick={onNewProject}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-mono font-semibold uppercase tracking-wider transition-all duration-150 shadow-lg shadow-accent/20 active:scale-95 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Status + Category Filters & Add Category */}
      <div className="card-silver-beam bg-surface border border-border rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono text-primary-dim uppercase mr-1">Status:</span>
            {(['all', 'published', 'draft'] as const).map((filter) => {
              const isActive = statusFilter === filter;
              const count =
                filter === 'all'
                  ? projects.length
                  : projects.filter((p) => (filter === 'draft' ? p.status === 'draft' : p.status !== 'draft'))
                      .length;

              return (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`px-3 py-1 rounded-md text-xs font-mono uppercase transition-colors ${
                    isActive
                      ? 'bg-surface-elevated text-primary font-bold border border-border'
                      : 'text-primary-muted hover:text-primary'
                  }`}
                >
                  {filter} ({count})
                </button>
              );
            })}
          </div>

          {/* Add New Category */}
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newCategoryInput}
              onChange={(e) => setNewCategoryInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddCategory();
                }
              }}
              placeholder="New category name..."
              className="px-3 py-1.5 rounded-lg bg-[#0D0D0F] border border-border text-xs font-mono text-primary placeholder:text-primary-dim w-44 sm:w-52"
            />
            <button
              type="button"
              onClick={handleAddCategory}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-elevated hover:bg-border border border-border text-xs font-mono font-semibold text-primary uppercase"
            >
              <Plus className="w-3.5 h-3.5 text-accent-light" />
              <span>Category</span>
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/60">
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-primary-dim uppercase mr-1">
            <Tag className="w-3 h-3" />
            <span>Category:</span>
          </span>
          <button
            type="button"
            onClick={() => setCategoryFilter('ALL')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-mono uppercase border transition-colors ${
              categoryFilter === 'ALL'
                ? 'bg-white text-zinc-950 border-white font-bold'
                : 'bg-[#0D0D0F] border-border text-primary-muted hover:text-primary'
            }`}
          >
            ALL ({projects.length})
          </button>
          {allCategories.map((cat) => {
            const count = projects.filter((p) => p.category === cat).length;
            const isActive = categoryFilter === cat;
            return (
              <div key={cat} className="relative group/cat inline-flex">
                <button
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1 pr-3 rounded-md text-[11px] font-mono uppercase border transition-colors ${
                    isActive
                      ? 'bg-white text-zinc-950 border-white font-bold'
                      : 'bg-[#0D0D0F] border-border text-primary-muted hover:text-primary'
                  }`}
                >
                  {cat} ({count})
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveCategory(cat);
                  }}
                  title={`Remove "${cat}" category`}
                  aria-label={`Remove ${cat} category`}
                  className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#1C1C22] border border-border text-zinc-400 hover:text-red-400 hover:border-red-500/70 flex items-center justify-center text-[10px] font-bold leading-none shadow-sm transition-colors"
                >
                  -
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stacked Project Cards Grid (matching frontend design) */}
      {filteredProjects.length === 0 ? (
        <div className="card-silver-beam p-12 text-center bg-surface border border-border rounded-2xl space-y-3">
          <FolderGit2 className="w-8 h-8 text-primary-dim mx-auto" />
          <h3 className="text-sm font-bold text-primary uppercase">No Projects Found</h3>
          <p className="text-xs text-primary-muted font-mono max-w-sm mx-auto">
            {statusFilter === 'all' && categoryFilter === 'ALL'
              ? 'Create your first project case study to start showcasing work.'
              : 'No projects match the selected status or category filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7 items-stretch">
          {filteredProjects.map((project, idx) => {
            const isDraft = project.status === 'draft';
            const displayTech = (project.technologies || []).slice(0, 5);
            const extraTechCount = (project.technologies || []).length - displayTech.length;

            return (
              <div key={project.id} className="relative h-full pb-2.5 pr-2.5">
                {/* Layered stacked back sheets matching frontend card design */}
                <div
                  className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-2xl bg-[#18181D]/65 border border-border/50 pointer-events-none"
                  aria-hidden="true"
                />
                <div
                  className="absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-2xl bg-[#141418]/85 border border-border/75 pointer-events-none"
                  aria-hidden="true"
                />

                {/* Main Front CMS Card */}
                <div className="relative card-silver-beam bg-[#0E0E11] border border-border rounded-2xl p-5 sm:p-6 h-full flex flex-col justify-between gap-4 overflow-hidden shadow-xl">
                  <div className="space-y-3">
                    {/* Top Row: Category Dropdown + Status + Featured */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        value={project.category}
                        onChange={(e) => handleChangeProjectCategory(project, e.target.value)}
                        title="Change project category"
                        className="max-w-[180px] px-2.5 py-1 rounded-md bg-[#16161B] border border-border text-[11px] font-mono text-primary-muted focus:border-accent outline-none truncate"
                      >
                        {!allCategories.includes(project.category) && project.category && (
                          <option value={project.category}>{project.category}</option>
                        )}
                        {allCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleStatus(project)}
                          className={`px-2 py-0.5 text-[10px] font-mono font-semibold rounded uppercase flex items-center gap-1 transition-all ${
                            isDraft
                              ? 'bg-amber-950/50 border border-amber-800/50 text-amber-300'
                              : 'bg-emerald-950/50 border border-emerald-800/50 text-emerald-300'
                          }`}
                          title={isDraft ? 'Click to Publish' : 'Click to unpublish to Draft'}
                        >
                          {isDraft ? (
                            <>
                              <EyeOff className="w-2.5 h-2.5" /> Draft
                            </>
                          ) : (
                            <>
                              <Globe className="w-2.5 h-2.5" /> Live
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => handleToggleFeatured(project)}
                          className={`p-1 rounded border transition-colors ${
                            project.featured
                              ? 'bg-amber-950/50 border-amber-800/50 text-amber-300'
                              : 'bg-[#16161B] border-border text-primary-dim hover:text-primary'
                          }`}
                          title={project.featured ? 'Unmark featured' : 'Mark featured'}
                          aria-label="Toggle featured"
                        >
                          <Star className={`w-3.5 h-3.5 ${project.featured ? 'fill-amber-300' : ''}`} />
                        </button>
                      </div>
                    </div>

                    {/* Title & Short Description */}
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight leading-snug mb-1.5">
                        {project.title}
                      </h3>
                      <p className="text-xs text-primary-muted line-clamp-3 leading-relaxed">
                        {project.shortDescription}
                      </p>
                    </div>

                    {/* Tech Stack Chips */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {displayTech.map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1 px-2 py-0.5 text-[10.5px] font-mono bg-surface-elevated text-primary-muted rounded-md border border-border"
                        >
                          <TechBadgeIcon name={t} className="w-3 h-3 flex-shrink-0" />
                          <span>{t}</span>
                        </span>
                      ))}
                      {extraTechCount > 0 && (
                        <span className="px-2 py-0.5 text-[10px] font-mono bg-surface-subtle text-primary-dim rounded-md border border-border">
                          +{extraTechCount}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Bottom CMS Controls Bar */}
                  <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                    {/* Order Controls */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleMoveOrder(project.id, 'up')}
                        disabled={idx === 0}
                        className="p-1 rounded bg-surface-elevated hover:bg-border text-primary-muted hover:text-primary disabled:opacity-25"
                        title="Move up"
                        aria-label="Move project up"
                      >
                        <ChevronUp className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleMoveOrder(project.id, 'down')}
                        disabled={idx === filteredProjects.length - 1}
                        className="p-1 rounded bg-surface-elevated hover:bg-border text-primary-muted hover:text-primary disabled:opacity-25"
                        title="Move down"
                        aria-label="Move project down"
                      >
                        <ChevronDown className="w-3 h-3" />
                      </button>
                      <input
                        type="number"
                        min="1"
                        value={orderInputs[project.id] ?? project.displayOrder ?? idx + 1}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 1;
                          setOrderInputs((prev) => ({ ...prev, [project.id]: val }));
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveDirectOrder(project);
                        }}
                        className="w-10 px-1 py-0.5 text-center font-mono text-[11px] font-bold text-primary bg-surface-elevated border border-border rounded"
                        title="Display order"
                      />
                      <button
                        onClick={() => handleSaveDirectOrder(project)}
                        disabled={savingOrderId === project.id}
                        className="px-1.5 py-0.5 text-[9px] font-mono font-bold text-accent-light bg-accent/20 hover:bg-accent border border-accent/30 rounded disabled:opacity-50"
                        title="Save order"
                      >
                        {savingOrderId === project.id ? '...' : 'OK'}
                      </button>
                    </div>

                    {/* Edit, Open, Delete */}
                    <div className="flex items-center gap-1.5">
                      {!isDraft && (
                        <a
                          href={`#/project/${project.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-[#16161B] hover:bg-surface-elevated border border-border text-primary-muted hover:text-primary transition-colors"
                          title="View public page"
                          aria-label="View public page"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        onClick={() => onEditProject(project)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#16161B] hover:bg-surface-elevated border border-border text-[11px] font-mono font-semibold text-primary transition-colors"
                      >
                        <Edit2 className="w-3 h-3 text-accent-light" />
                        <span>EDIT</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingProject(project)}
                        className="p-1.5 rounded-lg bg-red-950/40 border border-red-800/50 text-red-400 hover:text-red-200 transition-colors"
                        title="Delete project"
                        aria-label={`Delete ${project.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deletingProject}
        title={`Delete "${deletingProject?.title}"?`}
        message="This will permanently delete this project and all associated case study sections from the database. This action cannot be undone."
        confirmLabel="CONFIRM DELETE"
        cancelLabel="CANCEL"
        variant="danger"
        isLoading={actionLoading}
        onConfirm={confirmDelete}
        onCancel={() => setDeletingProject(null)}
      />
    </div>
  );
};
