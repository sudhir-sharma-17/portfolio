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
        <div className="flex items-center justify-between px-4 py-2.5 bg-surface border-b border-border text-primary-dim">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 animate-subtle-pulse" />
            <span className="ml-2 text-[11px] text-primary-muted font-sans font-medium flex items-center gap-1.5">
              <Bot className="w-3.5 h-3.5 text-accent-light" />
              Multilingual NLP Gateway · Live Pipeline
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
                className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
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
        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-surface-elevated border border-border flex items-center justify-center text-[10px] text-primary-dim flex-shrink-0 font-sans font-bold">
              U
            </div>
            <div className="flex-1 bg-surface/80 border border-border-subtle rounded-lg p-3 text-primary">
              <div className="text-[10px] text-accent-light mb-1 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>{dialogs[selectedLang].langTag}</span>
              </div>
              <p className="font-sans text-xs sm:text-sm text-primary">{dialogs[selectedLang].query}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-6 h-6 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center text-[10px] text-accent-light flex-shrink-0">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="flex-1 bg-surface-elevated/90 border border-border rounded-lg p-3 text-primary">
              <p className="font-sans text-xs sm:text-sm text-primary-muted leading-relaxed">
                {dialogs[selectedLang].response}
              </p>
              <div className="mt-2.5 pt-2 border-t border-border-subtle flex flex-wrap items-center justify-between text-[10px] text-primary-dim">
                <span className="flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="w-3 h-3 animate-subtle-pulse" /> Grounded in Verified Civic DB
                </span>
                <span className="text-primary-dim font-mono">Latency: 142ms</span>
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
        <div className="flex items-center justify-between px-4 py-2.5 bg-surface border-b border-border text-primary-dim">
          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-[11px] text-primary-muted font-sans font-medium">
              Intelligence Dossier &amp; Knowledge Graph Engine
            </span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded bg-blue-950/60 text-blue-400 border border-blue-800/40 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-subtle-pulse" />
            SECURE ACCESS
          </span>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 space-y-3">
          {/* Query input simulation */}
          <div className="bg-surface/90 border border-border p-3 rounded-lg flex items-start gap-2">
            <span className="text-blue-400 select-none font-bold">&gt;</span>
            <div className="font-sans text-xs sm:text-sm text-primary">
              <span className="text-primary-muted">NL Query:</span> "Correlate suspect vehicles reported in Sector 4 &amp; 9 incidents between 22:00-04:00"
              <span className="inline-block w-1.5 h-3.5 bg-blue-400 ml-1 animate-subtle-pulse align-middle" />
            </div>
          </div>

          {/* Graph & Correlation stats */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="bg-surface border border-border-subtle p-2.5 rounded text-center">
              <div className="text-[10px] text-primary-dim uppercase">Linked Entities</div>
              <div className="text-base font-bold text-white font-sans mt-0.5">14 Records</div>
            </div>
            <div className="bg-surface border border-border-subtle p-2.5 rounded text-center">
              <div className="text-[10px] text-primary-dim uppercase">Plate Match</div>
              <div className="text-base font-bold text-blue-400 font-sans mt-0.5">98.2% MO</div>
            </div>
            <div className="bg-surface border border-border-subtle p-2.5 rounded text-center">
              <div className="text-[10px] text-primary-dim uppercase">SQL Engine</div>
              <div className="text-base font-bold text-emerald-400 font-sans mt-0.5">8ms Join</div>
            </div>
          </div>

          {/* Entity Visual preview */}
          <div className="bg-surface-subtle border border-border-subtle p-3 rounded flex items-center justify-between text-[11px] text-primary-muted">
            <div className="flex items-center gap-2">
              <Database className="w-3.5 h-3.5 text-blue-400" />
              <span>Auto-generated parameterized SQL schema mapped</span>
            </div>
            <span className="text-emerald-400 text-[10px] font-semibold flex items-center gap-1">
              <Check className="w-3 h-3" /> SAFE EXECUTED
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
        <div className="flex items-center justify-between px-4 py-2.5 bg-surface border-b border-border text-primary-dim">
          <div className="flex items-center gap-2">
            <Cpu className="w-3.5 h-3.5 text-violet-400" />
            <span className="text-[11px] text-primary-muted font-sans font-medium">
              DSP Hardware Fast Fourier Transform · 60 FPS
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-violet-400 text-[10px]">
            <Volume2 className="w-3 h-3 animate-pulse" />
            <span className="font-semibold">LIVE 800kHz BUS</span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5 space-y-4">
          {/* Frequency Spectrum with Decorative CSS Animation */}
          <div>
            <div className="flex items-center justify-between text-[10px] text-primary-dim mb-1.5 font-sans">
              <span>ACOUSTIC SPECTRUM (32Hz — 16kHz)</span>
              <span>128-POINT FFT</span>
            </div>
            <div className="flex items-end justify-between gap-1.5 h-16 bg-surface/80 p-2 rounded border border-border-subtle">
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
            <div className="flex items-center justify-between text-[10px] text-primary-dim mb-1.5 font-sans">
              <span>WS2812B ADDRESSABLE LED ARRAY (300 NODES)</span>
              <span>ZONE 1: SYNC</span>
            </div>
            <div className="flex items-center gap-1.5 p-2 bg-surface rounded border border-border-subtle overflow-x-auto">
              {Array.from({ length: 16 }).map((_, i) => (
                <div
                  key={i}
                  className="w-3.5 h-3.5 rounded-full flex-shrink-0 animate-subtle-pulse"
                  style={{
                    backgroundColor: `hsl(${(i * 22) % 360}, 90%, 60%)`,
                    boxShadow: `0 0 8px hsl(${(i * 22) % 360}, 90%, 55%)`,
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
      <div className="flex items-center justify-between px-4 py-2.5 bg-surface border-b border-border text-primary-dim">
        <div className="flex items-center gap-2">
          <Database className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-[11px] text-primary-muted font-sans font-medium">
            Batch Pipeline &amp; Master Data Sync Engine
          </span>
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/40 flex items-center gap-1">
          <Activity className="w-3 h-3 animate-subtle-pulse" />
          DRY RUN VERIFIED
        </span>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 space-y-3">
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-surface border border-border-subtle p-2.5 rounded text-center">
            <div className="text-[10px] text-primary-dim uppercase">Parsed Batch</div>
            <div className="text-sm sm:text-base font-bold text-white font-sans mt-0.5">200 Records</div>
          </div>
          <div className="bg-surface border border-border-subtle p-2.5 rounded text-center">
            <div className="text-[10px] text-primary-dim uppercase">GST Validation</div>
            <div className="text-sm sm:text-base font-bold text-emerald-400 font-sans mt-0.5">100% Match</div>
          </div>
          <div className="bg-surface border border-border-subtle p-2.5 rounded text-center">
            <div className="text-[10px] text-primary-dim uppercase">OAuth REST Sync</div>
            <div className="text-sm sm:text-base font-bold text-accent-light font-sans mt-0.5">Rate Checked</div>
          </div>
        </div>

        {/* Pipeline Steps */}
        <div className="bg-surface-subtle border border-border-subtle p-3 rounded flex items-center justify-between text-[11px] text-primary-muted">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Audit Log Created · Human Approval Gate Active</span>
          </div>
          <span className="text-emerald-400 text-[10px] font-semibold">STAGE COMPLETE</span>
        </div>
      </div>
    </div>
  );
};
