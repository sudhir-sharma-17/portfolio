import React, { useState } from 'react';
import { Bot, Shield, Cpu, Database, CheckCircle2, Volume2, Sparkles, Activity, Check } from 'lucide-react';
import { Project } from '../../types/portfolio';

interface ProjectVisualMockupProps {
  project: Project;
  interactive?: boolean;
}

export const ProjectVisualMockup: React.FC<ProjectVisualMockupProps> = ({ project }) => {
  const [selectedLang, setSelectedLang] = useState<'EN' | 'HI' | 'ES'>('HI');

  if (project.type === 'ai-chatbot') {
    const dialogs = {
      EN: {
        query: "How do I apply for the clean water municipal subsidy?",
        response: "Eligibility verified: Sector 4 citizens qualify under Scheme 2024-B. Submit Form 7A with proof of address.",
        langTag: "English (Detected 99.4%)"
      },
      HI: {
        query: "नगर निगम स्वच्छ जल सब्सिडी के लिए आवेदन कैसे करें?",
        response: "पात्रता सत्यापित: सेक्टर 4 के नागरिक योजना 2024-बी के तहत पात्र हैं। पते के प्रमाण के साथ प्रपत्र 7A जमा करें।",
        langTag: "Hindi (Devenagari · Detected 99.8%)"
      },
      ES: {
        query: "¿Cómo solicito el subsidio municipal de agua potable?",
        response: "Elegibilidad verificada: Los residentes del Sector 4 califican bajo el Plan 2024-B. Presente el Formulario 7A.",
        langTag: "Spanish (Detected 99.1%)"
      }
    };

    return (
      <div className="w-full bg-[#0D0D0D] rounded-lg border border-border overflow-hidden font-mono text-xs shadow-inner">
        {/* Terminal Header */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-surface border-b border-border text-primary-dim">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500/80" />
            <span className="w-2 h-2 rounded-full bg-yellow-500/80" />
            <span className="w-2 h-2 rounded-full bg-emerald-500/80 animate-subtle-pulse" />
            <span className="ml-1 text-[10.5px] text-primary-muted font-sans font-medium flex items-center gap-1.5">
              <Bot className="w-3 h-3 text-accent-light" />
              Multilingual NLP Gateway
            </span>
          </div>
          <div className="flex items-center gap-1">
            {(['EN', 'HI', 'ES'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedLang(lang);
                }}
                className={`px-1.5 py-0.5 rounded text-[9.5px] font-semibold transition-colors ${
                  selectedLang === lang
                    ? 'bg-accent text-white shadow-sm'
                    : 'bg-surface-elevated text-primary-dim hover:text-white'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Body */}
        <div className="p-3 sm:p-3.5 space-y-2.5">
          <div className="flex items-start gap-2">
            <div className="w-5 h-5 rounded-full bg-surface-elevated border border-border flex items-center justify-center text-[9px] text-primary-dim flex-shrink-0 font-sans font-bold">
              U
            </div>
            <div className="flex-1 bg-surface/80 border border-border-subtle rounded-md p-2 text-primary">
              <div className="text-[9.5px] text-accent-light mb-0.5 flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5" />
                <span>{dialogs[selectedLang].langTag}</span>
              </div>
              <p className="font-sans text-xs text-primary leading-snug">{dialogs[selectedLang].query}</p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <div className="w-5 h-5 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center text-[9px] text-accent-light flex-shrink-0">
              <Bot className="w-3 h-3" />
            </div>
            <div className="flex-1 bg-surface-elevated/90 border border-border rounded-md p-2 text-primary">
              <p className="font-sans text-xs text-primary-muted leading-relaxed">
                {dialogs[selectedLang].response}
              </p>
              <div className="mt-1.5 pt-1.5 border-t border-border-subtle flex flex-wrap items-center justify-between text-[9px] text-primary-dim">
                <span className="flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="w-2.5 h-2.5 animate-subtle-pulse" /> Grounded in Civic DB
                </span>
                <span className="text-primary-dim font-mono">142ms</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (project.type === 'police-intelligence') {
    return (
      <div className="w-full bg-[#0D0D0D] rounded-lg border border-border overflow-hidden font-mono text-xs shadow-inner">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-surface border-b border-border text-primary-dim">
          <div className="flex items-center gap-1.5">
            <Shield className="w-3 h-3 text-blue-400" />
            <span className="text-[10.5px] text-primary-muted font-sans font-medium">
              Intelligence Knowledge Graph Engine
            </span>
          </div>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-950/60 text-blue-400 border border-blue-800/40 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-subtle-pulse" />
            SECURE
          </span>
        </div>

        {/* Content */}
        <div className="p-3 sm:p-3.5 space-y-2.5">
          {/* Query input simulation */}
          <div className="bg-surface/90 border border-border p-2 rounded-md flex items-start gap-1.5 text-xs">
            <span className="text-blue-400 select-none font-bold">&gt;</span>
            <div className="font-sans text-[11px] text-primary">
              <span className="text-primary-muted">NL Query:</span> "Correlate suspect vehicles in Sector 4 &amp; 9 (22:00-04:00)"
              <span className="inline-block w-1.5 h-3 bg-blue-400 ml-1 animate-subtle-pulse align-middle" />
            </div>
          </div>

          {/* Graph & Correlation stats */}
          <div className="grid grid-cols-3 gap-1.5">
            <div className="bg-surface border border-border-subtle p-2 rounded text-center">
              <div className="text-[9.5px] text-primary-dim uppercase">Linked</div>
              <div className="text-xs sm:text-sm font-bold text-white font-sans">14 Records</div>
            </div>
            <div className="bg-surface border border-border-subtle p-2 rounded text-center">
              <div className="text-[9.5px] text-primary-dim uppercase">Match</div>
              <div className="text-xs sm:text-sm font-bold text-blue-400 font-sans">98.2% MO</div>
            </div>
            <div className="bg-surface border border-border-subtle p-2 rounded text-center">
              <div className="text-[9.5px] text-primary-dim uppercase">Join</div>
              <div className="text-xs sm:text-sm font-bold text-emerald-400 font-sans">8ms</div>
            </div>
          </div>

          {/* Entity Visual preview */}
          <div className="bg-surface-subtle border border-border-subtle p-2 rounded flex items-center justify-between text-[10px] text-primary-muted">
            <div className="flex items-center gap-1.5">
              <Database className="w-3 h-3 text-blue-400" />
              <span>Auto-generated SQL mapped</span>
            </div>
            <span className="text-emerald-400 text-[9px] font-semibold flex items-center gap-1">
              <Check className="w-2.5 h-2.5" /> EXECUTED
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (project.type === 'music-led') {
    const defaultHeights = [45, 75, 95, 60, 85, 40, 90, 65, 50, 80, 100, 55];

    return (
      <div className="w-full bg-[#0D0D0D] rounded-lg border border-border overflow-hidden font-mono text-xs shadow-inner">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-surface border-b border-border text-primary-dim">
          <div className="flex items-center gap-1.5">
            <Cpu className="w-3 h-3 text-violet-400" />
            <span className="text-[10.5px] text-primary-muted font-sans font-medium">
              DSP Hardware FFT · 60 FPS
            </span>
          </div>
          <div className="flex items-center gap-1 text-violet-400 text-[9px]">
            <Volume2 className="w-2.5 h-2.5 animate-pulse" />
            <span className="font-semibold">800kHz BUS</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-3 sm:p-3.5 space-y-2.5">
          {/* Frequency Spectrum */}
          <div>
            <div className="flex items-center justify-between text-[9px] text-primary-dim mb-1 font-sans">
              <span>ACOUSTIC SPECTRUM (32Hz — 16kHz)</span>
              <span>128-POINT FFT</span>
            </div>
            <div className="flex items-end justify-between gap-1 h-10 bg-surface/80 p-1.5 rounded border border-border-subtle">
              {defaultHeights.map((height, i) => (
                <div
                  key={i}
                  className="flex-1 bg-gradient-to-t from-violet-600 via-indigo-500 to-cyan-400 rounded-t-sm origin-bottom"
                  style={{
                    height: `${height}%`,
                    animation: `spectrum-wave ${2.2 + (i % 4) * 0.4}s ease-in-out infinite alternate`,
                    animationDelay: `${(i * 0.15)}s`,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Simulated WS2812B Strip */}
          <div>
            <div className="flex items-center justify-between text-[9px] text-primary-dim mb-1 font-sans">
              <span>WS2812B LED ARRAY (300 NODES)</span>
              <span>ZONE 1: SYNC</span>
            </div>
            <div className="flex items-center gap-1 p-1.5 bg-surface rounded border border-border-subtle overflow-x-auto">
              {Array.from({ length: 16 }).map((_, i) => (
                <div
                  key={i}
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0 animate-subtle-pulse"
                  style={{
                    backgroundColor: `hsl(${(i * 22) % 360}, 90%, 60%)`,
                    boxShadow: `0 0 6px hsl(${(i * 22) % 360}, 90%, 55%)`,
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Fallback / Auto-Zoho Batch Pipeline Visual
  return (
    <div className="w-full bg-[#0D0D0D] rounded-lg border border-border overflow-hidden font-mono text-xs shadow-inner">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-surface border-b border-border text-primary-dim">
        <div className="flex items-center gap-1.5">
          <Database className="w-3 h-3 text-emerald-400" />
          <span className="text-[10.5px] text-primary-muted font-sans font-medium">
            Batch Pipeline &amp; Data Sync Engine
          </span>
        </div>
        <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/40 flex items-center gap-1">
          <Activity className="w-2.5 h-2.5 animate-subtle-pulse" />
          VERIFIED
        </span>
      </div>

      {/* Content */}
      <div className="p-3 sm:p-3.5 space-y-2.5">
        <div className="grid grid-cols-3 gap-1.5">
          <div className="bg-surface border border-border-subtle p-2 rounded text-center">
            <div className="text-[9.5px] text-primary-dim uppercase">Parsed Batch</div>
            <div className="text-xs sm:text-sm font-bold text-white font-sans">200 Records</div>
          </div>
          <div className="bg-surface border border-border-subtle p-2 rounded text-center">
            <div className="text-[9.5px] text-primary-dim uppercase">Validation</div>
            <div className="text-xs sm:text-sm font-bold text-emerald-400 font-sans">100% Match</div>
          </div>
          <div className="bg-surface border border-border-subtle p-2 rounded text-center">
            <div className="text-[9.5px] text-primary-dim uppercase">REST Sync</div>
            <div className="text-xs sm:text-sm font-bold text-accent-light font-sans">Rate Checked</div>
          </div>
        </div>

        {/* Pipeline Steps */}
        <div className="bg-surface-subtle border border-border-subtle p-2 rounded flex items-center justify-between text-[10px] text-primary-muted">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>Audit Log Created · Human Approval Active</span>
          </div>
          <span className="text-emerald-400 text-[9px] font-semibold">STAGE COMPLETE</span>
        </div>
      </div>
    </div>
  );
};
