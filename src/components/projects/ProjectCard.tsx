import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles, Layers, Star } from 'lucide-react';
import { Project } from '../../types/portfolio';
import { ProjectVisualMockup } from './ProjectVisualMockup';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
  index: number;
  isPrimaryFeatured?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onSelect,
  index,
  isPrimaryFeatured = false,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const allTech = project.technologies || [];
  const maxChips = isPrimaryFeatured ? 6 : 4;
  const displayTech = allTech.slice(0, maxChips);
  const remainingCount = allTech.length - maxChips;

  return (
    <motion.article
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{
        duration: shouldReduceMotion ? 0.01 : 0.55,
        delay: index * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      whileHover={
        shouldReduceMotion
          ? {}
          : { y: -5, transition: { duration: 0.25, ease: 'easeOut' } }
      }
      whileTap={shouldReduceMotion ? {} : { scale: 0.985 }}
      className={`group relative bg-surface hover:bg-surface-elevated/40 border border-border hover:border-accent/60 rounded-xl overflow-hidden transition-all duration-300 shadow-md hover:shadow-2xl hover:shadow-[0_12px_28px_-8px_rgba(94,106,210,0.14)] ${
        isPrimaryFeatured
          ? 'grid grid-cols-1 lg:grid-cols-12 gap-0 border-accent/40 hover:border-accent/80'
          : 'flex flex-col justify-between'
      }`}
    >
      {/* Subtle Top Edge Accent Sweep on Hover */}
      <div
        className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-accent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        aria-hidden="true"
      />

      {/* Top Visual Area / Left Visual for Primary Featured */}
      <div
        className={`bg-surface-subtle/40 border-border transition-colors group-hover:bg-surface-subtle/80 overflow-hidden ${
          isPrimaryFeatured
            ? 'lg:col-span-7 p-4 sm:p-6 lg:p-8 border-b lg:border-b-0 lg:border-r flex items-center justify-center'
            : 'p-4 sm:p-6 border-b'
        }`}
      >
        {project.coverImageUrl ? (
          <div className="w-full aspect-[16/10] rounded-lg overflow-hidden border border-border bg-black">
            <img
              src={project.coverImageUrl}
              alt={`${project.title} Preview`}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
            />
          </div>
        ) : (
          <div className="w-full transform group-hover:scale-[1.02] transition-transform duration-300">
            <ProjectVisualMockup project={project} />
          </div>
        )}
      </div>

      {/* Content Area */}
      <div
        className={`p-6 sm:p-8 flex flex-col justify-between ${
          isPrimaryFeatured ? 'lg:col-span-5' : 'flex-1'
        }`}
      >
        <div>
          {/* Category & Meta */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono font-medium tracking-wider text-accent-light uppercase">
                <Sparkles className="w-3 h-3" />
                {project.category}
              </span>
              {project.featured && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-accent/15 text-accent-light border border-accent/30 uppercase">
                  <Star className="w-2.5 h-2.5 fill-accent-light" />
                  <span>Featured</span>
                </span>
              )}
            </div>

            <span className="text-[11px] font-mono text-primary-dim uppercase">
              0{index + 1}
            </span>
          </div>

          {/* Title */}
          <h3
            className={`font-bold text-white group-hover:text-accent-light transition-colors mb-3 leading-snug ${
              isPrimaryFeatured ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
            }`}
          >
            {project.title}
          </h3>

          {/* Short Description */}
          <p className="text-sm sm:text-base text-primary-muted leading-relaxed mb-6 font-normal">
            {project.shortDescription}
          </p>

          {/* Technology Badges */}
          <div className="flex flex-wrap gap-1.5 mb-8">
            {displayTech.map((tech) => (
              <span
                key={tech}
                className="px-2.5 py-1 text-xs font-mono bg-surface-elevated text-primary-muted hover:text-white rounded border border-border transition-colors"
              >
                {tech}
              </span>
            ))}
            {remainingCount > 0 && (
              <span className="px-2 py-1 text-xs font-mono bg-surface-subtle text-primary-dim rounded border border-border">
                +{remainingCount}
              </span>
            )}
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 border-t border-border flex items-center justify-between">
          <button
            onClick={() => onSelect(project)}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold font-mono tracking-wider text-white group-hover:text-accent-light transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm py-1"
            aria-label={`View Case Study for ${project.title}`}
          >
            <span>VIEW CASE STUDY</span>
            <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1.5 transition-transform duration-200 text-accent-light" />
          </button>

          <span className="text-xs font-mono text-primary-dim hidden sm:inline-flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" /> Case Study
          </span>
        </div>
      </div>
    </motion.article>
  );
};




