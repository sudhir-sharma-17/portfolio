import React, { useState } from 'react';
import { Plus, Trash2, Cpu, Layers, Check } from 'lucide-react';
import { SkillCategory } from '../types/portfolio';
import { skillService } from '../services/skillService';
import { useToast } from '../components/common/Toast';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { TechBadgeIcon, getCustomTechLogos, saveCustomTechLogo } from '../utils/techIcons';

interface SkillsManagerProps {
  categories: SkillCategory[];
  onRefresh: () => void;
}

export const SkillsManager: React.FC<SkillsManagerProps> = ({
  categories: initialCategories,
  onRefresh,
}) => {
  const toast = useToast();
  const [categories, setCategories] = useState<SkillCategory[]>(initialCategories);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [skillInputs, setSkillInputs] = useState<{ [catId: string]: string }>({});
  const [logoInputs, setLogoInputs] = useState<{ [catId: string]: string }>({});
  const [customLogos, setCustomLogos] = useState<Record<string, string>>(() => getCustomTechLogos());
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [deletingCat, setDeletingCat] = useState<SkillCategory | null>(null);

  const handleAddCategory = () => {
    const trimmed = newCatName.trim();
    if (!trimmed) {
      toast.error('Please enter a category name.');
      return;
    }

    const newCat: SkillCategory = {
      id: trimmed.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      category: trimmed,
      description: newCatDesc.trim() || undefined,
      skills: [],
    };

    setCategories((prev) => [...prev, newCat]);
    setNewCatName('');
    setNewCatDesc('');
    toast.success(`Category "${trimmed}" added.`);
  };

  const handleConfirmDeleteCategory = () => {
    if (!deletingCat) return;
    setCategories((prev) => prev.filter((c) => c.id !== deletingCat.id));
    toast.success(`Category "${deletingCat.category}" removed.`);
    setDeletingCat(null);
  };

  const handleAddSkillToCat = (catId: string) => {
    const text = (skillInputs[catId] || '').trim();
    if (!text) return;
    const customLogo = (logoInputs[catId] || '').trim();

    if (customLogo) {
      saveCustomTechLogo(text, customLogo);
      setCustomLogos(getCustomTechLogos());
    }

    setCategories((prev) =>
      prev.map((c) => {
        if (c.id === catId) {
          if (c.skills.includes(text)) {
            toast.info(`"${text}" is already in this category.`);
            return c;
          }
          return { ...c, skills: [...c.skills, text] };
        }
        return c;
      })
    );

    setSkillInputs((prev) => ({ ...prev, [catId]: '' }));
    setLogoInputs((prev) => ({ ...prev, [catId]: '' }));
  };

  const handleRemoveSkillFromCat = (catId: string, skillName: string) => {
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id === catId) {
          return { ...c, skills: c.skills.filter((s) => s !== skillName) };
        }
        return c;
      })
    );
  };

  const handleSaveAll = async () => {
    setSaveState('saving');

    try {
      const res = await skillService.saveSkillCategories(categories);
      if (res.success) {
        setSaveState('saved');
        toast.success('Tech stack and categories saved!');
        onRefresh();

        setTimeout(() => {
          setSaveState('idle');
        }, 2000);
      } else {
        setSaveState('idle');
        toast.error(res.error || 'Failed to save skills.');
      }
    } catch (err: any) {
      setSaveState('idle');
      toast.error(err.message || 'Error saving skills.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight uppercase">
            Tech Stack &amp; Capabilities
          </h2>
          <p className="text-xs text-primary-dim font-mono mt-1">
            Categorize technologies, frameworks, AI tools, and embedded hardware (logos auto-apply on add)
          </p>
        </div>

        <button
          onClick={handleSaveAll}
          disabled={saveState === 'saving'}
          className={`min-w-[160px] inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg font-semibold text-xs font-mono tracking-wider uppercase transition-all shadow-lg self-start sm:self-auto ${
            saveState === 'saved'
              ? 'bg-emerald-600 text-white shadow-emerald-900/30'
              : 'bg-accent hover:bg-accent-hover text-white shadow-accent/20'
          }`}
        >
          {saveState === 'saving' && (
            <>
              <div className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
              <span>SAVING...</span>
            </>
          )}
          {saveState === 'saved' && (
            <>
              <Check className="w-4 h-4" />
              <span>SAVED ✓</span>
            </>
          )}
          {saveState === 'idle' && (
            <span>SAVE TECH STACK CHANGES</span>
          )}
        </button>
      </div>

      {/* Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="card-silver-beam bg-surface border border-border rounded-xl p-6 flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-md bg-accent/10 border border-accent/20 text-accent-light">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-primary uppercase">{cat.category}</h3>
                    {cat.description && (
                      <p className="text-xs text-primary-dim">{cat.description}</p>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setDeletingCat(cat)}
                  className="p-1.5 text-primary-dim hover:text-red-400 rounded hover:bg-surface-elevated transition-colors"
                  title="Delete category"
                  aria-label={`Delete ${cat.category} category`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Skills Chips */}
              <div className="flex flex-wrap gap-2 pt-3">
                {cat.skills.length === 0 ? (
                  <span className="text-xs text-primary-dim font-mono italic">
                    No tech items in this category yet.
                  </span>
                ) : (
                  cat.skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-surface-elevated text-xs font-mono text-primary border border-border hover:border-primary-dim transition-colors"
                    >
                      <TechBadgeIcon name={skill} customLogos={customLogos} className="w-3.5 h-3.5" />
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkillFromCat(cat.id, skill)}
                        className="text-primary-dim hover:text-red-400"
                        aria-label={`Remove ${skill}`}
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Add Tech Input + Auto/Custom Logo */}
            <div className="pt-3 border-t border-border/60 space-y-2">
              <div className="flex items-center gap-2">
                <div
                  className="w-8 h-8 rounded bg-surface-elevated border border-border flex items-center justify-center flex-shrink-0"
                  title="Auto-detected or custom logo preview"
                >
                  <TechBadgeIcon
                    name={skillInputs[cat.id] || ''}
                    customLogos={
                      (logoInputs[cat.id] || '').trim() && (skillInputs[cat.id] || '').trim()
                        ? {
                            ...customLogos,
                            [(skillInputs[cat.id] || '').trim().toLowerCase()]: (
                              logoInputs[cat.id] || ''
                            ).trim(),
                          }
                        : customLogos
                    }
                    className="w-4 h-4"
                  />
                </div>
                <input
                  type="text"
                  value={skillInputs[cat.id] || ''}
                  onChange={(e) =>
                    setSkillInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkillToCat(cat.id);
                    }
                  }}
                  placeholder={`Add tech to ${cat.category} (e.g. Docker, PyTorch)...`}
                  className="flex-1 px-3 py-1.5 rounded bg-surface-elevated border border-border text-xs font-mono text-primary"
                />
                <button
                  type="button"
                  onClick={() => handleAddSkillToCat(cat.id)}
                  className="px-3 py-1.5 rounded bg-surface-elevated hover:bg-border text-xs font-mono font-semibold text-primary border border-border"
                >
                  + ADD
                </button>
              </div>
              <input
                type="url"
                value={logoInputs[cat.id] || ''}
                onChange={(e) =>
                  setLogoInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))
                }
                placeholder="Optional custom logo URL (auto-detected if left blank)"
                className="w-full px-3 py-1 rounded bg-[#0D0D0F] border border-border/70 text-[11px] font-mono text-primary-muted placeholder:text-primary-dim"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Add New Category Box */}
      <div className="card-silver-beam bg-surface-subtle border border-dashed border-border rounded-xl p-6 space-y-4 max-w-xl">
        <h3 className="text-xs font-mono font-semibold text-primary-muted uppercase flex items-center gap-2">
          <Layers className="w-4 h-4 text-accent-light" />
          <span>Add New Tech Stack Category</span>
        </h3>

        <div className="space-y-3">
          <input
            type="text"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="Category Name (e.g. Cloud & DevOps, Data Engineering)"
            className="w-full px-3.5 py-2 rounded-lg bg-surface border border-border text-xs text-primary"
          />
          <input
            type="text"
            value={newCatDesc}
            onChange={(e) => setNewCatDesc(e.target.value)}
            placeholder="Short category description / subtitle..."
            className="w-full px-3.5 py-2 rounded-lg bg-surface border border-border text-xs text-primary"
          />
          <button
            type="button"
            onClick={handleAddCategory}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-elevated hover:bg-border border border-border text-xs font-mono font-semibold text-primary uppercase"
          >
            <Plus className="w-3.5 h-3.5 text-accent-light" />
            <span>Create Category</span>
          </button>
        </div>
      </div>

      {/* Delete Category Modal */}
      <ConfirmModal
        isOpen={!!deletingCat}
        title={`Delete Category "${deletingCat?.category}"?`}
        message={`Are you sure you want to delete this category and its ${deletingCat?.skills.length || 0} skill items? Click Save Skills Changes afterward to sync.`}
        confirmLabel="DELETE CATEGORY"
        cancelLabel="CANCEL"
        variant="danger"
        onConfirm={handleConfirmDeleteCategory}
        onCancel={() => setDeletingCat(null)}
      />
    </div>
  );
};
