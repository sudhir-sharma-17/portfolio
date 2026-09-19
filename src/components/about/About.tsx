import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { User, MapPin, Sparkles, Code2, Cpu, Zap, ArrowRight, FileText, ArrowUpRight } from 'lucide-react';
import { Profile } from '../../types/portfolio';
import { ScrollReveal } from '../common/ScrollReveal';

interface AboutProps {
  profile: Profile;
}

export const About: React.FC<AboutProps> = ({ profile }) => {
  const shouldReduceMotion = useReducedMotion();

  const highlights = [
    {
      icon: (
        <Sparkles className="w-4 h-4 text-accent-light group-hover:rotate-12 group-hover:scale-110 transition-transform duration-300" />
      ),
      title: 'AI & NLP Systems',
      desc: 'Architecting generative AI, semantic retrieval, and conversational agent workflows.',
      badgeColor: 'border-accent/30 bg-accent/10 text-accent-light',
      indicator: (
        <div className="flex items-center gap-1 text-[10px] font-mono text-accent-light bg-accent/10 group-hover:bg-accent/20 px-2.5 py-1 rounded-md border border-accent/25 transition-colors">
          <span className="w-1.5 h-1.5 rounded-full bg-accent animate-subtle-pulse mr-1" />
          <span>INPUT</span>
          <ArrowRight className="w-2.5 h-2.5 text-accent-light/80 group-hover:translate-x-0.5 transition-transform" />
          <span>MODEL</span>
          <ArrowRight className="w-2.5 h-2.5 text-accent-light/80 group-hover:translate-x-0.5 transition-transform" />
          <span>OUTPUT</span>
        </div>
      ),
    },
    {
      icon: (
        <Code2 className="w-4 h-4 text-cyan-400 group-hover:-rotate-12 group-hover:scale-110 transition-transform duration-300" />
      ),
      title: 'Clean Full-Stack Code',
      desc: 'Building performant, decoupled React + TypeScript frontends and high-throughput APIs.',
      badgeColor: 'border-cyan-800/40 bg-cyan-950/40 text-cyan-400',
      indicator: (
        <div className="flex items-center gap-1 text-[10px] font-mono text-cyan-400 bg-cyan-950/40 group-hover:bg-cyan-950/70 px-2.5 py-1 rounded-md border border-cyan-800/40 transition-colors">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-subtle-pulse mr-1" />
          <span>UI</span>
          <ArrowRight className="w-2.5 h-2.5 text-cyan-400/80 group-hover:translate-x-0.5 transition-transform" />
          <span>API</span>
          <ArrowRight className="w-2.5 h-2.5 text-cyan-400/80 group-hover:translate-x-0.5 transition-transform" />
          <span>DATA</span>
        </div>
      ),
    },
    {
      icon: (
        <Cpu className="w-4 h-4 text-purple-400 group-hover:rotate-6 group-hover:scale-110 transition-transform duration-300" />
      ),
      title: 'Embedded Hardware',
      desc: 'Developing microcontroller firmware, real-time DSP, and addressable lighting prototypes.',
      badgeColor: 'border-purple-800/40 bg-purple-950/40 text-purple-400',
      indicator: (
        <div className="flex items-center gap-1 text-[10px] font-mono text-purple-400 bg-purple-950/40 group-hover:bg-purple-950/70 px-2.5 py-1 rounded-md border border-purple-800/40 transition-colors">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-subtle-pulse mr-1" />
          <span>INPUT</span>
          <ArrowRight className="w-2.5 h-2.5 text-purple-400/80 group-hover:translate-x-0.5 transition-transform" />
          <span>MCU</span>
          <ArrowRight className="w-2.5 h-2.5 text-purple-400/80 group-hover:translate-x-0.5 transition-transform" />
          <span>DSP</span>
        </div>
      ),
    },
  ];

  return (
    <section
      id="about"
      className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-border-subtle/80 relative"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Column: Heading & Bio */}
        <ScrollReveal className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-2.5">
            <User className="w-3.5 h-3.5" />
            <span>02 / ABOUT ME</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tightest uppercase">
            A LITTLE ABOUT ME
          </h2>

          <div className="space-y-4 text-base sm:text-lg text-primary-muted leading-relaxed font-normal">
            <p className="text-primary font-medium">
              "{profile.bio}"
            </p>
            <p>
              I bridge the gap between artificial intelligence algorithms and practical, dependable software products. Whether crafting multi-lingual citizen support bots, building secure intelligence analysis systems, or orchestrating real-time audio DSP on hardware microcontrollers, I focus on clean code, modular architecture, and tangible user value.
            </p>
          </div>

          <div className="pt-4 flex flex-wrap items-center gap-6 text-xs font-mono text-primary-dim">
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-accent-light" />
              <span>Location: <span className="text-primary">{profile.location}</span></span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span>Open for: <span className="text-primary">Full-Time &amp; High-Impact Roles</span></span>
            </div>
          </div>

          {profile.resumeUrl && (
            <div className="pt-3">
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 border border-border hover:border-accent/60 text-white font-mono text-xs font-semibold uppercase tracking-wider transition-all duration-200 shadow-md group active:scale-[0.98]"
              >
                <FileText className="w-4 h-4 text-accent-light group-hover:scale-110 transition-transform" />
                <span>VIEW RESUME / CV</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-primary-dim group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            </div>
          )}
        </ScrollReveal>

        {/* Right Column: Focus Pillars */}
        <div className="lg:col-span-6 grid grid-cols-1 gap-4 pt-2">
          {highlights.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{
                duration: shouldReduceMotion ? 0.01 : 0.5,
                delay: idx * 0.1,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={
                shouldReduceMotion
                  ? {}
                  : { y: -4, transition: { duration: 0.2, ease: 'easeOut' } }
              }
              className="bg-surface hover:bg-surface-elevated/40 border border-border hover:border-accent/50 rounded-xl p-6 transition-all duration-300 group shadow-md hover:shadow-xl shadow-black/10 relative overflow-hidden"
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
                    <h3 className="text-base font-bold text-white mb-1.5 group-hover:text-accent-light transition-colors">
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
          ))}
        </div>
      </div>
    </section>
  );
};



