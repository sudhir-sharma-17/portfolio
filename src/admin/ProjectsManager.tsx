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

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === projects.length - 1)
    ) {
      return;
    }

    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const currentList = [...projects];
    
    // Swap items
    const temp = currentList[index];
    currentList[index] = currentList[targetIdx];
    currentList[targetIdx] = temp;

    // Update display orders
    for (let i = 0; i < currentList.length; i++) {
      currentList[i].displayOrder = i + 1;
      await projectService.saveProject(currentList[i]);
    }

    onRefreshProjects();
    toast.info('Display order updated.');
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
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight uppercase">
            Project &amp; Case Study Management
          </h2>
          <p className="text-xs text-primary-dim font-mono mt-1">
            Manage display ordering (lower numbers appear first), featured prominence, publishing status, and case studies
          </p>
        </div>

        <button
          onClick={onNewProject}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold text-xs tracking-wider uppercase transition-colors shadow-lg shadow-accent/20 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ ADD NEW PROJECT</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-border pb-3">
        <button
          onClick={() => setStatusFilter('all')}
          className={`px-3 py-1 rounded text-xs font-mono transition-colors uppercase ${
            statusFilter === 'all'
              ? 'bg-surface-elevated text-white border border-border font-bold'
              : 'text-primary-dim hover:text-white'
          }`}
        >
          All Projects ({projects.length})
        </button>
        <button
          onClick={() => setStatusFilter('published')}
          className={`px-3 py-1 rounded text-xs font-mono transition-colors uppercase flex items-center gap-1.5 ${
            statusFilter === 'published'
              ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 font-bold'
              : 'text-primary-dim hover:text-white'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Published ({projects.filter((p) => p.status !== 'draft').length})</span>
        </button>
        <button
          onClick={() => setStatusFilter('draft')}
          className={`px-3 py-1 rounded text-xs font-mono transition-colors uppercase flex items-center gap-1.5 ${
            statusFilter === 'draft'
              ? 'bg-amber-950/60 text-amber-300 border border-amber-800/60 font-bold'
              : 'text-primary-dim hover:text-white'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span>Drafts ({projects.filter((p) => p.status === 'draft').length})</span>
        </button>
      </div>

      {/* Projects List / Table */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        {filteredProjects.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <FolderGit2 className="w-8 h-8 text-primary-dim mx-auto" />
            <h3 className="text-sm font-bold text-white uppercase">
              {statusFilter === 'all' ? 'No Projects Added Yet' : `No ${statusFilter} Projects`}
            </h3>
            <p className="text-xs text-primary-muted font-mono">
              Click "+ Add New Project" to create your portfolio showcase item.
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
                      <div className="flex items-center gap-1">
                        <div className="flex flex-col gap-0.5">
                          <button
                            onClick={() => handleMoveOrder(idx, 'up')}
                            disabled={idx === 0}
                            className="p-0.5 rounded bg-surface-elevated hover:bg-border text-primary-muted hover:text-white disabled:opacity-20 transition-colors"
                            title="Move up in display order"
                            aria-label="Move project up"
                          >
                            <ChevronUp className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => handleMoveOrder(idx, 'down')}
                            disabled={idx === filteredProjects.length - 1}
                            className="p-0.5 rounded bg-surface-elevated hover:bg-border text-primary-muted hover:text-white disabled:opacity-20 transition-colors"
                            title="Move down in display order"
                            aria-label="Move project down"
                          >
                            <ChevronDown className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex flex-col items-center">
                          <label className="sr-only">Display Order for {project.title}</label>
                          <input
                            type="number"
                            min="1"
                            value={project.displayOrder ?? idx + 1}
                            onChange={async (e) => {
                              const newOrder = parseInt(e.target.value) || 1;
                              const updated = { ...project, displayOrder: newOrder };
                              await projectService.saveProject(updated);
                              onRefreshProjects();
                            }}
                            className="w-12 px-1.5 py-1 text-center font-mono text-xs font-bold text-white bg-surface-elevated border border-border focus:border-accent rounded"
                            title="Display Order (lower numbers appear first)"
                          />
                        </div>
                      </div>
                      <span className="text-[9px] font-mono text-primary-dim tracking-tighter">
                        ORDER
                      </span>
                    </div>

                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-white truncate">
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
                              ? 'bg-amber-950/50 border border-amber-800/50 text-amber-300 hover:bg-amber-900/60'
                              : 'bg-emerald-950/50 border border-emerald-800/50 text-emerald-300 hover:bg-emerald-900/60'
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
                          <span className="px-2 py-0.5 text-[10px] font-mono text-amber-300 bg-amber-950/40 border border-amber-800/40 rounded flex items-center gap-1 uppercase">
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
                          ? 'bg-amber-950/40 border-amber-800/60 text-amber-300 hover:bg-amber-900/50'
                          : 'bg-surface border-border text-primary-dim hover:text-white'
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
                        className="p-2 rounded bg-surface hover:bg-surface-elevated border border-border text-primary-muted hover:text-white transition-colors"
                        title="View public page in new tab"
                        aria-label="View public page"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    )}

                    <button
                      onClick={() => onEditProject(project)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-surface hover:bg-surface-elevated border border-border text-xs font-mono font-semibold text-primary hover:text-white transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-accent-light" />
                      <span>EDIT / PREVIEW</span>
                    </button>

                    <button
                      onClick={() => setDeletingProject(project)}
                      className="p-2 rounded bg-red-950/30 hover:bg-red-950/60 border border-red-800/40 text-red-400 hover:text-red-200 transition-colors"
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
