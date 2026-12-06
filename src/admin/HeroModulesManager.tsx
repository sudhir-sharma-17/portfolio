import { HeroModule } from '../types/portfolio';
import React, { useState, useEffect } from 'react';
import { heroModuleService } from '../services/heroModuleService';
import { useToast } from '../components/common/Toast';
import {
  Save,
  RotateCcw,
  Sparkles,
  Brain,
  Database,
  Layers,
  Cpu,
  Activity,
  Terminal,
  Code,
  Shield,
  Zap,
} from 'lucide-react';

interface HeroModulesManagerProps {
  onRefresh?: () => void;
}

const AVAILABLE_ICONS = [
  { id: 'brain', label: 'Brain / ML', icon: Brain },
  { id: 'database', label: 'Database / Data', icon: Database },
  { id: 'layers', label: 'Layers / NLP', icon: Layers },
  { id: 'cpu', label: 'CPU / Hardware', icon: Cpu },
  { id: 'activity', label: 'Activity / Signal', icon: Activity },
  { id: 'terminal', label: 'Terminal', icon: Terminal },
  { id: 'code', label: 'Code', icon: Code },
  { id: 'shield', label: 'Shield / Security', icon: Shield },
  { id: 'zap', label: 'Zap / Speed', icon: Zap },
  { id: 'sparkles', label: 'Sparkles / AI', icon: Sparkles },
];

const PRESET_COLORS = [
  { label: 'Indigo', value: '#818CF8' },
  { label: 'Cyan', value: '#38BDF8' },
  { label: 'Purple', value: '#A78BFA' },
  { label: 'Emerald', value: '#34D399' },
  { label: 'Royal Blue', value: '#5E6AD2' },
  { label: 'Amber', value: '#F59E0B' },
  { label: 'Rose', value: '#FB7185' },
  { label: 'Teal', value: '#2DD4BF' },
];

const POSITION_LABELS: Record<string, string> = {
  'top-left': 'Top Left (SYS.01)',
  'top-right': 'Top Right (SYS.02)',
  'mid-right': 'Mid Right (SYS.03)',
  'bottom-left': 'Bottom Left (SYS.04)',
  'bottom-right': 'Bottom Right (SYS.05)',
};

export const HeroModulesManager: React.FC<HeroModulesManagerProps> = ({ onRefresh }) => {
  const toast = useToast();
  const [modules, setModules] = useState<HeroModule[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTabId, setActiveTabId] = useState<string>('');

  useEffect(() => {
    loadModules();
  }, []);

  const loadModules = async () => {
    try {
      setLoading(true);
      const data = await heroModuleService.getHeroModules();
      setModules(data);
      if (data.length > 0) {
        setActiveTabId(data[0].id);
      }
    } catch (err) {
      toast.error('Failed to load hero system modules');
    } finally {
      setLoading(false);
    }
  };

  const handleFieldChange = (id: string, field: keyof HeroModule, value: any) => {
    setModules((prev) =>
      prev.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const res = await heroModuleService.saveAllHeroModules(modules);
      if (res.success) {
        toast.success('Hero System Modules updated successfully!');
        if (onRefresh) onRefresh();
      } else {
        toast.error(res.error || 'Failed to save hero modules');
      }
    } catch (err: any) {
      toast.error('Error saving hero modules: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (window.confirm('Reset all 5 hero boxes to original default values?')) {
      try {
        const defaults = await heroModuleService.resetToDefaults();
        setModules(defaults);
        if (defaults.length > 0) setActiveTabId(defaults[0].id);
        toast.info('Hero system modules reset to default settings');
        if (onRefresh) onRefresh();
      } catch (err) {
        toast.error('Failed to reset');
      }
    }
  };

  const activeModule = modules.find((m) => m.id === activeTabId) || modules[0];

  const getIconComponent = (iconId: string) => {
    const found = AVAILABLE_ICONS.find((i) => i.id === iconId);
    return found ? found.icon : Brain;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-primary-muted font-mono text-sm">
        <Sparkles className="w-5 h-5 animate-spin mr-3 text-accent" />
        Loading hero modules...
      </div>
    );
  }

  const ActiveIcon = activeModule ? getIconComponent(activeModule.icon) : Brain;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-wider text-accent-light uppercase mb-1">
            <Cpu className="w-4 h-4" />
            <span>HERO SYSTEM MODULES CMS</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary tracking-tight">
            Hero Boxes Customizer
          </h2>
          <p className="text-sm text-primary-muted mt-1">
            Customize the 5 technical system domain boxes (SYS.01 to SYS.05) with real-time live preview.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 rounded-lg bg-surface border border-border text-primary-muted hover:text-primary text-xs font-mono font-medium flex items-center gap-2 hover:bg-surface-elevated transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 rounded-lg bg-accent text-white hover:bg-accent-light text-xs font-mono font-semibold flex items-center gap-2 transition-all shadow-lg shadow-accent/20 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
          </button>
        </div>
      </div>

      {/* Module Selector Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {modules.map((m, idx) => {
          const IconComp = getIconComponent(m.icon);
          const isActive = m.id === activeTabId;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActiveTabId(m.id)}
              className={`p-3 rounded-xl border text-left transition-all relative overflow-hidden ${
                isActive
                  ? 'bg-surface-elevated border-accent shadow-md shadow-accent/10 ring-1 ring-accent'
                  : 'bg-surface border-border hover:border-border-hover hover:bg-surface-elevated/40'
              }`}
            >
              <div
                className="absolute top-0 left-0 right-0 h-1"
                style={{ backgroundColor: m.accentColor }}
              />
              <div className="flex items-center justify-between gap-1 mb-1 mt-0.5">
                <span className="text-[10px] font-mono text-primary-dim uppercase">
                  {m.tag || `SYS.0${idx + 1}`}
                </span>
                <IconComp className="w-3.5 h-3.5" style={{ color: m.accentColor }} />
              </div>
              <div className="text-xs font-bold text-primary truncate uppercase">
                {m.title || 'Untitled'}
              </div>
              <div className="text-[9px] text-primary-muted truncate font-mono mt-0.5">
                {POSITION_LABELS[m.positionId || ''] || `Box ${idx + 1}`}
              </div>
            </button>
          );
        })}
      </div>

      {activeModule && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Form Editor Column */}
          <div className="lg:col-span-7 bg-surface border border-border rounded-xl p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <span className="text-[11px] font-mono text-accent-light uppercase">
                  Editing Module
                </span>
                <h3 className="text-lg font-bold text-primary">
                  {activeModule.tag} — {activeModule.title}
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded bg-surface-elevated border border-border text-[10px] font-mono text-primary-muted uppercase">
                {POSITION_LABELS[activeModule.positionId || ''] || 'Screen Position'}
              </span>
            </div>

            {/* Tag & Title */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-primary-muted uppercase mb-1.5">
                  Micro Tag (e.g. // SYS.01_ML)
                </label>
                <input
                  type="text"
                  value={activeModule.tag}
                  onChange={(e) => handleFieldChange(activeModule.id, 'tag', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border text-primary text-xs font-mono focus:border-accent focus:outline-none"
                  placeholder="// SYS.01_ML"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-primary-muted uppercase mb-1.5">
                  Module Title
                </label>
                <input
                  type="text"
                  value={activeModule.title}
                  onChange={(e) => handleFieldChange(activeModule.id, 'title', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border text-primary text-xs font-bold uppercase focus:border-accent focus:outline-none"
                  placeholder="MACHINE LEARNING"
                />
              </div>
            </div>

            {/* Subtitle / Capabilities */}
            <div>
              <label className="block text-xs font-mono text-primary-muted uppercase mb-1.5">
                Subtitle / Capabilities (Bullets or Separators)
              </label>
              <input
                type="text"
                value={activeModule.subtitle}
                onChange={(e) => handleFieldChange(activeModule.id, 'subtitle', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border text-primary text-xs font-mono focus:border-accent focus:outline-none"
                placeholder="MODELS • TRAINING • EVALUATION"
              />
            </div>

            {/* Accent Color Selection */}
            <div>
              <label className="block text-xs font-mono text-primary-muted uppercase mb-2">
                Accent Theme Color
              </label>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => handleFieldChange(activeModule.id, 'accentColor', c.value)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-all ${
                      activeModule.accentColor.toLowerCase() === c.value.toLowerCase()
                        ? 'border-white bg-white/10 text-primary'
                        : 'border-border text-primary-muted hover:border-border-hover'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: c.value }}
                    />
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={activeModule.accentColor}
                  onChange={(e) => handleFieldChange(activeModule.id, 'accentColor', e.target.value)}
                  className="w-10 h-10 rounded border border-border bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={activeModule.accentColor}
                  onChange={(e) => handleFieldChange(activeModule.id, 'accentColor', e.target.value)}
                  className="w-36 px-3 py-2 rounded-lg bg-surface-elevated border border-border text-primary text-xs font-mono focus:border-accent focus:outline-none uppercase"
                />
              </div>
            </div>

            {/* Icon Picker */}
            <div>
              <label className="block text-xs font-mono text-primary-muted uppercase mb-2">
                Module Icon
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {AVAILABLE_ICONS.map((ic) => {
                  const IconC = ic.icon;
                  const isSelected = activeModule.icon === ic.id;
                  return (
                    <button
                      key={ic.id}
                      type="button"
                      onClick={() => handleFieldChange(activeModule.id, 'icon', ic.id)}
                      className={`p-2.5 rounded-lg border flex flex-col items-center gap-1.5 text-center transition-all ${
                        isSelected
                          ? 'border-accent bg-accent/10 text-white'
                          : 'border-border bg-surface-elevated text-primary-muted hover:text-primary'
                      }`}
                    >
                      <IconC className="w-4 h-4" style={{ color: activeModule.accentColor }} />
                      <span className="text-[10px] font-mono leading-none">{ic.label.split('/')[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Preview Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-mono text-primary-muted uppercase">
              <Sparkles className="w-3.5 h-3.5 text-accent" />
              <span>Real-Time Live Box Preview</span>
            </div>

            {/* Simulated Hero Card with 1px border beam and exact styling */}
            <div className="p-8 rounded-2xl bg-background border border-border relative flex flex-col items-center justify-center min-h-[260px] bg-tech-grid">
              <div
                className="w-full max-w-[240px] relative rounded-xl p-[1px] overflow-hidden shadow-2xl shadow-black/80 transition-all"
                style={{
                  backgroundColor: `${activeModule.accentColor}30`,
                }}
              >
                {/* 1px rotating border light with smooth fade */}
                <div
                  className="absolute top-1/2 left-1/2 w-[350%] h-[350%] pointer-events-none animate-border-beam"
                  style={{
                    background: `conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 65deg, ${activeModule.accentColor} 90deg, transparent 115deg, transparent 360deg)`,
                  }}
                />

                {/* Inner Card content */}
                <div className="relative z-10 w-full h-full rounded-[11px] p-3 bg-surface/90 backdrop-blur-md">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[9px] font-mono text-primary-dim uppercase tracking-wider">
                      {activeModule.tag || '// SYS.TAG'}
                    </span>
                    <div className="p-1 rounded-md bg-surface-elevated/80 border border-border/80 text-primary">
                      <ActiveIcon className="w-3 h-3" style={{ color: activeModule.accentColor }} />
                    </div>
                  </div>

                  <h3 className="text-xs font-bold text-primary tracking-wide uppercase leading-snug">
                    {activeModule.title || 'MODULE TITLE'}
                  </h3>

                  <p className="text-[9.5px] font-mono text-primary-muted tracking-wider uppercase mt-0.5 leading-relaxed">
                    {activeModule.subtitle || 'CAPABILITY • DESCRIPTION'}
                  </p>

                  <div className="mt-1.5 pt-1.5 border-t border-border/50 flex items-center gap-1.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full animate-subtle-pulse"
                      style={{ backgroundColor: activeModule.accentColor }}
                    />
                    <span className="text-[8.5px] font-mono text-primary-dim uppercase">
                      ACTIVE MODULE
                    </span>
                  </div>
                </div>
              </div>

              <span className="text-[10px] font-mono text-primary-dim mt-5">
                Exact appearance rendered on portfolio homepage
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
