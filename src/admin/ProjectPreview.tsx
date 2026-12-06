import React from 'react';
import { ArrowLeft, Eye, CheckCircle2 } from 'lucide-react';
import { Project } from '../types/portfolio';

import { ProjectDetail } from '../pages/ProjectDetail';
interface ProjectPreviewProps {
  project: Project;
  onBackToEditor: () => void;
  onPublishAndSave?: () => void;
}

export const ProjectPreview: React.FC<ProjectPreviewProps> = ({
  project,
  onBackToEditor,
  onPublishAndSave,
}) => {
  const isDraft = project.status === 'draft';

  return (
    <div className="min-h-screen bg-background text-primary">
      {/* Sticky Top Preview Action Bar */}
      <div className="sticky top-0 z-50 bg-surface/95 backdrop-blur-md border-b border-accent/40 px-4 sm:px-8 py-3 shadow-xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-md bg-accent/20 border border-accent/40 text-accent-light">
            <Eye className="w-4 h-4" />
          </div>
          <div>
            <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider block">
              PREVIEW MODE — PUBLIC CASE STUDY LAYOUT
            </span>
            <span className="text-[10px] font-mono text-primary-dim">
              This preview reflects exactly how visitors will see this project.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase ${
              isDraft
                ? 'bg-amber-950/50 border border-amber-800/50 text-amber-300'
                : 'bg-emerald-950/50 border border-emerald-800/50 text-emerald-300'
            }`}
          >
            {isDraft ? '○ Draft Project' : '● Published Project'}
          </span>

          {isDraft && onPublishAndSave && (
            <button
              onClick={onPublishAndSave}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs font-mono tracking-wider uppercase transition-colors"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>PUBLISH PROJECT</span>
            </button>
          )}

          <button
            onClick={onBackToEditor}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold text-xs font-mono tracking-wider uppercase transition-colors shadow-sm"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>RETURN TO EDITOR</span>
          </button>
        </div>
      </div>

      {/* Embedded Public Project Detail Component */}
      <ProjectDetail
        project={project}
        onBack={onBackToEditor}
        onSelectProject={() => {}}
        allProjects={[project]}
      />
    </div>
  );
};
