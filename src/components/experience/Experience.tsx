import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { Briefcase, Calendar, ChevronRight } from 'lucide-react';
import { Experience as ExperienceType } from '../../types/portfolio';
import { ScrollReveal } from '../common/ScrollReveal';
import { ScrollDepth } from '../common/ScrollDepth';

interface ExperienceProps {
  experienceList: ExperienceType[];
}

export const Experience: React.FC<ExperienceProps> = ({ experienceList }) => {
  const shouldReduceMotion = useReducedMotion();
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 82%', 'end 65%'],
  });
  const lineScaleY = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });

  if (!experienceList || experienceList.length === 0) {
    return null;
  }

  return (
    <section
      id="experience"
      className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative"
    >
      {/* Section Header */}
      <ScrollReveal className="mb-14 text-left">
        <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-2.5">
          <Briefcase className="w-3.5 h-3.5" />
          <span>04 / CAREER TIMELINE</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tightest uppercase text-gradient-mono">
          EXPERIENCE
        </h2>
        <p className="mt-3 text-sm sm:text-base text-primary-muted max-w-xl font-normal leading-relaxed">
          Hands-on history building production AI applications, embedded electronics, and software systems.
        </p>
      </ScrollReveal>

      {/* Timeline List */}
      <div ref={timelineRef} className="space-y-8 relative">
        {/* Scroll-linked progressive vertical line for desktop timeline */}
        <motion.div
          style={shouldReduceMotion ? undefined : { scaleY: lineScaleY }}
          className="hidden md:block absolute left-8 top-4 bottom-4 w-[2px] origin-top bg-gradient-to-b from-accent via-accent/60 to-transparent"
        />

        {experienceList.map((item) => (
          <ScrollDepth
            key={item.id}
            className="relative md:pl-20 group"
          >
            {/* Timeline node icon on desktop */}
            <div className="hidden md:flex absolute left-8 top-7 -translate-x-1/2 w-5 h-5 rounded-full bg-surface border-2 border-accent items-center justify-center text-accent-light group-hover:scale-125 group-hover:border-accent-light transition-all duration-300 shadow-[0_0_12px_rgba(94,106,210,0.5)]">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-subtle-pulse" />
            </div>

            {/* Card Content */}
            <div className="relative pb-2 pr-2">
              <div
                className="absolute top-0 left-0 bottom-2 right-2 translate-x-2 translate-y-2 rounded-xl bg-[#18181D]/65 border border-border/50 pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute top-0 left-0 bottom-2 right-2 translate-x-1 translate-y-1 rounded-xl bg-[#141418]/85 border border-border/75 pointer-events-none"
                aria-hidden="true"
              />
              <motion.div
                whileHover={
                  shouldReduceMotion
                    ? {}
                    : { y: -4, transition: { duration: 0.2, ease: 'easeOut' } }
                }
                className="card-silver-beam bg-surface border border-border rounded-xl p-6 sm:p-8 transition-all duration-300 shadow-md hover:shadow-2xl shadow-black/15 relative overflow-hidden"
              >
              {/* Subtle top edge glow */}
              <div
                className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-accent/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                aria-hidden="true"
              />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-primary mb-1 group-hover:text-accent-light transition-colors">
                    {item.role}
                  </h3>
                  <div className="text-sm sm:text-base font-semibold text-accent-light">
                    {item.organization}
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-elevated border border-border text-xs font-mono text-primary-dim self-start sm:self-auto">
                  <Calendar className="w-3.5 h-3.5 text-accent" />
                  <span>{item.period}</span>
                </div>
              </div>

              <p className="text-sm sm:text-base text-primary-muted leading-relaxed mb-6 font-normal">
                {item.description}
              </p>

              {/* Key Achievements */}
              {item.achievements && item.achievements.length > 0 && (
                <div className="mb-6 space-y-2">
                  {item.achievements.map((ach, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-primary-muted"
                    >
                      <ChevronRight className="w-4 h-4 text-accent-light flex-shrink-0 mt-0.5" />
                      <span>{ach}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Technologies */}
              <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
                {item.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 text-xs font-mono bg-surface-elevated text-primary-dim hover:text-primary rounded border border-border transition-colors"
                  >
                    {tech}
                  </span>
                ))}
              </div>
              </motion.div>
            </div>
          </ScrollDepth>
        ))}
      </div>
    </section>
  );
};



