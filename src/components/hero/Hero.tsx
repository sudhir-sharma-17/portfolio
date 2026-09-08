import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  Mail,
  ChevronDown,
  Brain,
  Database,
  Layers,
  Cpu,
  Activity,
} from 'lucide-react';
import { Profile } from '../../types/portfolio';

interface HeroProps {
  profile: Profile;
  onNavigate: (route: string, sectionId?: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ profile, onNavigate }) => {
  const shouldReduceMotion = useReducedMotion();

  // Sequential entrance stagger variants for central content (Phase 1: Hero Content lands first)
  const createStaggerVariant = (delay: number) => ({
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 24,
      filter: shouldReduceMotion ? 'none' : 'blur(5px)',
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: shouldReduceMotion ? 0.01 : 0.8,
        delay: shouldReduceMotion ? 0 : delay,
        ease: [0.16, 1, 0.3, 1], // Smooth cinematic curve
      },
    },
  });

  // Floating technical domain cards configuration (Phase 2: Power up after central hero content has fully landed)
  const techDomains = [
    {
      id: 'ml',
      positionClass: 'top-[21%] lg:top-[22%] left-[3%] sm:left-[5%] lg:left-[6%] xl:left-[7%]',
      title: 'MACHINE LEARNING',
      subtitle: 'MODELS • TRAINING • EVALUATION',
      icon: Brain,
      tag: '// SYS.01_ML',
      accentColor: '#818CF8', // Indigo / Soft Violet
      glowClass: 'from-indigo-500/10 to-indigo-500/0',
      borderClass: 'border-indigo-500/30 hover:border-indigo-400/60',
      textColor: 'text-indigo-300',
      delay: 1.9,
    },
    {
      id: 'data',
      positionClass: 'top-[21%] lg:top-[22%] right-[3%] sm:right-[5%] lg:right-[6%] xl:right-[7%]',
      title: 'DATA & ANALYTICS',
      subtitle: 'DATA • FEATURES • INSIGHTS',
      icon: Database,
      tag: '// SYS.02_DATA',
      accentColor: '#38BDF8', // Cyan / Light Blue
      glowClass: 'from-cyan-500/10 to-cyan-500/0',
      borderClass: 'border-cyan-500/30 hover:border-cyan-400/60',
      textColor: 'text-cyan-300',
      delay: 2.1,
    },
    {
      id: 'llm',
      positionClass: 'top-[48%] lg:top-[49%] right-[2%] sm:right-[4%] lg:right-[5%] xl:right-[6%]',
      title: 'LLM & NLP',
      subtitle: 'RAG • AGENTS • NLP',
      icon: Layers,
      tag: '// SYS.03_NLP',
      accentColor: '#A78BFA', // Purple
      glowClass: 'from-purple-500/10 to-purple-500/0',
      borderClass: 'border-purple-500/30 hover:border-purple-400/60',
      textColor: 'text-purple-300',
      delay: 2.3,
    },
    {
      id: 'embedded',
      positionClass: 'bottom-[14%] lg:bottom-[15%] left-[3%] sm:left-[5%] lg:left-[6%] xl:left-[7%]',
      title: 'EMBEDDED AI',
      subtitle: 'EDGE • DSP • MCU',
      icon: Cpu,
      tag: '// SYS.04_EDGE',
      accentColor: '#34D399', // Emerald
      glowClass: 'from-emerald-500/10 to-emerald-500/0',
      borderClass: 'border-emerald-500/30 hover:border-emerald-400/60',
      textColor: 'text-emerald-300',
      delay: 2.5,
    },
    {
      id: 'dsp',
      positionClass: 'bottom-[14%] lg:bottom-[15%] right-[3%] sm:right-[5%] lg:right-[6%] xl:right-[7%]',
      title: 'AUDIO & SIGNAL PROCESSING',
      subtitle: 'DSP • ANALYSIS • INFERENCE',
      icon: Activity,
      tag: '// SYS.05_DSP',
      accentColor: '#5E6AD2', // Royal Blue
      glowClass: 'from-blue-500/10 to-blue-500/0',
      borderClass: 'border-blue-500/30 hover:border-blue-400/60',
      textColor: 'text-blue-300',
      delay: 2.7,
    },
  ];

  const name = profile?.name || 'SUDHIR SHARMA';
  const headline = profile?.headline || 'AI & SOFTWARE DEVELOPER';
  const supportingText =
    profile?.supportingText ||
    'Building intelligent software and practical technology solutions that solve real problems.';

  return (
    <section
      id="hero"
      aria-label="Hero Introduction"
      className="relative min-h-screen w-full flex flex-col items-center justify-between pt-32 sm:pt-36 pb-8 px-4 sm:px-6 lg:px-8 overflow-hidden bg-background"
    >
      {/* ========================================================================= */}
      {/* 1. FULL-WIDTH TECHNICAL BACKGROUND & AMBIENT ATMOSPHERE                   */}
      {/* ========================================================================= */}

      {/* Technical Grid Overlay across the Full Viewport */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.8 }}
        transition={{ duration: 1.0, ease: 'easeOut' }}
        className="absolute inset-0 bg-tech-grid pointer-events-none"
        aria-hidden="true"
      />

      {/* Central Ambient Radial Glow (Clean backdrop contrast for hero text) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] sm:w-[900px] h-[500px] rounded-full blur-[140px] pointer-events-none animate-ambient-1"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(94, 106, 210, 0.24) 0%, rgba(56, 189, 248, 0.08) 45%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      {/* Left Flank Ambient Purple/Blue Depth */}
      <div
        className="absolute top-1/3 -left-[10%] w-[550px] h-[550px] rounded-full blur-[150px] pointer-events-none animate-ambient-2"
        style={{
          background:
            'radial-gradient(circle, rgba(139, 92, 246, 0.16) 0%, rgba(94, 106, 210, 0.04) 50%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      {/* Right Flank Ambient Cyan/Teal Depth */}
      <div
        className="absolute top-1/3 -right-[10%] w-[550px] h-[550px] rounded-full blur-[150px] pointer-events-none animate-ambient-3"
        style={{
          background:
            'radial-gradient(circle, rgba(14, 165, 233, 0.16) 0%, rgba(52, 211, 153, 0.04) 50%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      {/* ========================================================================= */}
      {/* 2. FULL-WIDTH DISTRIBUTED NETWORK & CIRCUIT PATHS (SVG ENVIRONMENT)        */}
      {/* ========================================================================= */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, delay: 1.7, ease: 'easeOut' }}
        className="absolute inset-0 w-full h-full pointer-events-none select-none z-0"
        aria-hidden="true"
      >
        <svg
          className="w-full h-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Background Technical Grid Crosses & Alignment Coordinates */}
          <g opacity="0.35">
            <line x1="80" y1="200" x2="1360" y2="200" stroke="rgba(255, 255, 255, 0.06)" strokeWidth="1" strokeDasharray="4 8" />
            <line x1="80" y1="700" x2="1360" y2="700" stroke="rgba(255, 255, 255, 0.06)" strokeWidth="1" strokeDasharray="4 8" />
            <line x1="220" y1="60" x2="220" y2="840" stroke="rgba(255, 255, 255, 0.04)" strokeWidth="1" strokeDasharray="3 9" />
            <line x1="1220" y1="60" x2="1220" y2="840" stroke="rgba(255, 255, 255, 0.04)" strokeWidth="1" strokeDasharray="3 9" />

            {/* Precision Coordinate Marks */}
            <path d="M 80,80 L 100,80 M 80,80 L 80,100" stroke="rgba(94, 106, 210, 0.5)" strokeWidth="1.5" />
            <path d="M 1360,80 L 1340,80 M 1360,80 L 1360,100" stroke="rgba(94, 106, 210, 0.5)" strokeWidth="1.5" />
            <path d="M 80,820 L 100,820 M 80,820 L 80,800" stroke="rgba(94, 106, 210, 0.5)" strokeWidth="1.5" />
            <path d="M 1360,820 L 1340,820 M 1360,820 L 1360,800" stroke="rgba(94, 106, 210, 0.5)" strokeWidth="1.5" />
          </g>

          {/* Left Network Sub-System Circuit (Connecting ML & Embedded AI) */}
          <g opacity="0.95">
            {/* Main Left Vertical Bus with smooth offset */}
            <path
              d="M 210,210 L 140,340 L 140,560 L 210,690"
              stroke="rgba(129, 140, 248, 0.58)"
              strokeWidth="1.6"
              strokeDasharray="8 6"
              className="animate-dash-flow"
            />
            <path
              d="M 210,210 L 260,300 L 260,600 L 210,690"
              stroke="rgba(129, 140, 248, 0.48)"
              strokeWidth="1.4"
              strokeDasharray="6 6"
              className="animate-dash-flow-slow"
            />
            {/* Left nodes and data points */}
            <circle cx="140" cy="340" r="3.5" fill="#818CF8" />
            <circle cx="140" cy="560" r="3.5" fill="#34D399" />
            <circle cx="260" cy="450" r="3" fill="#A78BFA" opacity="0.9" />

            {/* Micro decorative telemetry on left flank */}
            <text x="75" y="344" fill="rgba(129, 140, 248, 0.65)" fontSize="9" fontFamily="monospace">
              [BUS.01_LEFT]
            </text>
            <text x="75" y="564" fill="rgba(52, 211, 153, 0.65)" fontSize="9" fontFamily="monospace">
              [BUS.04_MCU]
            </text>
          </g>

          {/* Right Network Sub-System Circuit (Connecting Data, LLM, and Audio/DSP) */}
          <g opacity="0.95">
            {/* Main Right Vertical Bus connecting Top to Mid to Bottom */}
            <path
              d="M 1230,210 L 1300,320 L 1300,580 L 1230,690"
              stroke="rgba(56, 189, 248, 0.58)"
              strokeWidth="1.6"
              strokeDasharray="8 6"
              className="animate-dash-flow-slow"
            />
            <path
              d="M 1230,210 L 1180,440 L 1230,690"
              stroke="rgba(167, 139, 250, 0.48)"
              strokeWidth="1.4"
              strokeDasharray="6 6"
              className="animate-dash-flow"
            />
            {/* Right nodes and data points */}
            <circle cx="1300" cy="320" r="3.5" fill="#38BDF8" />
            <circle cx="1180" cy="440" r="4" fill="#A78BFA" />
            <circle cx="1300" cy="580" r="3.5" fill="#5E6AD2" />

            {/* Micro decorative telemetry on right flank */}
            <text x="1315" y="324" fill="rgba(56, 189, 248, 0.65)" fontSize="9" fontFamily="monospace">
              [BUS.02_DATA]
            </text>
            <text x="1315" y="584" fill="rgba(94, 106, 210, 0.65)" fontSize="9" fontFamily="monospace">
              [BUS.05_DSP]
            </text>
          </g>

          {/* Top & Bottom Arch Connecting Links (Weaving around central text area) */}
          <g opacity="0.8">
            <path
              d="M 280,210 C 500,135 940,135 1160,210"
              stroke="rgba(129, 140, 248, 0.42)"
              strokeWidth="1.4"
              strokeDasharray="7 7"
              className="animate-dash-flow"
            />
            <path
              d="M 280,730 C 500,810 940,810 1160,730"
              stroke="rgba(56, 189, 248, 0.38)"
              strokeWidth="1.4"
              strokeDasharray="7 7"
              className="animate-dash-flow-slow"
            />

            {/* Subtle top architectural micro label (Cleanly below navbar) */}
            <text x="720" y="148" textAnchor="middle" fill="rgba(148, 150, 161, 0.45)" fontSize="9" fontFamily="monospace" letterSpacing="0.2em">
              RESEARCH • ARCHITECTURE • DEPLOYMENT • HARDWARE
            </text>
          </g>

          {/* Animated Flowing Data Packets on Circuit Lines */}
          <circle cx="210" cy="210" r="3" fill="#818CF8">
            <animate attributeName="opacity" values="0.4;1;0.4" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle cx="1230" cy="210" r="3" fill="#38BDF8">
            <animate attributeName="opacity" values="1;0.35;1" dur="1.8s" repeatCount="indefinite" />
          </circle>
          <circle cx="1180" cy="440" r="3.5" fill="#A78BFA">
            <animate attributeName="opacity" values="0.4;1;0.4" dur="2.2s" repeatCount="indefinite" />
          </circle>
          <circle cx="210" cy="690" r="3" fill="#34D399">
            <animate attributeName="opacity" values="0.9;0.3;0.9" dur="2s" repeatCount="indefinite" />
          </circle>
        </svg>
      </motion.div>

      {/* ========================================================================= */}
      {/* 3. DISTRIBUTED TECHNICAL DOMAIN CARDS (5 POSITIONED LABELS)                */}
      {/* ========================================================================= */}
      <div className="absolute inset-0 pointer-events-none z-10 hidden md:block select-none">
        {techDomains.map((domain) => {
          const IconComponent = domain.icon;
          return (
            <motion.div
              key={domain.id}
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0.01 : 0.85,
                delay: shouldReduceMotion ? 0 : domain.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`absolute ${domain.positionClass} max-w-[210px] lg:max-w-[240px] pointer-events-auto group`}
            >
              <div
                className={`relative rounded-xl p-3 sm:p-3.5 bg-surface/85 backdrop-blur-md border ${domain.borderClass} transition-all duration-300 shadow-lg shadow-black/30 hover:shadow-xl hover:-translate-y-0.5`}
              >
                {/* Subtle top edge gradient highlight */}
                <div
                  className="absolute top-0 left-0 right-0 h-[1.5px] rounded-t-xl opacity-60 group-hover:opacity-100 transition-opacity"
                  style={{
                    background: `linear-gradient(to right, transparent, ${domain.accentColor}, transparent)`,
                  }}
                  aria-hidden="true"
                />

                {/* Header: Micro-tag + Icon */}
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[9.5px] font-mono text-primary-dim uppercase tracking-wider">
                    {domain.tag}
                  </span>
                  <div className="p-1 rounded-md bg-surface-elevated/80 border border-border/80 text-white group-hover:scale-105 transition-transform">
                    <IconComponent className="w-3.5 h-3.5" style={{ color: domain.accentColor }} />
                  </div>
                </div>

                {/* Domain Title */}
                <h3 className="text-xs sm:text-[13px] font-bold text-white tracking-wide uppercase leading-snug group-hover:text-white transition-colors">
                  {domain.title}
                </h3>

                {/* Subtitle / Capabilities */}
                <p className="text-[10px] font-mono text-primary-muted tracking-wider uppercase mt-0.5 leading-relaxed">
                  {domain.subtitle}
                </p>

                {/* Active pulsating beacon dot */}
                <div className="mt-2 pt-1.5 border-t border-border/50 flex items-center gap-1.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full animate-subtle-pulse"
                    style={{ backgroundColor: domain.accentColor }}
                  />
                  <span className="text-[9px] font-mono text-primary-dim uppercase">
                    ACTIVE MODULE
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 4. CENTRAL HERO CONTENT (PRIMARY FOCAL POINT)                              */}
      {/* ========================================================================= */}
      <div className="relative max-w-4xl mx-auto w-full text-center flex flex-col items-center z-20 my-auto py-8">
        <div className="flex flex-col items-center w-full">
          {/* Step 1: 0.20s - Technical Category Badge */}
          <motion.div
            variants={createStaggerVariant(0.2)}
            initial="hidden"
            animate="visible"
            className="mb-5 sm:mb-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface/90 border border-border/90 text-[11px] sm:text-xs font-mono font-medium tracking-[0.2em] text-primary hover:text-white uppercase backdrop-blur-md shadow-lg shadow-black/20 hover:border-accent/50 transition-all">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-subtle-pulse shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
              <span>AI • SOFTWARE • EMBEDDED</span>
            </div>
          </motion.div>

          {/* Step 2: 0.45s - Dominant Name (Primary Visual Focal Point) */}
          <motion.h1
            variants={createStaggerVariant(0.45)}
            initial="hidden"
            animate="visible"
            className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tightest text-white uppercase mb-4 leading-none select-none drop-shadow-[0_4px_24px_rgba(255,255,255,0.12)]"
          >
            {name}
          </motion.h1>

          {/* Step 3: 0.70s - Professional Headline Role */}
          <motion.div
            variants={createStaggerVariant(0.7)}
            initial="hidden"
            animate="visible"
            className="mb-5 sm:mb-6"
          >
            <h2 className="text-sm sm:text-lg md:text-xl font-bold tracking-[0.22em] text-accent-light uppercase font-mono">
              {headline}
            </h2>
          </motion.div>

          {/* Step 4: 0.95s - Supporting Value Statement */}
          <motion.p
            variants={createStaggerVariant(0.95)}
            initial="hidden"
            animate="visible"
            className="max-w-2xl text-base sm:text-lg md:text-xl text-primary-muted leading-relaxed mb-9 sm:mb-10 font-normal px-4"
          >
            {supportingText}
          </motion.p>

          {/* Step 5: 1.20s - CTA Action Buttons */}
          <motion.div
            variants={createStaggerVariant(1.2)}
            initial="hidden"
            animate="visible"
            className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
          >
            <button
              onClick={() => onNavigate('home', 'work')}
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-lg bg-white text-black font-semibold text-xs sm:text-sm font-mono tracking-wider uppercase hover:bg-[#E4E4E7] active:scale-[0.98] transition-all duration-150 shadow-xl shadow-white/5 hover:shadow-white/20 focus-visible:ring-2 focus-visible:ring-accent"
              aria-label="View selected work and case studies"
            >
              <span>VIEW MY WORK</span>
              <ArrowDown className="w-4 h-4 stroke-[2.5] transform group-hover:translate-y-0.5 transition-transform duration-200" />
            </button>

            <button
              onClick={() => onNavigate('home', 'contact')}
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-lg bg-surface/90 hover:bg-surface-elevated text-primary hover:text-white font-semibold text-xs sm:text-sm font-mono tracking-wider uppercase border border-border hover:border-accent/50 active:scale-[0.98] transition-all duration-150 shadow-md focus-visible:ring-2 focus-visible:ring-accent"
              aria-label="Navigate to contact section"
            >
              <Mail className="w-4 h-4 text-accent-light stroke-[2] transform group-hover:scale-110 transition-transform duration-200" />
              <span>CONTACT ME</span>
            </button>
          </motion.div>

          {/* Step 6: 1.45s - Availability Status Indicator */}
          <motion.div
            variants={createStaggerVariant(1.45)}
            initial="hidden"
            animate="visible"
            className="mt-8 sm:mt-9 pt-5 border-t border-border/60 flex items-center justify-center gap-2.5 text-xs font-mono text-primary-muted"
          >
            <span className="w-2 h-2 rounded-full bg-accent animate-subtle-pulse shadow-[0_0_6px_rgba(94,106,210,0.8)]" />
            <span>
              {profile?.status || 'Available for high-impact roles & collaborations'}
            </span>
          </motion.div>

          {/* Mobile Technical Domains Strip (Clean 2-Badge Grid for Mobile Viewports) */}
          <motion.div
            variants={createStaggerVariant(1.65)}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 gap-2 mt-6 w-full max-w-xs md:hidden"
          >
            <div className="p-2 rounded-lg bg-surface/80 border border-border/80 text-left">
              <span className="text-[9px] font-mono text-accent-light uppercase">AI &amp; ML</span>
              <div className="text-[11px] font-bold text-white uppercase">Neural Systems</div>
            </div>
            <div className="p-2 rounded-lg bg-surface/80 border border-border/80 text-left">
              <span className="text-[9px] font-mono text-emerald-400 uppercase">Embedded</span>
              <div className="text-[11px] font-bold text-white uppercase">DSP &amp; MCU</div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. MINIMAL FLOATING SCROLL INDICATOR                                      */}
      {/* ========================================================================= */}
      <motion.button
        variants={createStaggerVariant(2.9)}
        initial="hidden"
        animate="visible"
        onClick={() => onNavigate('home', 'work')}
        className="relative z-20 flex flex-col items-center gap-1.5 text-primary-dim hover:text-white transition-colors cursor-pointer group pb-1 focus:outline-none"
        aria-label="Scroll to explore work"
      >
        <span className="text-[10px] font-mono font-medium tracking-[0.2em] uppercase">
          SCROLL TO EXPLORE
        </span>
        <motion.div
          animate={shouldReduceMotion ? {} : { y: [0, 5, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="flex flex-col items-center text-accent-light"
        >
          <ChevronDown className="w-4 h-4" />
        </motion.div>
      </motion.button>
    </section>
  );
};
