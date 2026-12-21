import React, { useState, useMemo } from 'react';
import { Project } from '../../types/portfolio';
import { ProjectCard } from './ProjectCard';
import { Sparkles, FolderGit2 } from 'lucide-react';
import { ScrollReveal } from '../common/ScrollReveal';

interface SelectedWorkProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

export const SelectedWork: React.FC<SelectedWorkProps> = ({ projects, onSelectProject }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const sortedProjects = useMemo(
    () => [...projects].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)),
    [projects]
  );

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(sortedProjects.map((p) => p.category).filter(Boolean))
    );
    return ['ALL', ...unique];
  }, [sortedProjects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'ALL') return sortedProjects;
    return sortedProjects.filter((p) => p.category === selectedCategory);
  }, [sortedProjects, selectedCategory]);

  if (!projects || projects.length === 0) {
    return null;
  }

  return (
    <section id="work" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
      {/* Subtle Restrained Ambient Transition Light */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[650px] h-[280px] bg-white/[0.025] rounded-full blur-[140px] pointer-events-none"
        aria-hidden="true"
      />

      {/* Section Header */}
      <ScrollReveal className="mb-10 text-left relative z-10">
        <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-2.5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>01 / SELECTED WORK</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tightest uppercase text-gradient-mono">
          SELECTED WORK
        </h2>
        <p className="mt-3 text-sm sm:text-base text-primary-muted max-w-xl font-normal leading-relaxed">
          Selected projects exploring AI, software development, embedded systems, and practical technology.
        </p>

        {/* Category Filter Bar */}
        {categories.length > 2 && (
          <div className="flex flex-wrap items-center gap-2 mt-6">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-mono uppercase tracking-wider border transition-colors ${
                    isActive
                      ? 'bg-white text-zinc-950 border-white font-bold'
                      : 'bg-surface border-border text-primary-muted hover:text-white hover:border-border-strong'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </ScrollReveal>

      {/* Projects Grid or Empty State */}
      {projects.length === 0 ? (
        <div className="p-12 text-center bg-surface border border-border rounded-xl space-y-3 relative z-10">
          <FolderGit2 className="w-8 h-8 text-primary-dim mx-auto" />
          <h3 className="text-base font-bold text-primary uppercase tracking-wider">
            No Published Projects Available Yet
          </h3>
          <p className="text-xs text-primary-muted font-mono max-w-md mx-auto">
            Projects published through the CMS Admin panel will automatically appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 lg:gap-8 relative z-10 items-stretch">
          {filteredProjects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              onSelect={onSelectProject}
            />
          ))}
        </div>
      )}
    </section>
  );
};
