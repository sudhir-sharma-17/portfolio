import React, { useState } from 'react';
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
  EyeOff
} from 'lucide-react';
import { Project, ProjectStatus } from '../types/portfolio';
import { projectService } from '../services/projectService';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useToast } from '../components/common/Toast';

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
  const [orderInputs, setOrderInputs] = useState<{ [id: string]: number }>({});
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);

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

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === projects.length - 1)
    ) {
      return;
    }

    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const currentList = [...projects].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
    
    // Swap items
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
        onRefreshProjects();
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
    if (statusFilter === 'published') return p.status !== 'draft';
    if (statusFilter === 'draft') return p.status === 'draft';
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
            Publish, edit, reorder, and structure technical portfolio case studies.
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

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <span className="text-xs font-mono text-primary-dim uppercase mr-2">Filter:</span>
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

      {/* Projects List / Table */}
      <div className="card-silver-beam bg-surface border border-border rounded-xl overflow-hidden shadow-xl">
        {filteredProjects.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <FolderGit2 className="w-8 h-8 text-primary-dim mx-auto" />
            <h3 className="text-sm font-bold text-primary uppercase">No Projects Found</h3>
            <p className="text-xs text-primary-muted font-mono max-w-sm mx-auto">
              {statusFilter === 'all'
                ? 'Create your first project case study to start showcasing work.'
                : `No projects match the "${statusFilter}" filter.`}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredProjects.map((project, idx) => {
              const isDraft = project.status === 'draft';

              return (
                <div
                  key={project.id}
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-surface-elevated/40 transition-colors"
                >
                  {/* Left: Info & Badges */}
                  <div className="flex items-start gap-4 flex-1">
                    {/* Numeric Display Order & Reorder Controls */}
                    <div className="flex flex-col items-center gap-1 flex-shrink-0 pt-0.5">
                      <div className="flex items-center gap-1.5">
                        <div className="flex flex-col gap-0.5">
                          <button
                            onClick={() => handleMoveOrder(idx, 'up')}
                            disabled={idx === 0}
                            className="p-0.5 rounded bg-surface-elevated hover:bg-border text-primary-muted hover:text-primary disabled:opacity-20 transition-colors"
                            title="Move up in display order"
                            aria-label="Move project up"
                          >
                            <ChevronUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleMoveOrder(idx, 'down')}
                            disabled={idx === filteredProjects.length - 1}
                            className="p-0.5 rounded bg-surface-elevated hover:bg-border text-primary-muted hover:text-primary disabled:opacity-20 transition-colors"
                            title="Move down in display order"
                            aria-label="Move project down"
                          >
                            <ChevronDown className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex flex-col items-center gap-1">
                          <label className="sr-only">Display Order for {project.title}</label>
                          <input
                            type="number"
                            min="1"
                            value={orderInputs[project.id] ?? project.displayOrder ?? idx + 1}
                            onChange={(e) => {
                              const val = parseInt(e.target.value) || 1;
                              setOrderInputs((prev) => ({ ...prev, [project.id]: val }));
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                handleSaveDirectOrder(project);
                              }
                            }}
                            className="w-12 px-1.5 py-1 text-center font-mono text-xs font-bold text-primary bg-surface-elevated border border-border focus:border-accent rounded"
                            title="Display Order (lower numbers appear first)"
                          />
                          <button
                            onClick={() => handleSaveDirectOrder(project)}
                            disabled={savingOrderId === project.id}
                            className="w-full px-1 py-0.5 text-[9px] font-mono font-bold text-accent-light hover:text-primary bg-accent/20 hover:bg-accent border border-accent/30 rounded transition-all active:scale-95 disabled:opacity-50"
                            title="Save display order"
                          >
                            {savingOrderId === project.id ? '...' : 'SAVE'}
                          </button>
                        </div>
                      </div>
                      <span className="text-[9px] font-mono text-primary-dim tracking-tighter">
                        ORDER
                      </span>
                    </div>

                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-primary truncate">
                          {project.title}
                        </h3>
                        <span className="px-2 py-0.5 text-[10px] font-mono text-accent-light bg-accent/10 border border-accent/30 rounded uppercase">
                          {project.category}
                        </span>

                        {/* Status Badge */}
                        <button
                          onClick={() => handleToggleStatus(project)}
                          className={`px-2 py-0.5 text-[10px] font-mono font-semibold rounded uppercase flex items-center gap-1 transition-all ${
                            isDraft
                              ? 'bg-amber-950/50 border border-amber-800/50 text-amber-300 hover:bg-amber-900/50'
                              : 'bg-emerald-950/50 border border-emerald-800/50 text-emerald-300 hover:bg-emerald-900/50'
                          }`}
                          title={isDraft ? 'Click to Publish' : 'Click to unpublish to Draft'}
                        >
                          {isDraft ? (
                            <>
                              <EyeOff className="w-2.5 h-2.5" /> Draft
                            </>
                          ) : (
                            <>
                              <Globe className="w-2.5 h-2.5" /> Published
                            </>
                          )}
                        </button>

                        {project.featured && (
                          <span className="px-2 py-0.5 text-[10px] font-mono text-amber-300 bg-amber-950/50 border border-amber-800/50 rounded flex items-center gap-1 uppercase">
                            <Star className="w-2.5 h-2.5 fill-amber-300" /> Featured
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-primary-muted line-clamp-2 leading-relaxed">
                        {project.shortDescription}
                      </p>

                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        {project.technologies.map((t) => (
                          <span
                            key={t}
                            className="px-2 py-0.5 text-[10px] font-mono bg-surface text-primary-dim rounded border border-border"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 self-end md:self-center flex-shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-border/50 w-full md:w-auto justify-end">
                    <button
                      onClick={() => handleToggleFeatured(project)}
                      className={`p-2 rounded border text-xs font-mono transition-colors ${
                        project.featured
                          ? 'bg-amber-950/50 border-amber-800/50 text-amber-300 hover:bg-amber-900/50'
                          : 'bg-surface border-border text-primary-dim hover:text-primary'
                      }`}
                      title={project.featured ? 'Unmark featured' : 'Mark featured'}
                      aria-label="Toggle featured"
                    >
                      <Star className={`w-4 h-4 ${project.featured ? 'fill-amber-300' : ''}`} />
                    </button>

                    {!isDraft && (
                      <a
                        href={`#/project/${project.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded bg-surface hover:bg-surface-elevated border border-border text-primary-muted hover:text-primary transition-colors"
                        title="View public page in new tab"
                        aria-label="View public page"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}

                    <button
                      onClick={() => onEditProject(project)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-surface hover:bg-surface-elevated border border-border text-xs font-mono font-semibold text-primary hover:text-primary transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-accent-light" />
                      <span>EDIT / PREVIEW</span>
                    </button>

                    <button
                      onClick={() => setDeletingProject(project)}
                      className="p-2 rounded bg-red-950/50 hover:bg-red-950/50 border border-red-800/50 text-red-400 hover:text-red-200 transition-colors"
                      title="Delete project"
                      aria-label={`Delete ${project.title}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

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
