import React from 'react';
import { Project } from '../../types/portfolio';
import { ProjectCard } from './ProjectCard';
import { Sparkles, FolderGit2 } from 'lucide-react';
import { ScrollReveal } from '../common/ScrollReveal';

interface SelectedWorkProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

export const SelectedWork: React.FC<SelectedWorkProps> = ({ projects, onSelectProject }) => {
  // Sort projects strictly by CMS display order
  const sortedProjects = [...projects].sort(
    (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
  );

  // Purely data-driven: if any project is marked featured, the first featured project in CMS display order receives the hero showcase card
  const primaryFeatured = sortedProjects.find((p) => p.featured) || null;
  const secondaryProjects = primaryFeatured
    ? sortedProjects.filter((p) => p.id !== primaryFeatured.id)
    : sortedProjects;

  return (
    <section id="work" className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-border-subtle/80 relative">
      {/* Subtle Restrained Ambient Transition Light */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[650px] h-[280px] bg-accent/5 rounded-full blur-[140px] pointer-events-none"
        aria-hidden="true"
      />

      {/* Section Header */}
      <ScrollReveal className="mb-14 text-left relative z-10">
        <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-2.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>01 / SELECTED WORK</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tightest uppercase">
          SELECTED WORK
        </h2>
        <p className="mt-3 text-sm sm:text-base text-primary-muted max-w-xl font-normal leading-relaxed">
          Selected projects exploring AI, software development, embedded systems, and practical technology.
        </p>
      </ScrollReveal>

      {/* Projects Grid or Empty State */}
      {projects.length === 0 ? (
        <div className="p-12 text-center bg-surface border border-border rounded-xl space-y-3 relative z-10">
          <FolderGit2 className="w-8 h-8 text-primary-dim mx-auto" />
          <h3 className="text-base font-bold text-white uppercase tracking-wider">
            No Published Projects Available Yet
          </h3>
          <p className="text-xs text-primary-muted font-mono max-w-md mx-auto">
            Projects published through the CMS Admin panel will automatically appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-8 lg:space-y-10 relative z-10">
          {/* Primary Featured Showcase (if exists) */}
          {primaryFeatured && (
            <div className="w-full">
              <ProjectCard
                project={primaryFeatured}
                index={0}
                onSelect={onSelectProject}
                isPrimaryFeatured
              />
            </div>
          )}

          {/* Secondary / Supporting Grid */}
          {secondaryProjects.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
              {secondaryProjects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  index={primaryFeatured ? index + 1 : index}
                  onSelect={onSelectProject}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};


