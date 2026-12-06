import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDown,
  Mail,
  ChevronDown,
  ChevronUp,
  Brain,
  Database,
  Layers,
  Cpu,
  Activity,
  Terminal,
  Code,
  Shield,
  Zap,
  Sparkles,
} from 'lucide-react';
import { Profile, HeroModule } from '../../types/portfolio';
import { defaultHeroModules } from '../../data/heroModules';

interface HeroProps {
  profile: Profile;
  modules?: HeroModule[];
  onNavigate: (route: string, sectionId?: string) => void;
  heroKey?: number;
  isEditingLayout?: boolean;
  onUpdateProfile?: (updated: Profile) => void;
  onSaveLayout?: (updated: Profile) => Promise<{ success: boolean; error?: string }>;
  onCloseLayoutEditor?: () => void;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  brain: Brain,
  database: Database,
  layers: Layers,
  cpu: Cpu,
  activity: Activity,
  terminal: Terminal,
  code: Code,
  shield: Shield,
  zap: Zap,
  sparkles: Sparkles,
};

const POSITION_CLASSES = [
  'top-[4%] sm:top-[5%] left-[2%] sm:left-[3%] md:left-[4%] xl:left-[5%]',
  'top-[4%] sm:top-[5%] right-[2%] sm:right-[3%] md:right-[4%] xl:right-[5%]',
  'top-[37%] sm:top-[38%] right-[1.5%] sm:right-[2.5%] md:right-[3.5%] xl:right-[4.5%]',
  'bottom-[8%] sm:bottom-[9%] left-[2%] sm:left-[3%] md:left-[4%] xl:left-[5%]',
  'bottom-[8%] sm:bottom-[9%] right-[2%] sm:right-[3%] md:right-[4%] xl:right-[5%]',
];

const DELAYS = [0.10, 0.18, 0.26, 0.34, 0.42];

export const Hero: React.FC<HeroProps> = ({
  profile,
  modules,
  onNavigate,
  heroKey = 0,
  isEditingLayout = false,
  onUpdateProfile,
  onSaveLayout,
  onCloseLayoutEditor,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [savingLayout, setSavingLayout] = React.useState(false);
  const [isEditorCollapsed, setIsEditorCollapsed] = React.useState(false);
  const [activeControl, setActiveControl] = React.useState<
    null | 'heroImageSize' | 'heroImageFade' | 'heroImageOffsetX' | 'heroImageOffsetY' | 'heroContentOffsetX' | 'heroContentOffsetY' | 'heroContentScale'
  >(null);
  const activeAnimKey = `hero-cycle-${heroKey}`;

  // Typewriter + backspace cycling effect for Hero headline
  const primaryHeadline = profile?.headline || 'AI & Software Developer';
  const headlineList = React.useMemo(() => {
    const custom = (profile?.heroHeadlines || []).map((s) => s.trim()).filter(Boolean);
    if (custom.length > 0) return custom;
    const defaults = [
      primaryHeadline,
      'AI & Software Engineer',
      'Open Source Contributor',
      'Backend Integration',
    ];
    return Array.from(new Set(defaults));
  }, [profile?.heroHeadlines, primaryHeadline]);

  const [headlineIdx, setHeadlineIdx] = React.useState(0);
  const [typedText, setTypedText] = React.useState('');
  const [isDeleting, setIsDeleting] = React.useState(false);

  React.useEffect(() => {
    if (shouldReduceMotion) {
      setTypedText(headlineList[0] || primaryHeadline);
      return;
    }

    const currentFull = headlineList[headlineIdx % headlineList.length] || primaryHeadline;

    if (!isDeleting && typedText === currentFull) {
      const pause = setTimeout(() => setIsDeleting(true), 1800);
      return () => clearTimeout(pause);
    }

    if (isDeleting && typedText === '') {
      const pause = setTimeout(() => {
        setIsDeleting(false);
        setHeadlineIdx((prev) => (prev + 1) % headlineList.length);
      }, 320);
      return () => clearTimeout(pause);
    }

    const timer = setTimeout(
      () => {
        setTypedText((prev) =>
          isDeleting
            ? currentFull.slice(0, Math.max(0, prev.length - 1))
            : currentFull.slice(0, prev.length + 1)
        );
      },
      isDeleting ? 35 : 65
    );

    return () => clearTimeout(timer);
  }, [typedText, isDeleting, headlineIdx, headlineList, primaryHeadline, shouldReduceMotion]);

  const updateField = (field: keyof Profile, value: number) => {
    if (!onUpdateProfile) return;
    onUpdateProfile({ ...profile, [field]: value });
  };

  const handleResetLayout = () => {
    if (!onUpdateProfile) return;
    onUpdateProfile({
      ...profile,
      heroImageSize: 280,
      heroImageOffsetX: 0,
      heroImageOffsetY: 0,
      heroImageFade: 62,
      heroContentOffsetX: 0,
      heroContentOffsetY: 0,
      heroContentScale: 100,
    });
  };

  const handleSave = async () => {
    if (!onSaveLayout) return;
    setSavingLayout(true);
    await onSaveLayout(profile);
    setSavingLayout(false);
  };

  // Sequential entrance stagger variants for central content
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
        duration: shouldReduceMotion ? 0.01 : 0.42,
        delay: shouldReduceMotion ? 0 : delay,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  });

  // Dynamic hero domain modules configuration
  const activeModules = (modules && modules.length > 0) ? modules : defaultHeroModules;
  const techDomains = activeModules.slice(0, 5).map((mod, index) => {
    const IconComponent = ICON_MAP[mod.icon?.toLowerCase()] || Brain;
    return {
      id: mod.id || `sys-${index + 1}`,
      positionClass: POSITION_CLASSES[index] || POSITION_CLASSES[0],
      title: mod.title,
      subtitle: mod.subtitle,
      icon: IconComponent,
      tag: mod.tag,
      accentColor: mod.accentColor || '#6366F1',
      delay: DELAYS[index] || 0.10 + index * 0.08,
    };
  });

  const name = profile?.name || 'SUDHIR SHARMA';
  const supportingText =
    profile?.supportingText ||
    'Building intelligent software and practical technology solutions that solve real problems.';

  return (
    <section
      id="hero"
      aria-label="Hero Introduction"
      className="relative min-h-screen w-full flex flex-col items-center justify-between pt-14 sm:pt-16 pb-2 sm:pb-3 px-4 sm:px-6 lg:px-8 overflow-x-clip bg-transparent"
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
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] sm:w-[900px] h-[500px] rounded-full blur-[140px] pointer-events-none animate-ambient-1"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.55) 0%, rgba(226, 232, 240, 0.2) 45%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      {/* Left Flank Ambient Mist Depth */}
      <div
        className="absolute top-1/3 -left-[10%] w-[550px] h-[550px] rounded-full blur-[150px] pointer-events-none animate-ambient-2"
        style={{
          background:
            'radial-gradient(circle, rgba(148, 163, 184, 0.14) 0%, rgba(203, 213, 225, 0.04) 50%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      {/* Right Flank Ambient Mist Depth */}
      <div
        className="absolute top-1/3 -right-[10%] w-[550px] h-[550px] rounded-full blur-[150px] pointer-events-none animate-ambient-3"
        style={{
          background:
            'radial-gradient(circle, rgba(42, 140, 130, 0.08) 0%, rgba(148, 163, 184, 0.04) 50%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      {/* Stage container locked to max-w-[1440px] so SVG pins, SYS boxes, and center content stay aligned at any zoom level */}
      <div className="relative w-full max-w-[1440px] mx-auto flex-1 flex flex-col items-center justify-between">
      {/* ========================================================================= */}
      {/* 2. FULL-WIDTH DISTRIBUTED NETWORK & CIRCUIT PATHS (SVG ENVIRONMENT)        */}
      {/* ========================================================================= */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.55, delay: 0.08, ease: 'easeOut' }}
        className="absolute inset-0 w-full h-full pointer-events-none select-none z-0"
        aria-hidden="true"
      >
        <svg
          className="w-full h-full"
          viewBox="0 100 1440 710"
          preserveAspectRatio="xMidYMid meet"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* ===================================================================== */}
          {/* DEFINITIONS & GLOW FILTERS                                            */}
          {/* ===================================================================== */}
          <defs>
            <linearGradient id="grad-indigo-blue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id="grad-cyan-teal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0.6" />
            </linearGradient>
            <linearGradient id="grad-purple-cyan" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="grad-top-fade-center" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6366F1" stopOpacity="0.7" />
              <stop offset="10%" stopColor="#6366F1" stopOpacity="0.5" />
              <stop offset="25%" stopColor="#818CF8" stopOpacity="0.25" />
              <stop offset="40%" stopColor="#5E6AD2" stopOpacity="0.08" />
              <stop offset="50%" stopColor="#5E6AD2" stopOpacity="0.05" />
              <stop offset="60%" stopColor="#0EA5E9" stopOpacity="0.08" />
              <stop offset="75%" stopColor="#0EA5E9" stopOpacity="0.25" />
              <stop offset="90%" stopColor="#0EA5E9" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.7" />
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
            <line x1="60" y1="460" x2="1380" y2="460" stroke="rgba(17, 24, 39, 0.05)" strokeWidth="1" strokeDasharray="3 9" />
            <line x1="60" y1="720" x2="1380" y2="720" stroke="rgba(17, 24, 39, 0.06)" strokeWidth="1" strokeDasharray="4 8" />

            {/* Vertical bus alignment lines */}
            <line x1="160" y1="60" x2="160" y2="840" stroke="rgba(17, 24, 39, 0.05)" strokeWidth="1" strokeDasharray="3 9" />
            <line x1="1280" y1="60" x2="1280" y2="840" stroke="rgba(17, 24, 39, 0.05)" strokeWidth="1" strokeDasharray="3 9" />

            {/* Corner Target Reticles */}
            <path d="M 60,60 L 80,60 M 60,60 L 60,80" stroke="rgba(82, 82, 91, 0.25)" strokeWidth="1.5" />
            <path d="M 1380,60 L 1360,60 M 1380,60 L 1380,80" stroke="rgba(82, 82, 91, 0.25)" strokeWidth="1.5" />
            <path d="M 60,840 L 80,840 M 60,840 L 60,820" stroke="rgba(15, 118, 110, 0.25)" strokeWidth="1.5" />
            <path d="M 1380,840 L 1360,840 M 1380,840 L 1380,820" stroke="rgba(82, 82, 91, 0.25)" strokeWidth="1.5" />
          </g>

          {/* ===================================================================== */}
          {/* 2. LEFT FLANK: ML TO EMBEDDED HIGH-SPEED DUAL CIRCUIT BUS             */}
          {/* ===================================================================== */}
          <g>
            {/* Left Primary PCB Bus (45-degree chamfered geometry) */}
            <path
              d="M 180,240 L 180,380 L 120,440 L 120,540 L 180,600 L 180,680"
              stroke="url(#grad-indigo-blue)"
              strokeWidth="1.3"
              strokeDasharray="8 6"
              className="animate-dash-flow"
              fill="none"
            />

            {/* Left Secondary Bus (Parallel High-Throughput Track) */}
            <path
              d="M 230,240 L 230,360 L 170,420 L 170,560 L 230,620 L 230,680"
              stroke="rgba(16, 185, 129, 0.5)"
              strokeWidth="1.2"
              strokeDasharray="5 5"
              className="animate-dash-flow-slow"
              fill="none"
            />

            {/* Inward Branch toward central core badge */}
            <path
              d="M 170,420 L 280,420 L 330,370 L 480,370"
              stroke="rgba(99, 102, 241, 0.45)"
              strokeWidth="1.2"
              strokeDasharray="6 6"
              className="animate-dash-flow"
              fill="none"
            />

            {/* Left Circuit Hardware Via Pins & Logic Nodes */}
            <circle cx="180" cy="240" r="3.5" fill="#6366F1" />
            <circle cx="180" cy="240" r="6.5" fill="none" stroke="#6366F1" strokeWidth="1" opacity="0.65" />
            
            <circle cx="120" cy="440" r="3" fill="#6366F1" />
            <circle cx="120" cy="540" r="3" fill="#10B981" />
            
            <circle cx="180" cy="680" r="3.5" fill="#10B981" />
            <circle cx="180" cy="680" r="6.5" fill="none" stroke="#10B981" strokeWidth="1" opacity="0.65" />

            <circle cx="480" cy="370" r="2.5" fill="#6366F1" />

            {/* Left Telemetry Labels */}
            <text x="65" y="444" fill="rgba(79, 70, 229, 0.75)" fontSize="9" fontFamily="monospace">
              [BUS.01_ML]
            </text>
            <text x="65" y="544" fill="rgba(5, 150, 105, 0.75)" fontSize="9" fontFamily="monospace">
              [BUS.04_MCU]
            </text>
          </g>

          {/* ===================================================================== */}
          {/* 3. RIGHT FLANK: DATA -> NLP -> DSP TRIPLE-NODE HIGHWAY                */}
          {/* ===================================================================== */}
          <g>
            {/* Right Primary Highway (Stepped Chamfer Route) */}
            <path
              d="M 1260,240 L 1260,340 L 1320,400 L 1320,520 L 1260,580 L 1260,680"
              stroke="url(#grad-cyan-teal)"
              strokeWidth="1.3"
              strokeDasharray="8 6"
              className="animate-dash-flow-slow"
              fill="none"
            />

            {/* Right Inner Bus Interconnecting NLP & Core */}
            <path
              d="M 1200,240 L 1200,360 L 1260,420 L 1260,550 L 1200,610 L 1200,680"
              stroke="rgba(139, 92, 246, 0.5)"
              strokeWidth="1.3"
              strokeDasharray="6 6"
              className="animate-dash-flow"
              fill="none"
            />

            {/* Inward Branch connecting right bus toward central buttons */}
            <path
              d="M 1260,420 L 1150,420 L 1100,470 L 960,470"
              stroke="rgba(14, 165, 233, 0.45)"
              strokeWidth="1.2"
              strokeDasharray="6 6"
              className="animate-dash-flow"
              fill="none"
            />

            {/* Right Via Pins & Data Points */}
            <circle cx="1260" cy="240" r="3.5" fill="#0EA5E9" />
            <circle cx="1260" cy="240" r="6.5" fill="none" stroke="#0EA5E9" strokeWidth="1" opacity="0.65" />

            <circle cx="1320" cy="400" r="3" fill="#0EA5E9" />
            <circle cx="1260" cy="420" r="3.5" fill="#8B5CF6" />
            <circle cx="1320" cy="520" r="3" fill="#6366F1" />

            <circle cx="1260" cy="680" r="3.5" fill="#6366F1" />
            <circle cx="1260" cy="680" r="6.5" fill="none" stroke="#6366F1" strokeWidth="1" opacity="0.65" />

            <circle cx="960" cy="470" r="2.5" fill="#0EA5E9" />

            {/* Right Telemetry Labels */}
            <text x="1335" y="404" fill="rgba(2, 132, 199, 0.75)" fontSize="9" fontFamily="monospace">
              [BUS.02_DATA]
            </text>
            <text x="1335" y="524" fill="rgba(79, 70, 229, 0.75)" fontSize="9" fontFamily="monospace">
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
              stroke="rgba(16, 185, 129, 0.5)"
              strokeWidth="1.3"
              strokeDasharray="6 6"
              className="animate-dash-flow-slow"
              fill="none"
            />
          </g>

          {/* ===================================================================== */}
          {/* 5. FLOWING DATA PACKETS & ENERGY PULSES                               */}
          {/* ===================================================================== */}
          <circle cx="180" cy="240" r="3" fill="#6366F1">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle cx="120" cy="440" r="2.5" fill="#0EA5E9">
            <animate attributeName="opacity" values="1;0.4;1" dur="1.7s" repeatCount="indefinite" />
          </circle>
          <circle cx="1260" cy="240" r="3" fill="#0EA5E9">
            <animate attributeName="opacity" values="0.3;1;0.3" dur="2.1s" repeatCount="indefinite" />
          </circle>
          <circle cx="1320" cy="520" r="2.5" fill="#8B5CF6">
            <animate attributeName="opacity" values="1;0.4;1" dur="1.9s" repeatCount="indefinite" />
          </circle>
          <circle cx="180" cy="680" r="3" fill="#10B981">
            <animate attributeName="opacity" values="0.4;1;0.4" dur="2.3s" repeatCount="indefinite" />
          </circle>
          <circle cx="1260" cy="680" r="3" fill="#6366F1">
            <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />
          </circle>
        </svg>
      </motion.div>

      {/* ========================================================================= */}
      {/* 3. DISTRIBUTED TECHNICAL DOMAIN CARDS (5 POSITIONED LABELS)                */}
      {/* ========================================================================= */}
      <div className="absolute inset-0 pointer-events-none z-10 hidden md:block select-none">
        {techDomains.map((domain, index) => {
          const IconComponent = domain.icon;
          return (
            <motion.div
              key={domain.id}
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0.01 : 0.45,
                delay: shouldReduceMotion ? 0 : domain.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
              className={`absolute ${domain.positionClass} max-w-[195px] lg:max-w-[220px] pointer-events-auto group`}
            >
              <div
                className="relative rounded-xl p-[1px] overflow-hidden transition-all duration-300 shadow-md shadow-black/10 hover:shadow-lg hover:-translate-y-0.5"
                style={{
                  backgroundColor: `${domain.accentColor}40`,
                  boxShadow: `0 0 12px ${domain.accentColor}22`,
                }}
              >
                {/* Sleek rotating border light - 1px thin, sharp, and bright */}
                <div
                  className="absolute top-1/2 left-1/2 w-[350%] h-[350%] pointer-events-none animate-border-beam"
                  style={{
                    background: `conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 72deg, ${domain.accentColor} 84deg, #FFFFFF 90deg, ${domain.accentColor} 96deg, transparent 108deg, transparent 360deg)`,
                    filter: 'brightness(1.25) saturate(1.35)',
                    animationDelay: `${index * -2.4}s`,
                  }}
                />

                {/* Inner Card content container */}
                <div className="relative z-10 w-full h-full rounded-[11px] p-2.5 sm:p-3 bg-surface/90 backdrop-blur-md">
                  {/* Header: Micro-tag + Icon */}
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[9px] font-mono text-primary-dim uppercase tracking-wider">
                      {domain.tag}
                    </span>
                    <div className="p-1 rounded-md bg-surface-elevated/80 border border-border/80 text-primary group-hover:scale-105 transition-transform">
                      <IconComponent className="w-3 h-3" style={{ color: domain.accentColor }} />
                    </div>
                  </div>

                  {/* Domain Title */}
                  <h3 className="text-[11.5px] sm:text-xs font-bold text-primary tracking-wide uppercase leading-snug group-hover:text-primary transition-colors">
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
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 4. CENTRAL HERO CONTENT (PRIMARY FOCAL POINT)                              */}
      {/* ========================================================================= */}
      <div
        className={`relative max-w-4xl mx-auto w-full text-center flex flex-col items-center z-20 my-auto ${
          profile?.heroImageUrl ? 'pt-0 pb-1' : 'pt-8 sm:pt-12 pb-2'
        }`}
      >
        <div className="flex flex-col items-center w-full">
          {/* Optional Background-Free Hero Photo */}
          {profile?.heroImageUrl && (
            <motion.div
              variants={createStaggerVariant(0.32)}
              initial="hidden"
              animate="visible"
              className="-mb-1 sm:-mb-2"
            >
              <img
                src={profile.heroImageUrl}
                alt={name}
                className="w-auto object-contain mx-auto bg-transparent pointer-events-none select-none"
                style={{
                  height: `${profile.heroImageSize ?? 280}px`,
                  maxWidth: '90vw',
                  transform: `translate(${profile.heroImageOffsetX ?? 0}px, ${profile.heroImageOffsetY ?? 0}px)`,
                  maskImage: `linear-gradient(to bottom, black ${profile.heroImageFade ?? 62}%, transparent 100%)`,
                  WebkitMaskImage: `linear-gradient(to bottom, black ${profile.heroImageFade ?? 62}%, transparent 100%)`,
                }}
              />
            </motion.div>
          )}

          {/* Center Text & CTA Block (independently adjustable via CMS) */}
          <div
            className="flex flex-col items-center w-full origin-top"
            style={{
              transform:
                profile?.heroContentOffsetX ||
                profile?.heroContentOffsetY ||
                (profile?.heroContentScale && profile.heroContentScale !== 100)
                  ? `translate(${profile.heroContentOffsetX ?? 0}px, ${profile.heroContentOffsetY ?? 0}px) scale(${(profile.heroContentScale ?? 100) / 100})`
                  : undefined,
            }}
          >

          {/* Step 1: Technical Category Badge */}
          <motion.div
            variants={createStaggerVariant(0.38)}
            initial="hidden"
            animate="visible"
            className="mb-3 sm:mb-4"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-elevated/90 border border-border text-[10.5px] sm:text-[11px] font-mono font-medium tracking-[0.2em] text-primary uppercase backdrop-blur-md shadow-sm hover:border-accent/50 transition-all">
              <span className="w-2 h-2 rounded-full bg-teal-600 animate-subtle-pulse" />
              <span>AI • SOFTWARE • EMBEDDED</span>
            </div>
          </motion.div>

          {/* Step 2: 1.08s - Dominant Name (Primary Visual Focal Point) */}
          <motion.h1
            variants={createStaggerVariant(0.46)}
            initial="hidden"
            animate="visible"
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tightest text-primary uppercase mb-2.5 leading-none select-none"
          >
            {name}
          </motion.h1>

          {/* Step 3: 1.20s - Professional Headline Role (Typewriter + Backspace) */}
          <motion.div
            variants={createStaggerVariant(0.54)}
            initial="hidden"
            animate="visible"
            className="mb-3 sm:mb-3.5 min-h-[1.5rem] flex items-center justify-center"
          >
            <h2 className="text-xs sm:text-sm md:text-base font-bold tracking-[0.22em] text-accent-light uppercase font-mono inline-flex items-center">
              <span>{typedText || '\u00A0'}</span>
              {!shouldReduceMotion && (
                <span
                  className="inline-block w-[2.5px] h-[1.15em] bg-orange-500 ml-1 animate-cursor-blink"
                  aria-hidden="true"
                />
              )}
            </h2>
          </motion.div>

          {/* Step 4: 1.32s - Supporting Value Statement */}
          <motion.p
            variants={createStaggerVariant(0.62)}
            initial="hidden"
            animate="visible"
            className="max-w-xl text-xs sm:text-sm md:text-base text-primary-muted leading-relaxed mb-5 sm:mb-6 font-normal px-4"
          >
            {supportingText}
          </motion.p>

          {/* Step 5: 1.44s - CTA Action Buttons */}
          <motion.div
            variants={createStaggerVariant(0.70)}
            initial="hidden"
            animate="visible"
            className="flex flex-col sm:flex-row items-center justify-center gap-3.5 w-full sm:w-auto mb-4 sm:mb-5"
          >
            <button
              onClick={() => onNavigate('home', 'work')}
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-lg bg-accent text-white font-semibold text-xs font-mono tracking-wider uppercase hover:bg-accent-hover active:scale-[0.98] transition-all duration-150 shadow-sm focus-visible:ring-2 focus-visible:ring-accent"
              aria-label="View selected work and case studies"
            >
              <span>VIEW MY WORK</span>
              <ArrowDown className="w-3.5 h-3.5 stroke-[2.5] transform group-hover:translate-y-0.5 transition-transform duration-200" />
            </button>

            <button
              onClick={() => onNavigate('home', 'contact')}
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-lg bg-surface/95 hover:bg-surface-elevated text-primary font-semibold text-xs font-mono tracking-wider uppercase border border-border hover:border-accent/50 active:scale-[0.98] transition-all duration-150 shadow-sm focus-visible:ring-2 focus-visible:ring-accent"
              aria-label="Navigate to contact section"
            >
              <Mail className="w-3.5 h-3.5 text-accent-light stroke-[2] transform group-hover:scale-110 transition-transform duration-200" />
              <span>CONTACT ME</span>
            </button>
          </motion.div>

          {/* Step 6: 1.56s - Availability Status Indicator */}
          <motion.div
            variants={createStaggerVariant(0.76)}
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
            variants={createStaggerVariant(0.76)}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 gap-2 mt-4 w-full max-w-xs md:hidden"
          >
            <div className="p-2 rounded-lg bg-surface/80 border border-border/80 text-left">
              <span className="text-[9px] font-mono text-accent-light uppercase">AI &amp; ML</span>
              <div className="text-[11px] font-bold text-primary uppercase">Neural Systems</div>
            </div>
            <div className="p-2 rounded-lg bg-surface/80 border border-border/80 text-left">
              <span className="text-[9px] font-mono text-emerald-600 uppercase">Embedded</span>
              <div className="text-[11px] font-bold text-primary uppercase">DSP &amp; MCU</div>
            </div>
          </motion.div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. MINIMAL FLOATING SCROLL INDICATOR                                      */}
      {/* ========================================================================= */}
      <motion.button
        variants={createStaggerVariant(0.82)}
        initial="hidden"
        animate="visible"
        onClick={() => onNavigate('home', 'work')}
        className="relative z-20 flex flex-col items-center gap-1 text-primary-dim hover:text-primary transition-colors cursor-pointer group pb-2 focus:outline-none"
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
      </div>
      </React.Fragment>

      {/* Bottom Floating Visual Layout Editor Dock */}
      {isEditingLayout && (() => {
        const controls = [
          {
            key: 'heroImageSize' as const,
            label: 'Photo Size',
            value: profile.heroImageSize ?? 280,
            unit: 'px',
            min: 120,
            max: 720,
            step: 4,
          },
          {
            key: 'heroImageFade' as const,
            label: 'Fade',
            value: profile.heroImageFade ?? 62,
            unit: '%',
            min: 35,
            max: 100,
            step: 1,
          },
          {
            key: 'heroImageOffsetX' as const,
            label: 'Photo X',
            value: profile.heroImageOffsetX ?? 0,
            unit: 'px',
            min: -500,
            max: 500,
            step: 4,
          },
          {
            key: 'heroImageOffsetY' as const,
            label: 'Photo Y',
            value: profile.heroImageOffsetY ?? 0,
            unit: 'px',
            min: -300,
            max: 300,
            step: 4,
          },
          {
            key: 'heroContentOffsetX' as const,
            label: 'Text X',
            value: profile.heroContentOffsetX ?? 0,
            unit: 'px',
            min: -500,
            max: 500,
            step: 4,
          },
          {
            key: 'heroContentOffsetY' as const,
            label: 'Text Y',
            value: profile.heroContentOffsetY ?? 0,
            unit: 'px',
            min: -300,
            max: 300,
            step: 4,
          },
          {
            key: 'heroContentScale' as const,
            label: 'Text Size',
            value: profile.heroContentScale ?? 100,
            unit: '%',
            min: 60,
            max: 130,
            step: 2,
          },
        ];

        const currentControl = controls.find((c) => c.key === activeControl) || null;

        if (isEditorCollapsed) {
          return (
            <button
              type="button"
              onClick={() => setIsEditorCollapsed(false)}
              className="fixed bottom-3 right-4 z-50 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface/50 backdrop-blur-sm border border-border-strong/60 shadow-md text-[11px] font-mono font-semibold text-primary hover:bg-surface/80 uppercase tracking-wider transition-all"
              title="Back to Visual Home Layout Editor"
            >
              <ChevronUp className="w-3.5 h-3.5" />
              <span>Editor</span>
            </button>
          );
        }

        return (
          <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 w-[96vw] max-w-4xl bg-surface/10 backdrop-blur-[1.5px] border border-border-strong/50 rounded-2xl p-3.5 sm:p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border/40">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-mono font-bold text-primary uppercase tracking-wider">
                  Visual Home Layout Editor
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetLayout}
                  className="px-3 py-1.5 rounded-lg bg-surface/40 hover:bg-surface/70 border border-border/60 text-[11px] font-mono text-primary hover:text-primary uppercase transition-colors"
                >
                  Reset
                </button>
                {onCloseLayoutEditor && (
                  <button
                    type="button"
                    onClick={onCloseLayoutEditor}
                    className="px-3 py-1.5 rounded-lg bg-surface/40 hover:bg-surface/70 border border-border/60 text-[11px] font-mono text-primary hover:text-primary uppercase transition-colors"
                  >
                    Back to CMS
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={savingLayout}
                  className="px-4 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-[11px] font-mono font-bold uppercase tracking-wider transition-colors disabled:opacity-60"
                >
                  {savingLayout ? 'Saving...' : 'Save & Done'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditorCollapsed(true)}
                  title="Hide editor to preview"
                  aria-label="Hide editor to preview"
                  className="p-1.5 rounded-lg bg-surface/40 hover:bg-surface/70 border border-border/60 text-primary transition-colors"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Expanded Large Slider for Selected Label */}
            {currentControl && (
              <div className="p-3 rounded-xl bg-surface/10 backdrop-blur-[1.5px] border border-border/50 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-primary uppercase tracking-wider">
                    {currentControl.label}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          currentControl.key,
                          Math.max(currentControl.min, currentControl.value - currentControl.step)
                        )
                      }
                      className="px-2 py-0.5 rounded bg-surface border border-border text-primary hover:bg-border text-xs font-bold"
                    >
                      −
                    </button>
                    <span className="text-sm font-bold text-primary min-w-[60px] text-center">
                      {currentControl.value}
                      {currentControl.unit}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateField(
                          currentControl.key,
                          Math.min(currentControl.max, currentControl.value + currentControl.step)
                        )
                      }
                      className="px-2 py-0.5 rounded bg-surface border border-border text-primary hover:bg-border text-xs font-bold"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveControl(null)}
                      className="ml-1 px-2 py-0.5 rounded text-[11px] text-primary-dim hover:text-primary uppercase"
                    >
                      Hide
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  min={currentControl.min}
                  max={currentControl.max}
                  step={currentControl.step}
                  value={currentControl.value}
                  onChange={(e) => updateField(currentControl.key, Number(e.target.value))}
                  className="w-full h-2.5 accent-accent cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-primary-dim">
                  <span>
                    {currentControl.min}
                    {currentControl.unit}
                  </span>
                  <span>
                    {currentControl.max}
                    {currentControl.unit}
                  </span>
                </div>
              </div>
            )}

            {/* Label-only Pill Selector */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {controls.map((ctrl) => {
                const isSelected = activeControl === ctrl.key;
                return (
                  <button
                    key={ctrl.key}
                    type="button"
                    onClick={() => setActiveControl(isSelected ? null : ctrl.key)}
                    className={`px-3 py-1.5 rounded-lg border text-[11px] font-mono transition-all flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-accent text-white border-accent shadow-sm'
                        : 'bg-surface/55 hover:bg-surface/80 text-primary border-border/70'
                    }`}
                  >
                    <span className="uppercase">{ctrl.label}</span>
                    <span className={isSelected ? 'text-white/80 font-bold' : 'text-primary-dim font-semibold'}>
                      {ctrl.value}
                      {ctrl.unit}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}
    </section>
  );
};
