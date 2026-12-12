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
import { HeroPortalPortrait } from './HeroPortalPortrait';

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

const toHexColor = (color: string): string => {
  const trimmed = color.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (match) {
    const r = Math.min(255, Math.max(0, Number(match[1]))).toString(16).padStart(2, '0');
    const g = Math.min(255, Math.max(0, Number(match[2]))).toString(16).padStart(2, '0');
    const b = Math.min(255, Math.max(0, Number(match[3]))).toString(16).padStart(2, '0');
    return `#${r}${g}${b}`;
  }
  return '#6366F1';
};

const getAlphaFromColor = (color: string): number => {
  const match = color.trim().match(/rgba\(\s*\d+\s*,\s*\d+\s*,\s*\d+\s*,\s*([0-9.]+)\s*\)/i);
  if (match) {
    const a = Number(match[1]);
    return Number.isFinite(a) ? Math.min(1, Math.max(0, a)) : 1;
  }
  return 1;
};

const hexAndAlphaToRgba = (hex: string, alpha: number): string => {
  const clean = toHexColor(hex);
  const r = parseInt(clean.slice(1, 3), 16);
  const g = parseInt(clean.slice(3, 5), 16);
  const b = parseInt(clean.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${Number(alpha.toFixed(2))})`;
};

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
  const [viewportWidth, setViewportWidth] = React.useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );

  React.useEffect(() => {
    const update = () => setViewportWidth(window.innerWidth);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const isDesktop = viewportWidth >= 768;
  // Scale desktop pixel offsets/sizes proportionally on narrow desktop / phone Desktop Mode (~980px)
  const desktopScale = isDesktop ? Math.min(1, Math.max(0.62, viewportWidth / 1360)) : 1;
  const [savingLayout, setSavingLayout] = React.useState(false);
  const [isEditorCollapsed, setIsEditorCollapsed] = React.useState(false);
  const [activeControl, setActiveControl] = React.useState<
    null | 'heroImageSize' | 'heroImageFade' | 'heroImageOffsetX' | 'heroImageOffsetY' | 'heroContentOffsetX' | 'heroContentOffsetY' | 'heroContentScale' | 'heroLinesColor'
  >(null);
  const activeAnimKey = `hero-cycle-${heroKey}`;
  const lc = profile?.heroLinesColor?.trim() || '';
  const lineColors = {
    leftPrimary: profile?.heroLineColors?.leftPrimary || lc || '#6366F1',
    leftSecondary: profile?.heroLineColors?.leftSecondary || lc || '#10B981',
    rightPrimary: profile?.heroLineColors?.rightPrimary || lc || '#0EA5E9',
    rightSecondary: profile?.heroLineColors?.rightSecondary || lc || '#8B5CF6',
    topBridge:
      profile?.heroLineColors?.topBridge ||
      profile?.heroLineColors?.bridges ||
      lc ||
      '#10B981',
    bottomBridge:
      profile?.heroLineColors?.bottomBridge ||
      profile?.heroLineColors?.bridges ||
      lc ||
      '#10B981',
  };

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
      heroLinesColor: '',
      heroLineColors: undefined,
      showWebAnimation: true,
      showWebAnimationMobile: true,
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
      className="relative min-h-[100dvh] md:min-h-[min(100dvh,900px)] md:max-h-[940px] w-full flex flex-col items-center justify-center md:justify-between pt-16 pb-5 md:pt-16 md:pb-3 px-4 sm:px-6 lg:px-8 overflow-x-clip bg-transparent"
    >
      <React.Fragment key={activeAnimKey}>
      {/* ========================================================================= */}
      {/* 1. FULL-WIDTH TECHNICAL BACKGROUND & AMBIENT ATMOSPHERE                   */}
      {/* ========================================================================= */}

      {/* Central Ambient Radial Glow (Clean backdrop contrast for hero text) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] sm:w-[900px] h-[500px] rounded-full blur-[140px] pointer-events-none animate-ambient-1"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0.01) 45%, transparent 75%)',
        }}
        aria-hidden="true"
      />

      {/* Left Flank Ambient Subtle Depth */}
      <div
        className="absolute top-1/3 -left-[10%] w-[550px] h-[550px] rounded-full blur-[150px] pointer-events-none animate-ambient-2"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 255, 255, 0.025) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      {/* Right Flank Ambient Subtle Depth */}
      <div
        className="absolute top-1/3 -right-[10%] w-[550px] h-[550px] rounded-full blur-[150px] pointer-events-none animate-ambient-3"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 255, 255, 0.025) 0%, transparent 70%)',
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
        className="hidden md:block absolute inset-0 w-full h-full pointer-events-none select-none z-0"
        aria-hidden="true"
      >
        <svg
          className="w-full h-full"
          viewBox="0 100 1440 710"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* ===================================================================== */}
          {/* DEFINITIONS & GLOW FILTERS                                            */}
          {/* ===================================================================== */}
          <defs>
            <linearGradient id="grad-indigo-blue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={lineColors.leftPrimary} stopOpacity="0.9" />
              <stop offset="100%" stopColor={lineColors.leftPrimary} stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="grad-cyan-teal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={lineColors.rightPrimary} stopOpacity="0.9" />
              <stop offset="100%" stopColor={lineColors.rightPrimary} stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="grad-purple-cyan" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={lineColors.rightSecondary} stopOpacity="0.85" />
              <stop offset="100%" stopColor={lineColors.rightPrimary} stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="grad-top-fade-center" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={lineColors.topBridge} stopOpacity="0.75" />
              <stop offset="10%" stopColor={lineColors.topBridge} stopOpacity="0.5" />
              <stop offset="25%" stopColor={lineColors.topBridge} stopOpacity="0.25" />
              <stop offset="40%" stopColor={lineColors.topBridge} stopOpacity="0.08" />
              <stop offset="50%" stopColor={lineColors.topBridge} stopOpacity="0.05" />
              <stop offset="60%" stopColor={lineColors.topBridge} stopOpacity="0.08" />
              <stop offset="75%" stopColor={lineColors.topBridge} stopOpacity="0.25" />
              <stop offset="90%" stopColor={lineColors.topBridge} stopOpacity="0.5" />
              <stop offset="100%" stopColor={lineColors.topBridge} stopOpacity="0.75" />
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
              d="M 180,200 L 180,380 L 120,440 L 120,540 L 180,600 L 180,680"
              stroke="url(#grad-indigo-blue)"
              strokeWidth="1.3"
              strokeDasharray="8 6"
              className="animate-dash-flow"
              fill="none"
            />

            {/* Left Secondary Bus (Parallel High-Throughput Track) */}
            <path
              d="M 230,200 L 230,360 L 170,420 L 170,560 L 230,620 L 230,680"
              stroke={lineColors.leftSecondary}
              strokeOpacity="0.6"
              strokeWidth="1.2"
              strokeDasharray="5 5"
              className="animate-dash-flow-slow"
              fill="none"
            />

            {/* Inward Branch toward central core badge */}
            <path
              d="M 170,420 L 280,420 L 330,370 L 480,370"
              stroke={lineColors.leftSecondary}
              strokeOpacity="0.55"
              strokeWidth="1.2"
              strokeDasharray="6 6"
              className="animate-dash-flow"
              fill="none"
            />

            {/* Left Circuit Hardware Via Pins & Logic Nodes */}
            <circle cx="180" cy="200" r="3.5" fill={lineColors.leftPrimary} />
            <circle cx="180" cy="200" r="6.5" fill="none" stroke={lineColors.leftPrimary} strokeWidth="1" opacity="0.65" />
            
            <circle cx="120" cy="440" r="3" fill={lineColors.leftPrimary} />
            <circle cx="120" cy="540" r="3" fill={lineColors.leftSecondary} />
            
            <circle cx="180" cy="680" r="3.5" fill={lineColors.leftSecondary} />
            <circle cx="180" cy="680" r="6.5" fill="none" stroke={lineColors.leftSecondary} strokeWidth="1" opacity="0.65" />

            <circle cx="480" cy="370" r="2.5" fill={lineColors.leftSecondary} />

            {/* Left Telemetry Labels */}
            <text x="65" y="444" fill={lineColors.leftPrimary} opacity="0.85" fontSize="9" fontFamily="monospace">
              [BUS.01_ML]
            </text>
            <text x="65" y="544" fill={lineColors.leftSecondary} opacity="0.85" fontSize="9" fontFamily="monospace">
              [BUS.04_MCU]
            </text>
          </g>

          {/* ===================================================================== */}
          {/* 3. RIGHT FLANK: DATA -> NLP -> DSP TRIPLE-NODE HIGHWAY                */}
          {/* ===================================================================== */}
          <g>
            {/* Right Primary Highway (Stepped Chamfer Route) */}
            <path
              d="M 1260,200 L 1260,340 L 1320,400 L 1320,520 L 1260,580 L 1260,680"
              stroke="url(#grad-cyan-teal)"
              strokeWidth="1.3"
              strokeDasharray="8 6"
              className="animate-dash-flow-slow"
              fill="none"
            />

            {/* Right Inner Bus Interconnecting NLP & Core */}
            <path
              d="M 1200,200 L 1200,360 L 1260,420 L 1260,550 L 1200,610 L 1200,680"
              stroke={lineColors.rightSecondary}
              strokeOpacity="0.6"
              strokeWidth="1.3"
              strokeDasharray="6 6"
              className="animate-dash-flow"
              fill="none"
            />

            {/* Inward Branch connecting right bus toward central buttons */}
            <path
              d="M 1260,420 L 1150,420 L 1100,470 L 960,470"
              stroke={lineColors.rightSecondary}
              strokeOpacity="0.55"
              strokeWidth="1.2"
              strokeDasharray="6 6"
              className="animate-dash-flow"
              fill="none"
            />

            {/* Right Via Pins & Data Points */}
            <circle cx="1260" cy="200" r="3.5" fill={lineColors.rightPrimary} />
            <circle cx="1260" cy="200" r="6.5" fill="none" stroke={lineColors.rightPrimary} strokeWidth="1" opacity="0.65" />

            <circle cx="1320" cy="400" r="3" fill={lineColors.rightPrimary} />
            <circle cx="1260" cy="420" r="3.5" fill={lineColors.rightSecondary} />
            <circle cx="1320" cy="520" r="3" fill={lineColors.rightPrimary} />

            <circle cx="1260" cy="680" r="3.5" fill={lineColors.rightPrimary} />
            <circle cx="1260" cy="680" r="6.5" fill="none" stroke={lineColors.rightPrimary} strokeWidth="1" opacity="0.65" />

            <circle cx="960" cy="470" r="2.5" fill={lineColors.rightSecondary} />

            {/* Right Telemetry Labels */}
            <text x="1335" y="404" fill={lineColors.rightPrimary} opacity="0.85" fontSize="9" fontFamily="monospace">
              [BUS.02_DATA]
            </text>
            <text x="1335" y="524" fill={lineColors.rightSecondary} opacity="0.85" fontSize="9" fontFamily="monospace">
              [BUS.05_DSP]
            </text>
          </g>

          {/* ===================================================================== */}
          {/* 4. CROSS-SYSTEM ARCHITECTURAL BRIDGES (SUBTLE LOWER & UPPER RUNNERS)   */}
          {/* ===================================================================== */}
          <g>
            {/* Top Clean Bridge (Visible on left & right flanks, fading in the center) */}
            <path
              d="M 230,200 L 350,155 L 1090,155 L 1200,200"
              stroke="url(#grad-top-fade-center)"
              strokeWidth="1.3"
              strokeDasharray="6 6"
              className="animate-dash-flow"
              fill="none"
            />

            {/* Bottom Clean Bridge (runner behind scroll indicator) */}
            <path
              d="M 230,680 L 350,760 L 1090,760 L 1200,680"
              stroke={lineColors.bottomBridge}
              strokeOpacity="0.55"
              strokeWidth="1.3"
              strokeDasharray="6 6"
              className="animate-dash-flow-slow"
              fill="none"
            />
          </g>

          {/* ===================================================================== */}
          {/* 5. FLOWING DATA PACKETS & ENERGY PULSES                               */}
          {/* ===================================================================== */}
          <circle cx="180" cy="200" r="3" fill={lineColors.leftPrimary}>
            <animate attributeName="opacity" values="0.3;1;0.3" dur="2s" repeatCount="indefinite" />
          </circle>
          <circle cx="120" cy="440" r="2.5" fill={lineColors.leftSecondary}>
            <animate attributeName="opacity" values="1;0.4;1" dur="1.7s" repeatCount="indefinite" />
          </circle>
          <circle cx="1260" cy="200" r="3" fill={lineColors.rightPrimary}>
            <animate attributeName="opacity" values="0.3;1;0.3" dur="2.1s" repeatCount="indefinite" />
          </circle>
          <circle cx="1320" cy="520" r="2.5" fill={lineColors.rightSecondary}>
            <animate attributeName="opacity" values="1;0.4;1" dur="1.9s" repeatCount="indefinite" />
          </circle>
          <circle cx="180" cy="680" r="3" fill={lineColors.bottomBridge}>
            <animate attributeName="opacity" values="0.4;1;0.4" dur="2.3s" repeatCount="indefinite" />
          </circle>
          <circle cx="1260" cy="680" r="3" fill={lineColors.rightPrimary}>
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
              className={`absolute ${domain.positionClass} md:max-w-[160px] lg:max-w-[195px] xl:max-w-[220px] pointer-events-auto group`}
            >
              <div
                className="relative rounded-xl p-[1px] overflow-hidden transition-all duration-300 shadow-lg shadow-black/50 hover:shadow-xl hover:-translate-y-0.5"
                style={{
                  backgroundColor: `${domain.accentColor}28`,
                  boxShadow: `0 0 8px ${domain.accentColor}12`,
                }}
              >
                {/* Sleek rotating border light - 1px thin, sharp, and glowing */}
                <div
                  className="absolute top-1/2 left-1/2 w-[350%] h-[350%] pointer-events-none animate-border-beam opacity-95"
                  style={{
                    background: `conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 55deg, ${domain.accentColor} 80deg, #FFFFFF 90deg, ${domain.accentColor} 100deg, transparent 125deg, transparent 360deg)`,
                    filter: 'brightness(1.35) saturate(1.4)',
                    animationDelay: `${index * -2.4}s`,
                  }}
                />

                {/* Inner Card content container */}
                <div className="relative z-10 w-full h-full rounded-[11px] p-2.5 sm:p-3 bg-[#111114]/95 backdrop-blur-md">
                  {/* Header: Micro-tag + Icon */}
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[9px] font-mono text-zinc-400 uppercase tracking-wider">
                      {domain.tag}
                    </span>
                    <div className="p-1 rounded-md bg-[#1A1A1F] border border-zinc-800 text-zinc-100 group-hover:scale-105 transition-transform">
                      <IconComponent className="w-3 h-3" style={{ color: domain.accentColor }} />
                    </div>
                  </div>

                  {/* Domain Title */}
                  <h3 className="text-[11.5px] sm:text-xs font-bold text-white tracking-wide uppercase leading-snug group-hover:text-white transition-colors">
                    {domain.title}
                  </h3>

                  {/* Subtitle / Capabilities */}
                  <p className="text-[9.5px] font-mono text-zinc-400 tracking-wider uppercase mt-0.5 leading-relaxed">
                    {domain.subtitle}
                  </p>

                  {/* Active pulsating beacon dot */}
                  <div className="mt-1.5 pt-1.5 border-t border-zinc-800/80 flex items-center gap-1.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full animate-subtle-pulse"
                      style={{
                        backgroundColor: domain.accentColor,
                        boxShadow: `0 0 6px ${domain.accentColor}`,
                      }}
                    />
                    <span className="text-[8.5px] font-mono text-zinc-400 uppercase">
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
        className={`relative max-w-4xl mx-auto w-full text-center flex flex-col items-center z-20 my-0 md:my-auto ${
          profile?.heroImageUrl ? 'pt-0 pb-1' : 'pt-4 md:pt-12 pb-2'
        }`}
      >
        <div className="flex flex-col items-center w-full">
          {/* Portrait rising from circle frame (centered on mobile; desktop uses visual editor offsets) */}
          {(profile?.heroImageUrl || profile?.profileImageUrl) && (
            <motion.div
              variants={createStaggerVariant(0.32)}
              initial="hidden"
              animate="visible"
              className="relative w-full py-0 md:h-[285px] mb-1 md:mb-3 flex items-center justify-center overflow-visible pointer-events-none select-none"
            >
              <div className="relative md:absolute md:inset-0 flex items-center justify-center overflow-visible pointer-events-none">
                <HeroPortalPortrait
                  imageUrl={profile?.heroImageUrl || profile?.profileImageUrl || ''}
                  name={name}
                  size={
                    isDesktop
                      ? Math.round((profile?.heroImageSize ?? 280) * Math.min(1, Math.max(0.72, desktopScale)))
                      : Math.min(profile?.heroImageSize ?? 220, 220)
                  }
                  offsetX={isDesktop ? Math.round((profile?.heroImageOffsetX ?? 0) * desktopScale * 0.92) : 0}
                  offsetY={isDesktop ? Math.round((profile?.heroImageOffsetY ?? 0) * desktopScale) : 0}
                />
              </div>
            </motion.div>
          )}

          {/* Center Text & CTA Block (independently adjustable via CMS on desktop; centered on mobile) */}
          <div
            className="flex flex-col items-center w-full origin-top"
            style={{
              transform:
                isDesktop &&
                (profile?.heroContentOffsetX ||
                  profile?.heroContentOffsetY ||
                  (profile?.heroContentScale && profile.heroContentScale !== 100))
                  ? `translate(${Math.round((profile.heroContentOffsetX ?? 0) * desktopScale)}px, ${Math.round((profile.heroContentOffsetY ?? 0) * desktopScale)}px) scale(${((profile.heroContentScale ?? 100) / 100) * Math.min(1, Math.max(0.84, desktopScale))})`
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
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-900/90 border border-zinc-700/80 text-[10.5px] sm:text-[11px] font-mono font-medium tracking-[0.2em] text-zinc-100 uppercase backdrop-blur-md shadow-sm hover:border-zinc-500 transition-all">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-subtle-pulse" />
              <span>AI • SOFTWARE • EMBEDDED</span>
            </div>
          </motion.div>

          {/* Step 2: 1.08s - Dominant Name (White-to-Black-Grey Fade) */}
          <motion.h1
            variants={createStaggerVariant(0.46)}
            initial="hidden"
            animate="visible"
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tightest uppercase mb-2.5 leading-none select-none bg-clip-text text-transparent"
            style={{
              backgroundImage:
                'linear-gradient(90deg, #FFFFFF 0%, #E4E4E7 42%, #A1A1AA 76%, #71717A 100%)',
            }}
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
            <h2 className="text-xs sm:text-sm md:text-base font-bold tracking-[0.22em] uppercase font-mono inline-flex items-center">
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    'linear-gradient(90deg, #FFFFFF 0%, #D4D4D8 45%, #71717A 82%, #3F3F46 100%)',
                }}
              >
                {typedText || '\u00A0'}
              </span>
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
            className="max-w-xl text-xs sm:text-sm md:text-base leading-relaxed mb-5 sm:mb-6 font-normal px-4 bg-gradient-to-r from-zinc-100 from-75% to-zinc-400 bg-clip-text text-transparent"
          >
            {supportingText}
          </motion.p>

          {/* Step 5: 1.44s - CTA Action Buttons */}
          <motion.div
            variants={createStaggerVariant(0.70)}
            initial="hidden"
            animate="visible"
            className="flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3.5 w-full max-w-[290px] sm:max-w-none sm:w-auto mb-3.5 sm:mb-5"
          >
            <button
              onClick={() => onNavigate('home', 'work')}
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-lg bg-gradient-to-b from-white to-zinc-300 text-zinc-950 font-semibold text-xs font-mono tracking-wider uppercase hover:from-white hover:to-zinc-200 active:scale-[0.98] transition-all duration-150 shadow-lg shadow-white/10 focus-visible:ring-2 focus-visible:ring-accent"
              aria-label="View selected work and case studies"
            >
              <span>VIEW MY WORK</span>
              <ArrowDown className="w-3.5 h-3.5 stroke-[2.5] transform group-hover:translate-y-0.5 transition-transform duration-200" />
            </button>

            <button
              onClick={() => onNavigate('home', 'contact')}
              className="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-lg bg-zinc-900/90 hover:bg-zinc-800 text-zinc-100 font-semibold text-xs font-mono tracking-wider uppercase border border-zinc-700 hover:border-zinc-500 active:scale-[0.98] transition-all duration-150 shadow-sm focus-visible:ring-2 focus-visible:ring-zinc-400"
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
            className="pt-3 border-t border-zinc-800/80 flex items-center justify-center gap-2 text-xs font-mono"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-subtle-pulse shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
            <span className="bg-gradient-to-r from-zinc-100 from-75% to-zinc-400 bg-clip-text text-transparent">
              {profile?.status || 'Available for high-impact roles & collaborations'}
            </span>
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
        className="relative z-20 mt-4 md:mt-0 flex flex-col items-center gap-1 text-zinc-300 hover:text-white transition-colors cursor-pointer group pb-2 focus:outline-none"
        aria-label="Scroll to explore work"
      >
        <span className="text-[10px] font-mono font-medium tracking-[0.2em] uppercase">
          SCROLL TO EXPLORE
        </span>
        <motion.div
          animate={shouldReduceMotion ? {} : { y: [0, 5, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="flex flex-col items-center text-zinc-300"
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
          <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 w-[96vw] max-w-4xl bg-[#111114]/75 backdrop-blur-md border border-zinc-700/60 rounded-2xl p-3.5 sm:p-4 space-y-3 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-zinc-800/80">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-mono font-bold text-zinc-100 uppercase tracking-wider">
                  Visual Home Layout Editor
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetLayout}
                  className="px-3 py-1.5 rounded-lg bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700/70 text-[11px] font-mono text-zinc-200 uppercase transition-colors"
                >
                  Reset
                </button>
                {onCloseLayoutEditor && (
                  <button
                    type="button"
                    onClick={onCloseLayoutEditor}
                    className="px-3 py-1.5 rounded-lg bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700/70 text-[11px] font-mono text-zinc-200 uppercase transition-colors"
                  >
                    Back to CMS
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={savingLayout}
                  className="px-4 py-1.5 rounded-lg bg-white hover:bg-zinc-200 text-zinc-950 text-[11px] font-mono font-bold uppercase tracking-wider transition-colors disabled:opacity-60"
                >
                  {savingLayout ? 'Saving...' : 'Save & Done'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditorCollapsed(true)}
                  title="Hide editor to preview"
                  aria-label="Hide editor to preview"
                  className="p-1.5 rounded-lg bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700/70 text-zinc-200 transition-colors"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Expanded Color Picker for Individual Hero Line Colors */}
            {activeControl === 'heroLinesColor' && (
              <div className="p-3 rounded-xl bg-zinc-900/75 backdrop-blur-sm border border-zinc-700/60 space-y-2.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-zinc-100 uppercase tracking-wider">
                    Individual Hero Line Colors
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProfile &&
                        onUpdateProfile({
                          ...profile,
                          heroLinesColor: '',
                          heroLineColors: undefined,
                        })
                      }
                      className="text-[11px] text-zinc-400 hover:text-white uppercase underline"
                    >
                      Reset Lines
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveControl(null)}
                      className="px-2 py-0.5 rounded text-[11px] text-zinc-400 hover:text-white uppercase"
                    >
                      Hide
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
                  {(
                    [
                      { key: 'leftPrimary', label: 'Left Outer' },
                      { key: 'leftSecondary', label: 'Left Inner' },
                      { key: 'rightPrimary', label: 'Right Outer' },
                      { key: 'rightSecondary', label: 'Right Inner' },
                      { key: 'topBridge', label: 'Top Line' },
                      { key: 'bottomBridge', label: 'Bottom Line' },
                    ] as const
                  ).map((item) => {
                    const currentVal = lineColors[item.key];
                    const hexVal = toHexColor(currentVal);
                    const alphaVal = getAlphaFromColor(currentVal);

                    const setLineColor = (nextColor: string) => {
                      if (!onUpdateProfile) return;
                      onUpdateProfile({
                        ...profile,
                        heroLineColors: {
                          ...(profile.heroLineColors || {}),
                          [item.key]: nextColor,
                        },
                      });
                    };

                    return (
                      <div
                        key={item.key}
                        className="p-2.5 rounded-lg border border-zinc-700 bg-zinc-800/80 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-mono font-semibold text-zinc-100 truncate">
                            {item.label}
                          </span>
                          <input
                            type="color"
                            value={hexVal}
                            onChange={(e) =>
                              setLineColor(hexAndAlphaToRgba(e.target.value, alphaVal))
                            }
                            className="w-6 h-6 rounded cursor-pointer bg-transparent border-0 p-0 flex-shrink-0"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-[9px] font-mono text-zinc-400 mb-0.5">
                            <span>Alpha (A)</span>
                            <span className="text-zinc-200">{alphaVal.toFixed(2)}</span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={1}
                            step={0.05}
                            value={alphaVal}
                            onChange={(e) =>
                              setLineColor(hexAndAlphaToRgba(hexVal, Number(e.target.value)))
                            }
                            className="w-full h-1.5 accent-white cursor-pointer"
                          />
                        </div>

                        <input
                          type="text"
                          value={currentVal}
                          onChange={(e) => setLineColor(e.target.value)}
                          placeholder="rgba(99, 102, 241, 0.85)"
                          className="w-full px-2 py-1 rounded bg-zinc-900/90 border border-zinc-700 text-[9.5px] font-mono text-zinc-200 outline-none focus:border-white"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Expanded Large Slider for Selected Numeric Label */}
            {currentControl && (
              <div className="p-3 rounded-xl bg-zinc-900/75 backdrop-blur-sm border border-zinc-700/60 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="font-bold text-zinc-100 uppercase tracking-wider">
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
                      className="px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-100 hover:bg-zinc-700 text-xs font-bold"
                    >
                      −
                    </button>
                    <span className="text-sm font-bold text-white min-w-[60px] text-center">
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
                      className="px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-100 hover:bg-zinc-700 text-xs font-bold"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveControl(null)}
                      className="ml-1 px-2 py-0.5 rounded text-[11px] text-zinc-400 hover:text-white uppercase"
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
                  className="w-full h-2.5 accent-white cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-zinc-400">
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
                        ? 'bg-white text-zinc-950 border-white font-bold shadow-sm'
                        : 'bg-zinc-900/75 hover:bg-zinc-800 text-zinc-200 border-zinc-700/70'
                    }`}
                  >
                    <span className="uppercase">{ctrl.label}</span>
                    <span className={isSelected ? 'text-zinc-700 font-bold' : 'text-zinc-400 font-semibold'}>
                      {ctrl.value}
                      {ctrl.unit}
                    </span>
                  </button>
                );
              })}

              {/* Lines Color Pill */}
              <button
                type="button"
                onClick={() =>
                  setActiveControl(activeControl === 'heroLinesColor' ? null : 'heroLinesColor')
                }
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-mono transition-all flex items-center gap-1.5 ${
                  activeControl === 'heroLinesColor'
                    ? 'bg-white text-zinc-950 border-white font-bold shadow-sm'
                    : 'bg-zinc-900/75 hover:bg-zinc-800 text-zinc-200 border-zinc-700/70'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-white/30"
                  style={{
                    background:
                      profile.heroLinesColor ||
                      'linear-gradient(135deg, #6366F1, #0EA5E9, #10B981)',
                  }}
                />
                <span className="uppercase">Lines Color</span>
              </button>

              {/* Web Animation Toggle Pills (Website & Phone separately) */}
              <button
                type="button"
                onClick={() =>
                  onUpdateProfile &&
                  onUpdateProfile({
                    ...profile,
                    showWebAnimation: profile.showWebAnimation === false ? true : false,
                  })
                }
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-mono transition-all flex items-center gap-1.5 ${
                  profile.showWebAnimation !== false
                    ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/70 hover:bg-emerald-900/70'
                    : 'bg-zinc-900/75 text-zinc-400 border-zinc-700/70 hover:bg-zinc-800'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    profile.showWebAnimation !== false ? 'bg-emerald-400' : 'bg-zinc-500'
                  }`}
                />
                <span className="uppercase">
                  Web (Site): {profile.showWebAnimation !== false ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateProfile &&
                  onUpdateProfile({
                    ...profile,
                    showWebAnimationMobile: profile.showWebAnimationMobile === false ? true : false,
                  })
                }
                className={`px-3 py-1.5 rounded-lg border text-[11px] font-mono transition-all flex items-center gap-1.5 ${
                  profile.showWebAnimationMobile !== false
                    ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/70 hover:bg-emerald-900/70'
                    : 'bg-zinc-900/75 text-zinc-400 border-zinc-700/70 hover:bg-zinc-800'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    profile.showWebAnimationMobile !== false ? 'bg-emerald-400' : 'bg-zinc-500'
                  }`}
                />
                <span className="uppercase">
                  Web (Phone): {profile.showWebAnimationMobile !== false ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>
          </div>
        );
      })()}
    </section>
  );
};
