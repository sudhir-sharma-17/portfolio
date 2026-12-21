import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { GraduationCap, Calendar, Award, ExternalLink } from 'lucide-react';
import { Education as EducationType } from '../../types/portfolio';
import { ScrollReveal } from '../common/ScrollReveal';
import { ScrollDepth } from '../common/ScrollDepth';

interface EducationProps {
  educationList: EducationType[];
}

export const Education: React.FC<EducationProps> = ({ educationList }) => {
  const shouldReduceMotion = useReducedMotion();

  if (!educationList || educationList.length === 0) {
    return null;
  }

  return (
    <section id="education" className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
      {/* Section Header */}
      <ScrollReveal className="mb-14 text-left">
        <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-2.5">
          <GraduationCap className="w-3.5 h-3.5" />
          <span>05 / ACADEMIC FOUNDATION</span>
        </div>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tightest uppercase text-gradient-mono">
          EDUCATION
        </h2>
        <p className="mt-3 text-sm sm:text-base text-primary-muted max-w-xl font-normal leading-relaxed">
          Formal academic training in computer science, system fundamentals, and software engineering principles.
        </p>
      </ScrollReveal>

      <div className="grid grid-cols-1 gap-6">
        {educationList.map((item) => (
          <ScrollDepth key={item.id}>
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
                whileHover={shouldReduceMotion ? {} : { y: -3, transition: { duration: 0.15 } }}
                className="group card-silver-beam bg-surface border border-border rounded-xl p-6 sm:p-8 transition-all duration-200 shadow-md shadow-black/10 relative overflow-hidden"
              >
            {/* Subtle top edge glow */}
            <div
              className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-accent/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
              aria-hidden="true"
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-primary mb-1 group-hover:text-accent-light transition-colors">
                  {item.degree}
                </h3>
                {item.institutionUrl ? (
                  <a
                    href={item.institutionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm sm:text-base font-semibold text-accent-light hover:text-white transition-colors"
                  >
                    <span>{item.institution}</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                  </a>
                ) : (
                  <div className="text-sm sm:text-base font-semibold text-accent-light">
                    {item.institution}
                  </div>
                )}
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-elevated border border-border text-xs font-mono text-primary-dim self-start sm:self-auto">
                <Calendar className="w-3.5 h-3.5 text-accent" />
                <span>{item.period}</span>
              </div>
            </div>

            <p className="text-sm sm:text-base text-primary-muted leading-relaxed mb-6 font-normal">
              {item.description}
            </p>

            {item.highlights && item.highlights.length > 0 && (
              <div className="space-y-2 pt-4 border-t border-border">
                {item.highlights.map((highlight, i) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-primary-muted">
                    <Award className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                    <span>{highlight}</span>
                  </div>
                ))}
              </div>
            )}
              </motion.div>
            </div>
          </ScrollDepth>
        ))}
      </div>
    </section>
  );
};


