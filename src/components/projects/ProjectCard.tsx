import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { MousePointerClick, Star } from 'lucide-react';
import { Project } from '../../types/portfolio';
import { TechBadgeIcon } from '../../utils/techIcons';
import { ScrollDepth } from '../common/ScrollDepth';

interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
  index: number;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onSelect,
  index: _index,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const allTech = project.technologies || [];
  const maxChips = 5;
  const displayTech = allTech.slice(0, maxChips);
  const remainingCount = allTech.length - maxChips;

  return (
    <ScrollDepth className="h-full">
      <motion.div
        whileHover={
          shouldReduceMotion
            ? {}
            : { y: -4, transition: { duration: 0.2, ease: 'easeOut' } }
        }
        whileTap={shouldReduceMotion ? {} : { scale: 0.985 }}
        className="relative h-full pb-2 pr-2"
      >
      {/* Layered stacked back sheets matching reference card depth */}
      <div
        className="absolute top-0 left-0 bottom-2 right-2 translate-x-2 translate-y-2 rounded-2xl bg-[#18181D]/65 border border-border/50 pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute top-0 left-0 bottom-2 right-2 translate-x-1 translate-y-1 rounded-2xl bg-[#141418]/85 border border-border/75 pointer-events-none"
        aria-hidden="true"
      />

      {/* Main Front Card */}
      <article
        role="button"
        tabIndex={0}
        onClick={() => onSelect(project)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(project);
          }
        }}
        className="group relative card-silver-beam bg-[#0E0E11] border border-border rounded-2xl p-6 sm:p-7 h-full flex flex-col justify-between gap-5 cursor-pointer overflow-hidden shadow-xl transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <div>
          {/* Top Category Pill + Featured Star */}
          <div className="flex items-center justify-between gap-2 mb-4">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#16161B] border border-border text-[11px] font-mono text-primary-muted tracking-wide">
              {project.category}
            </span>

            {project.featured && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-elevated border border-border text-[10px] font-mono font-semibold text-primary uppercase">
                <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                <span>Featured</span>
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight leading-snug mb-2.5 group-hover:text-zinc-100 transition-colors">
            {project.title}
          </h3>

          {/* Small Description */}
          <p className="text-xs sm:text-sm text-primary-muted leading-relaxed line-clamp-3 font-normal">
            {project.shortDescription}
          </p>

          {/* Compact Cover Preview Subcard */}
          {project.coverImageUrl && (
            <div className="mt-4 rounded-xl overflow-hidden border border-border/80 bg-[#141418] h-28 sm:h-32 relative">
              <img
                src={project.coverImageUrl}
                alt={`${project.title} cover`}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                loading="lazy"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none"
                aria-hidden="true"
              />
            </div>
          )}
        </div>

        {/* Bottom Row: Tech Stack inside same card + Circular Click Indicator */}
        <div className="flex items-end justify-between gap-3 pt-3 border-t border-border/60">
          <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
            {displayTech.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-surface-elevated border border-border text-[10.5px] font-mono text-primary-muted"
              >
                <TechBadgeIcon name={tech} className="w-3 h-3 flex-shrink-0" />
                <span>{tech}</span>
              </span>
            ))}
            {remainingCount > 0 && (
              <span className="inline-flex items-center px-2 py-1 rounded-md bg-surface-subtle border border-border text-[10.5px] font-mono text-primary-dim">
                +{remainingCount}
              </span>
            )}
          </div>

          <span
            className="w-10 h-10 rounded-full bg-[#16161B] border border-border group-hover:border-white/50 group-hover:bg-white/10 flex items-center justify-center text-primary-muted group-hover:text-white transition-all flex-shrink-0"
            aria-hidden="true"
          >
            <MousePointerClick className="w-4 h-4 group-hover:scale-110 transition-transform" />
          </span>
        </div>
      </article>
      </motion.div>
    </ScrollDepth>
  );
};
