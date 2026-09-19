import React, { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion, useInView } from 'framer-motion';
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
  heroKey?: number;
}

export const Hero: React.FC<HeroProps> = ({ profile, onNavigate, heroKey = 0 }) => {
  const shouldReduceMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const isInView = useInView(heroRef, { amount: 0.25, once: false });
  const [scrollCycle, setScrollCycle] = useState(0);
  const wasOutOfViewRef = useRef(false);

  useEffect(() => {
    if (!isInView) {
      wasOutOfViewRef.current = true;
    } else if (isInView && wasOutOfViewRef.current) {
      wasOutOfViewRef.current = false;
      setScrollCycle((prev) => prev + 1);
    }
  }, [isInView]);

  const activeAnimKey = `hero-cycle-${heroKey}-${scrollCycle}`;

  // Sequential entrance stagger variants for central content (Phase 2: Hero Content lands after cards/circuits)
  const createStaggerVariant = (delay: number) => ({
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 20,
      filter: shouldReduceMotion ? 'none' : 'blur(4px)',
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: shouldReduceMotion ? 0.01 : 0.6,
        delay: shouldReduceMotion ? 0 : delay,
        ease: [0.16, 1, 0.3, 1], // Smooth cinematic curve
      },
    },
  });

  // Floating technical domain cards configuration (Phase 1: Power up first with the hero background & circuitry)
  const techDomains = [
    {
      id: 'ml',
      positionClass: 'top-[14%] sm:top-[15%] left-[2%] sm:left-[3%] md:left-[4%] xl:left-[5%]',
      title: 'MACHINE LEARNING',
      subtitle: 'MODELS • TRAINING • EVALUATION',
      icon: Brain,
      tag: '// SYS.01_ML',
      accentColor: '#818CF8', // Indigo / Soft Violet
      glowClass: 'from-indigo-500/10 to-indigo-500/0',
      borderClass: 'border-indigo-500/30 hover:border-indigo-400/60',
      textColor: 'text-indigo-300',
      delay: 0.20,
    },
    {
      id: 'data',
      positionClass: 'top-[14%] sm:top-[15%] right-[2%] sm:right-[3%] md:right-[4%] xl:right-[5%]',
      title: 'DATA & ANALYTICS',
      subtitle: 'DATA • FEATURES • INSIGHTS',
      icon: Database,
      tag: '// SYS.02_DATA',
      accentColor: '#38BDF8', // Cyan / Light Blue
      glowClass: 'from-cyan-500/10 to-cyan-500/0',
      borderClass: 'border-cyan-500/30 hover:border-cyan-400/60',
      textColor: 'text-cyan-300',
      delay: 0.35,
    },
    {
      id: 'llm',
      positionClass: 'top-[44%] sm:top-[45%] right-[1.5%] sm:right-[2.5%] md:right-[3.5%] xl:right-[4.5%]',
      title: 'LLM & NLP',
      subtitle: 'RAG • AGENTS • NLP',
      icon: Layers,
      tag: '// SYS.03_NLP',
      accentColor: '#A78BFA', // Purple
      glowClass: 'from-purple-500/10 to-purple-500/0',
      borderClass: 'border-purple-500/30 hover:border-purple-400/60',
      textColor: 'text-purple-300',
      delay: 0.50,
    },
    {
      id: 'embedded',
      positionClass: 'bottom-[8%] sm:bottom-[9%] left-[2%] sm:left-[3%] md:left-[4%] xl:left-[5%]',
      title: 'EMBEDDED AI',
      subtitle: 'EDGE • DSP • MCU',
      icon: Cpu,
      tag: '// SYS.04_EDGE',
      accentColor: '#34D399', // Emerald
      glowClass: 'from-emerald-500/10 to-emerald-500/0',
      borderClass: 'border-emerald-500/30 hover:border-emerald-400/60',
      textColor: 'text-emerald-300',
      delay: 0.65,
    },
    {
      id: 'dsp',
      positionClass: 'bottom-[8%] sm:bottom-[9%] right-[2%] sm:right-[3%] md:right-[4%] xl:right-[5%]',
      title: 'AUDIO & SIGNAL PROCESSING',
      subtitle: 'DSP • ANALYSIS • INFERENCE',
      icon: Activity,
      tag: '// SYS.05_DSP',
      accentColor: '#5E6AD2', // Royal Blue
      glowClass: 'from-blue-500/10 to-blue-500/0',
      borderClass: 'border-blue-500/30 hover:border-blue-400/60',
      textColor: 'text-blue-300',
      delay: 0.80,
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
      ref={heroRef}
      aria-label="Hero Introduction"
      className="relative h-screen min-h-[640px] max-h-[1080px] w-full flex flex-col items-center justify-between pt-16 sm:pt-20 pb-4 sm:pb-5 px-4 sm:px-6 lg:px-8 overflow-hidden bg-background"
    >
      <React.Fragment key={activeAnimKey}>
      {/* ========================================================================= */}
      {/* 1. FULL-WIDTH TECHNICAL BACKGROUND & AMBIENT ATMOSPHERE                   */}
      {/* ========================================================================= */}

      {/* Technical Grid Overlay across the Full Viewport */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.8 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="absolute inset-0 bg-tech-grid pointer-events-none"
        aria-hidden="true"
      />

      {/* Central Ambient Radial Glow (Clean backdrop contrast for hero text) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.0, ease: 'easeOut' }}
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
        transition={{ duration: 0.8, delay: 0.15, ease: 'easeOut' }}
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
          {/* ===================================================================== */}
          {/* DEFINITIONS & GLOW FILTERS                                            */}
          {/* ===================================================================== */}
          <defs>
            <linearGradient id="grad-indigo-blue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#818CF8" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#5E6AD2" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="grad-cyan-teal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#34D399" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="grad-purple-cyan" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.4" />
            </linearGradient>
            <linearGradient id="grad-top-fade-center" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#818CF8" stopOpacity="0.55" />
              <stop offset="10%" stopColor="#818CF8" stopOpacity="0.40" />
              <stop offset="25%" stopColor="#818CF8" stopOpacity="0.18" />
              <stop offset="40%" stopColor="#5E6AD2" stopOpacity="0.06" />
              <stop offset="50%" stopColor="#5E6AD2" stopOpacity="0.04" />
              <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.06" />
              <stop offset="75%" stopColor="#38BDF8" stopOpacity="0.18" />
              <stop offset="90%" stopColor="#38BDF8" stopOpacity="0.40" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.55" />
            </linearGradient>
            <filter id="glow-light" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* ===================================================================== */}
          {/* 1. ARCHITECTURAL SCHEMATIC GRID & COORDINATES                         */}
          {/* ===================================================================== */}
          <g opacity="0.35">
            {/* Horizontal schematic guidelines */}
            <line x1="60" y1="180" x2="1380" y2="180" stroke="url(#grad-top-fade-center)" strokeWidth="1" strokeDasharray="4 8" />
            <line x1="60" y1="460" x2="1380" y2="460" stroke="rgba(255, 255, 255, 0.03)" strokeWidth="1" strokeDasharray="3 9" />
            <line x1="60" y1="720" x2="1380" y2="720" stroke="rgba(255, 255, 255, 0.045)" strokeWidth="1" strokeDasharray="4 8" />

            {/* Vertical bus alignment lines */}
            <line x1="160" y1="60" x2="160" y2="840" stroke="rgba(255, 255, 255, 0.035)" strokeWidth="1" strokeDasharray="3 9" />
            <line x1="1280" y1="60" x2="1280" y2="840" stroke="rgba(255, 255, 255, 0.035)" strokeWidth="1" strokeDasharray="3 9" />

            {/* Corner Target Reticles */}
            <path d="M 60,60 L 80,60 M 60,60 L 60,80" stroke="rgba(129, 140, 248, 0.4)" strokeWidth="1.5" />
            <path d="M 1380,60 L 1360,60 M 1380,60 L 1380,80" stroke="rgba(56, 189, 248, 0.4)" strokeWidth="1.5" />
            <path d="M 60,840 L 80,840 M 60,840 L 60,820" stroke="rgba(52, 211, 153, 0.4)" strokeWidth="1.5" />
            <path d="M 1380,840 L 1360,840 M 1380,840 L 1380,820" stroke="rgba(167, 139, 250, 0.4)" strokeWidth="1.5" />
          </g>

          {/* ===================================================================== */}
          {/* 2. LEFT FLANK: ML TO EMBEDDED HIGH-SPEED DUAL CIRCUIT BUS             */}
          {/* ===================================================================== */}
          <g>
            {/* Left Primary PCB Bus (45-degree chamfered geometry with glowing underlay) */}
            <path
              d="M 180,240 L 180,380 L 120,440 L 120,540 L 180,600 L 180,680"
              stroke="rgba(129, 140, 248, 0.15)"
              strokeWidth="4"
              fill="none"
            />
            <path
              d="M 180,240 L 180,380 L 120,440 L 120,540 L 180,600 L 180,680"
              stroke="url(#grad-indigo-blue)"
              strokeWidth="1.6"
              strokeDasharray="8 6"
              className="animate-dash-flow"
              fill="none"
            />

            {/* Left Secondary Bus (Parallel High-Throughput Track) */}
            <path
              d="M 230,240 L 230,360 L 170,420 L 170,560 L 230,620 L 230,680"
              stroke="rgba(52, 211, 153, 0.45)"
              strokeWidth="1.2"
              strokeDasharray="5 5"
              className="animate-dash-flow-slow"
              fill="none"
            />

            {/* Inward Branch toward central core badge */}
            <path
              d="M 170,420 L 280,420 L 330,370 L 480,370"
              stroke="rgba(129, 140, 248, 0.35)"
              strokeWidth="1.2"
              strokeDasharray="6 6"
              className="animate-dash-flow"
              fill="none"
            />

            {/* Left Circuit Hardware Via Pins & Logic Nodes */}
            <circle cx="180" cy="240" r="3.5" fill="#818CF8" />
            <circle cx="180" cy="240" r="6.5" fill="none" stroke="#818CF8" strokeWidth="1" opacity="0.6" />
            
            <circle cx="120" cy="440" r="3" fill="#818CF8" />
            <circle cx="120" cy="540" r="3" fill="#34D399" />
            
            <circle cx="180" cy="680" r="3.5" fill="#34D399" />
            <circle cx="180" cy="680" r="6.5" fill="none" stroke="#34D399" strokeWidth="1" opacity="0.6" />

            <circle cx="480" cy="370" r="2.5" fill="#818CF8" />

            {/* Left Telemetry Labels */}
            <text x="65" y="444" fill="rgba(129, 140, 248, 0.65)" fontSize="9" fontFamily="monospace">
              [BUS.01_ML]
            </text>
            <text x="65" y="544" fill="rgba(52, 211, 153, 0.65)" fontSize="9" fontFamily="monospace">
              [BUS.04_MCU]
            </text>
          </g>

          {/* ===================================================================== */}
          {/* 3. RIGHT FLANK: DATA -> NLP -> DSP TRIPLE-NODE HIGHWAY                */}
          {/* ===================================================================== */}
          <g>
            {/* Right Primary Highway (Stepped Chamfer Route with glowing underlay) */}
            <path
              d="M 1260,240 L 1260,340 L 1320,400 L 1320,520 L 1260,580 L 1260,680"
              stroke="rgba(56, 189, 248, 0.15)"
              strokeWidth="4"
              fill="none"
            />
            <path
              d="M 1260,240 L 1260,340 L 1320,400 L 1320,520 L 1260,580 L 1260,680"
              stroke="url(#grad-cyan-teal)"
              strokeWidth="1.6"
              strokeDasharray="8 6"
              className="animate-dash-flow-slow"
              fill="none"
            />

            {/* Right Inner Bus Interconnecting NLP & Core */}
            <path
              d="M 1200,240 L 1200,360 L 1260,420 L 1260,550 L 1200,610 L 1200,680"
              stroke="rgba(167, 139, 250, 0.48)"
              strokeWidth="1.3"
              strokeDasharray="6 6"
              className="animate-dash-flow"
              fill="none"
            />

            {/* Inward Branch connecting right bus toward central buttons */}
            <path
              d="M 1260,420 L 1150,420 L 1100,470 L 960,470"
              stroke="rgba(56, 189, 248, 0.35)"
              strokeWidth="1.2"
              strokeDasharray="6 6"
              className="animate-dash-flow"
              fill="none"
            />

            {/* Right Via Pins & Data Points */}
            <circle cx="1260" cy="240" r="3.5" fill="#38BDF8" />
            <circle cx="1260" cy="240" r="6.5" fill="none" stroke="#38BDF8" strokeWidth="1" opacity="0.6" />

            <circle cx="1320" cy="400" r="3" fill="#38BDF8" />
            <circle cx="1260" cy="420" r="3.5" fill="#A78BFA" />
            <circle cx="1320" cy="520" r="3" fill="#5E6AD2" />

            <circle cx="1260" cy="680" r="3.5" fill="#5E6AD2" />
            <circle cx="1260" cy="680" r="6.5" fill="none" stroke="#5E6AD2" strokeWidth="1" opacity="0.6" />

            <circle cx="960" cy="470" r="2.5" fill="#38BDF8" />

            {/* Right Telemetry Labels */}
            <text x="1335" y="404" fill="rgba(56, 189, 248, 0.65)" fontSize="9" fontFamily="monospace">
              [BUS.02_DATA]
            </text>
            <text x="1335" y="524" fill="rgba(94, 106, 210, 0.65)" fontSize="9" fontFamily="monospace">
              [BUS.05_DSP]
            </text>
          </g>

          {/* ===================================================================== */}
          {/* 4. CROSS-SYSTEM ARCHITECTURAL BRIDGES (SUBTLE LOWER & UPPER RUNNERS)   */}
          {/* ===================================================================== */}
          <g>
            {/* Top Clean Bridge (Visible on left & right flanks, fading in the center) */}
            <path
              d="M 230,240 L 350,160 L 1090,160 L 1200,240"
              stroke="url(#grad-top-fade-center)"
              strokeWidth="1.3"
              strokeDasharray="6 6"
              className="animate-dash-flow"
              fill="none"
            />

            {/* Bottom Clean Bridge (Green emerald runner behind scroll indicator) */}
            <path
              d="M 230,680 L 350,760 L 1090,760 L 1200,680"
              stroke="rgba(52, 211, 153, 0.45)"
              strokeWidth="1.3"
              strokeDasharray="6 6"
              className="animate-dash-flow-slow"
              fill="none"
            />
          </g>

          {/* ===================================================================== */}
          {/* 5. FLOWING DATA PACKETS & ENERGY PULSES                               */}
          {/* ===================================================================== */}
          <circle cx="180" cy="240" r="3" fill="#818CF8">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle cx="120" cy="440" r="2.5" fill="#38BDF8">
            <animate attributeName="opacity" values="1;0.4;1" dur="1.7s" repeatCount="indefinite" />
          </circle>
          <circle cx="1260" cy="240" r="3" fill="#38BDF8">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="2.1s" repeatCount="indefinite" />
          </circle>
          <circle cx="1320" cy="520" r="2.5" fill="#A78BFA">
            <animate attributeName="opacity" values="1;0.4;1" dur="1.9s" repeatCount="indefinite" />
          </circle>
          <circle cx="180" cy="680" r="3" fill="#34D399">
            <animate attributeName="opacity" values="0.4;1;0.4" dur="2.3s" repeatCount="indefinite" />
          </circle>
          <circle cx="1260" cy="680" r="3" fill="#5E6AD2">
            <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />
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
                duration: shouldReduceMotion ? 0.01 : 0.65,
                delay: shouldReduceMotion ? 0 : domain.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`absolute ${domain.positionClass} max-w-[195px] lg:max-w-[220px] pointer-events-auto group`}
            >
              <div
                className={`relative rounded-xl p-2.5 sm:p-3 bg-surface/85 backdrop-blur-md border ${domain.borderClass} transition-all duration-300 shadow-lg shadow-black/30 hover:shadow-xl hover:-translate-y-0.5`}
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
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[9px] font-mono text-primary-dim uppercase tracking-wider">
                    {domain.tag}
                  </span>
                  <div className="p-1 rounded-md bg-surface-elevated/80 border border-border/80 text-white group-hover:scale-105 transition-transform">
                    <IconComponent className="w-3 h-3" style={{ color: domain.accentColor }} />
                  </div>
                </div>

                {/* Domain Title */}
                <h3 className="text-[11.5px] sm:text-xs font-bold text-white tracking-wide uppercase leading-snug group-hover:text-white transition-colors">
                  {domain.title}
                </h3>

                {/* Subtitle / Capabilities */}
                <p className="text-[9.5px] font-mono text-primary-muted tracking-wider uppercase mt-0.5 leading-relaxed">
                  {domain.subtitle}
                </p>

                {/* Active pulsating beacon dot */}
                <div className="mt-1.5 pt-1.5 border-t border-border/50 flex items-center gap-1.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full animate-subtle-pulse"
                    style={{ backgroundColor: domain.accentColor }}
                  />
                  <span className="text-[8.5px] font-mono text-primary-dim uppercase">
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
      <div className="relative max-w-4xl mx-auto w-full text-center flex flex-col items-center z-20 my-auto py-1 sm:py-2">
        <div className="flex flex-col items-center w-full">
          {/* Step 1: 0.95s - Technical Category Badge */}
          <motion.div
            variants={createStaggerVariant(0.95)}
            initial="hidden"
            animate="visible"
            className="mb-3 sm:mb-4"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface/90 border border-border/90 text-[10.5px] sm:text-[11px] font-mono font-medium tracking-[0.2em] text-primary hover:text-white uppercase backdrop-blur-md shadow-lg shadow-black/20 hover:border-accent/50 transition-all">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-subtle-pulse shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
              <span>AI • SOFTWARE • EMBEDDED</span>
            </div>
          </motion.div>

          {/* Step 2: 1.08s - Dominant Name (Primary Visual Focal Point) */}
          <motion.h1
            variants={createStaggerVariant(1.08)}
            initial="hidden"
            animate="visible"
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tightest text-white uppercase mb-2.5 leading-none select-none drop-shadow-[0_4px_24px_rgba(255,255,255,0.12)]"
          >
            {name}
          </motion.h1>

          {/* Step 3: 1.20s - Professional Headline Role */}
          <motion.div
            variants={createStaggerVariant(1.20)}
            initial="hidden"
            animate="visible"
            className="mb-3 sm:mb-3.5"
          >
            <h2 className="text-xs sm:text-sm md:text-base font-bold tracking-[0.22em] text-accent-light uppercase font-mono">
              {headline}
            </h2>
          </motion.div>

          {/* Step 4: 1.32s - Supporting Value Statement */}
          <motion.p
            variants={createStaggerVariant(1.32)}
            initial="hidden"
            animate="visible"
            className="max-w-xl text-xs sm:text-sm md:text-base text-primary-muted leading-relaxed mb-5 sm:mb-6 font-normal px-4"
          >
            {supportingText}
          </motion.p>

          {/* Step 5: 1.44s - CTA Action Buttons */}
          <motion.div
            variants={createStaggerVariant(1.44)}
            initial="hidden"
            animate="visible"
            className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto mb-4 sm:mb-5"
          >
            <button
              onClick={() => onNavigate('home', 'work')}
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-lg bg-white text-black font-semibold text-xs font-mono tracking-wider uppercase hover:bg-[#E4E4E7] active:scale-[0.98] transition-all duration-150 shadow-xl shadow-white/5 hover:shadow-white/20 focus-visible:ring-2 focus-visible:ring-accent"
              aria-label="View selected work and case studies"
            >
              <span>VIEW MY WORK</span>
              <ArrowDown className="w-3.5 h-3.5 stroke-[2.5] transform group-hover:translate-y-0.5 transition-transform duration-200" />
            </button>

            <button
              onClick={() => onNavigate('home', 'contact')}
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-lg bg-surface/90 hover:bg-surface-elevated text-primary hover:text-white font-semibold text-xs font-mono tracking-wider uppercase border border-border hover:border-accent/50 active:scale-[0.98] transition-all duration-150 shadow-md focus-visible:ring-2 focus-visible:ring-accent"
              aria-label="Navigate to contact section"
            >
              <Mail className="w-3.5 h-3.5 text-accent-light stroke-[2] transform group-hover:scale-110 transition-transform duration-200" />
              <span>CONTACT ME</span>
            </button>
          </motion.div>

          {/* Step 6: 1.56s - Availability Status Indicator */}
          <motion.div
            variants={createStaggerVariant(1.56)}
            initial="hidden"
            animate="visible"
            className="pt-3 border-t border-border/60 flex items-center justify-center gap-2 text-xs font-mono text-primary-muted"
          >
            <span className="w-2 h-2 rounded-full bg-accent animate-subtle-pulse shadow-[0_0_6px_rgba(94,106,210,0.8)]" />
            <span>
              {profile?.status || 'Available for high-impact roles & collaborations'}
            </span>
          </motion.div>

          {/* Mobile Technical Domains Strip (Clean 2-Badge Grid for Mobile Viewports) */}
          <motion.div
            variants={createStaggerVariant(1.56)}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 gap-2 mt-4 w-full max-w-xs md:hidden"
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
        variants={createStaggerVariant(1.70)}
        initial="hidden"
        animate="visible"
        onClick={() => onNavigate('home', 'work')}
        className="relative z-20 flex flex-col items-center gap-1 text-primary-dim hover:text-white transition-colors cursor-pointer group pb-2 focus:outline-none"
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
      </React.Fragment>
    </section>
  );
};
