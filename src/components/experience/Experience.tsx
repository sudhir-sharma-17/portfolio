import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Briefcase, Calendar, ChevronRight } from 'lucide-react';
import { Experience as ExperienceType } from '../../types/portfolio';
import { ScrollReveal } from '../common/ScrollReveal';

interface ExperienceProps {
  experienceList: ExperienceType[];
}

export const Experience: React.FC<ExperienceProps> = ({ experienceList }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section
      id="experience"
      className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-border-subtle/80 relative"
    >
      {/* Section Header */}
      <ScrollReveal className="mb-14 text-left">
        <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-2.5">
          <Briefcase className="w-3.5 h-3.5" />
          <span>04 / CAREER TIMELINE</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tightest uppercase">
          EXPERIENCE
        </h2>
        <p className="mt-3 text-sm sm:text-base text-primary-muted max-w-xl font-normal leading-relaxed">
          Hands-on history building production AI applications, embedded electronics, and software systems.
        </p>
      </ScrollReveal>

      {/* Timeline List */}
      <div className="space-y-8 relative">
        {/* Animated progressive vertical line for desktop timeline */}
        <motion.div
          initial={{ scaleY: 0, opacity: 0 }}
          whileInView={{ scaleY: 1, opacity: 1 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{
            duration: shouldReduceMotion ? 0.01 : 0.85,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="hidden md:block absolute left-8 top-4 bottom-4 w-[2px] origin-top bg-gradient-to-b from-accent via-accent/50 to-transparent"
        />

        {experienceList.map((item, index) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-50px' }}
            transition={{
              duration: shouldReduceMotion ? 0.01 : 0.55,
              delay: index * 0.1,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative md:pl-20 group"
          >
            {/* Timeline node icon on desktop */}
            <div className="hidden md:flex absolute left-8 top-7 -translate-x-1/2 w-5 h-5 rounded-full bg-surface border-2 border-accent items-center justify-center text-accent-light group-hover:scale-125 group-hover:border-accent-light transition-all duration-300 shadow-[0_0_12px_rgba(94,106,210,0.5)]">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-subtle-pulse" />
            </div>

            {/* Card Content */}
            <motion.div
              whileHover={
                shouldReduceMotion
                  ? {}
                  : { y: -4, transition: { duration: 0.2, ease: 'easeOut' } }
              }
              className="bg-surface hover:bg-surface-elevated/40 border border-border hover:border-accent/50 rounded-xl p-6 sm:p-8 transition-all duration-300 shadow-md hover:shadow-2xl shadow-black/15 relative overflow-hidden"
            >
              {/* Subtle top edge glow */}
              <div
                className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-accent/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                aria-hidden="true"
              />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white mb-1 group-hover:text-accent-light transition-colors">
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
                    className="px-2.5 py-1 text-xs font-mono bg-surface-elevated text-primary-dim hover:text-white rounded border border-border transition-colors"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};



