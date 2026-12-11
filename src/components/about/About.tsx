import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { User, MapPin, Sparkles, Code2, Cpu, Zap, ArrowRight, FileText, ArrowUpRight } from 'lucide-react';
import { Profile } from '../../types/portfolio';
import { ScrollReveal } from '../common/ScrollReveal';
import { ScrollDepth } from '../common/ScrollDepth';

interface AboutProps {
  profile: Profile;
}

export const About: React.FC<AboutProps> = ({ profile }) => {
  const shouldReduceMotion = useReducedMotion();

  const defaultHighlights = [
    {
      title: 'AI & NLP Systems',
      desc: 'Architecting generative AI, semantic retrieval, and conversational agent workflows.',
      steps: ['INPUT', 'MODEL', 'OUTPUT'] as [string, string, string],
    },
    {
      title: 'Clean Full-Stack Code',
      desc: 'Building performant, decoupled React + TypeScript frontends and high-throughput APIs.',
      steps: ['UI', 'API', 'DATA'] as [string, string, string],
    },
    {
      title: 'Embedded Hardware',
      desc: 'Developing microcontroller firmware, real-time DSP, and addressable lighting prototypes.',
      steps: ['INPUT', 'MCU', 'DSP'] as [string, string, string],
    },
  ];

  const cardData =
    profile.aboutHighlights && profile.aboutHighlights.length > 0
      ? profile.aboutHighlights
      : defaultHighlights;

  const highlightStyles = [
    {
      icon: (
        <Sparkles className="w-4 h-4 text-accent-light group-hover:rotate-12 group-hover:scale-110 transition-transform duration-300" />
      ),
      badgeColor: 'border-accent/30 bg-accent/10 text-accent-light',
      pillClass: 'text-accent-light bg-accent/10 group-hover:bg-accent/20 border-accent/25',
      dotClass: 'bg-accent',
      arrowClass: 'text-accent-light/80',
    },
    {
      icon: (
        <Code2 className="w-4 h-4 text-cyan-400 group-hover:-rotate-12 group-hover:scale-110 transition-transform duration-300" />
      ),
      badgeColor: 'border-cyan-800/50 bg-cyan-950/50 text-cyan-400',
      pillClass: 'text-cyan-400 bg-cyan-950/50 group-hover:bg-cyan-950/50 border-cyan-800/50',
      dotClass: 'bg-cyan-400',
      arrowClass: 'text-cyan-400/80',
    },
    {
      icon: (
        <Cpu className="w-4 h-4 text-purple-400 group-hover:rotate-6 group-hover:scale-110 transition-transform duration-300" />
      ),
      badgeColor: 'border-purple-800/50 bg-purple-950/50 text-purple-400',
      pillClass: 'text-purple-400 bg-purple-950/50 group-hover:bg-purple-950/50 border-purple-800/50',
      dotClass: 'bg-purple-400',
      arrowClass: 'text-purple-400/80',
    },
  ];

  const highlights = cardData.map((item, idx) => {
    const st = highlightStyles[idx % highlightStyles.length];
    const steps = item.steps && item.steps.length === 3 ? item.steps : ['STEP 1', 'STEP 2', 'STEP 3'];
    return {
      icon: st.icon,
      title: item.title,
      desc: item.desc,
      badgeColor: st.badgeColor,
      indicator: (
        <div className={`flex items-center gap-1 text-[10px] font-mono px-2.5 py-1 rounded-md border transition-colors ${st.pillClass}`}>
          <span className={`w-1.5 h-1.5 rounded-full animate-subtle-pulse mr-1 ${st.dotClass}`} />
          <span>{steps[0]}</span>
          <ArrowRight className={`w-2.5 h-2.5 group-hover:translate-x-0.5 transition-transform ${st.arrowClass}`} />
          <span>{steps[1]}</span>
          <ArrowRight className={`w-2.5 h-2.5 group-hover:translate-x-0.5 transition-transform ${st.arrowClass}`} />
          <span>{steps[2]}</span>
        </div>
      ),
    };
  });

  return (
    <section
      id="about"
      className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column: Heading & Bio */}
        <ScrollReveal className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-2.5">
            <User className="w-3.5 h-3.5" />
            <span>{profile.aboutEyebrow || '02 / ABOUT ME'}</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tightest uppercase text-gradient-mono">
            {profile.aboutHeading || 'A LITTLE ABOUT ME'}
          </h2>

          <div className="space-y-4 text-base sm:text-lg text-primary-muted leading-relaxed font-normal">
            <p className="text-primary font-medium">
              "{profile.bio}"
            </p>
            <p>
              {profile.aboutDescription ||
                'I bridge the gap between artificial intelligence algorithms and practical, dependable software products. Whether crafting multi-lingual citizen support bots, building secure intelligence analysis systems, or orchestrating real-time audio DSP on hardware microcontrollers, I focus on clean code, modular architecture, and tangible user value.'}
            </p>
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-6 text-xs font-mono text-primary-dim">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-accent-light" />
              <span>Location: <span className="text-primary">{profile.location}</span></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span>Open for: <span className="text-primary">{profile.aboutOpenFor || 'Full-Time & High-Impact Roles'}</span></span>
            </div>
          </div>

          {profile.resumeUrl && (
            <div className="pt-3">
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 border border-border hover:border-accent/60 text-primary font-mono text-xs font-semibold uppercase tracking-wider transition-all duration-200 shadow-md group active:scale-[0.98]"
              >
                <FileText className="w-4 h-4 text-accent-light group-hover:scale-110 transition-transform" />
                <span>VIEW RESUME / CV</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-primary-dim group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            </div>
          )}
        </ScrollReveal>

        {/* Right Column: Focus Pillars */}
        <div className="lg:col-span-6 grid grid-cols-1 gap-4 pt-2">
          {highlights.map((item, idx) => (
            <ScrollDepth key={idx}>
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
                  className="card-silver-beam bg-surface border border-border rounded-xl p-6 transition-all duration-300 group shadow-md hover:shadow-xl shadow-black/10 relative overflow-hidden"
                >
              {/* Subtle top edge glow */}
              <div
                className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-accent/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                aria-hidden="true"
              />

              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="p-2.5 rounded-lg bg-surface-elevated border border-border group-hover:border-accent/40 group-hover:bg-surface-elevated/80 transition-colors flex-shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-primary mb-1.5 group-hover:text-accent-light transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-primary-muted leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <div className="self-start sm:self-auto flex-shrink-0 pt-1">
                  {item.indicator}
                </div>
              </div>
                </motion.div>
              </div>
            </ScrollDepth>
          ))}
        </div>
      </div>
    </section>
  );
};



