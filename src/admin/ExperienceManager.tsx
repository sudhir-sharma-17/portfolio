import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Briefcase, Check } from 'lucide-react';
import { Experience } from '../types/portfolio';
import { experienceService } from '../services/experienceService';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useToast } from '../components/common/Toast';

interface ExperienceManagerProps {
  experienceList: Experience[];
  onRefresh: () => void;
}

export const ExperienceManager: React.FC<ExperienceManagerProps> = ({
  experienceList,
  onRefresh,
}) => {
  const toast = useToast();
  const [editingItem, setEditingItem] = useState<Experience | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [achievementInput, setAchievementInput] = useState('');
  const [techInput, setTechInput] = useState('');
  const [errors, setErrors] = useState<{ [field: string]: string }>({});

  const startNew = () => {
    setEditingItem({
      id: `exp-${Date.now()}`,
      organization: '',
      role: '',
      period: '2024 — Present',
      startDate: '2024',
      endDate: 'Present',
      description: '',
      achievements: [],
      technologies: ['React', 'TypeScript', 'Python'],
      displayOrder: experienceList.length + 1,
    });
    setIsCreating(true);
    setErrors({});
  };

  const handleAddAchievement = () => {
    if (!editingItem || !achievementInput.trim()) return;
    setEditingItem({
      ...editingItem,
      achievements: [...(editingItem.achievements || []), achievementInput.trim()],
    });
    setAchievementInput('');
  };

  const handleRemoveAchievement = (index: number) => {
    if (!editingItem) return;
    setEditingItem({
      ...editingItem,
      achievements: editingItem.achievements?.filter((_, i) => i !== index),
    });
  };

  const handleAddTech = () => {
    if (!editingItem || !techInput.trim()) return;
    if (editingItem.technologies.includes(techInput.trim())) return;
    setEditingItem({
      ...editingItem,
      technologies: [...editingItem.technologies, techInput.trim()],
    });
    setTechInput('');
  };

  const handleRemoveTech = (tech: string) => {
    if (!editingItem) return;
    setEditingItem({
      ...editingItem,
      technologies: editingItem.technologies.filter((t) => t !== tech),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    // Field validations
    const newErrors: { [field: string]: string } = {};
    if (!editingItem.role.trim()) newErrors.role = 'Role / Title is required.';
    if (!editingItem.organization.trim()) newErrors.organization = 'Organization is required.';
    if (!editingItem.period.trim()) newErrors.period = 'Period label is required.';
    if (!editingItem.description.trim()) newErrors.description = 'Description is required.';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fill in all required experience fields.');
      return;
    }

    setSaveState('saving');

    try {
      const res = await experienceService.saveExperience(editingItem);
      if (res.success) {
        setSaveState('saved');
        toast.success(`Experience record "${editingItem.role}" saved!`);
        setTimeout(() => {
          setSaveState('idle');
          setEditingItem(null);
          setIsCreating(false);
          onRefresh();
        }, 800);
      } else {
        setSaveState('idle');
        toast.error(res.error || 'Failed to save experience.');
      }
    } catch (err: any) {
      setSaveState('idle');
      toast.error(err.message || 'Error saving experience.');
    }
  };

  const confirmDelete = async () => {
    if (!deletingId) return;

    setActionLoading(true);
    try {
      const res = await experienceService.deleteExperience(deletingId);
      if (res.success) {
        toast.success('Experience record deleted.');
        onRefresh();
      } else {
        toast.error(res.error || 'Failed to delete record.');
      }
    } finally {
      setActionLoading(false);
      setDeletingId(null);
    }
  };

  const deletingTarget = experienceList.find((e) => e.id === deletingId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight uppercase">
            Work Experience &amp; Leadership
          </h2>
          <p className="text-xs text-primary-dim font-mono mt-1">
            Manage professional roles, engineering contributions, and key technical achievements
          </p>
        </div>

        {!editingItem && (
          <button
            onClick={startNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold text-xs tracking-wider uppercase transition-colors shadow-lg shadow-accent/20 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>+ ADD EXPERIENCE</span>
          </button>
        )}
      </div>

      {/* Editor Modal / Card */}
      {editingItem && (
        <form onSubmit={handleSave} className="card-silver-beam bg-surface border border-accent/40 rounded-xl p-6 space-y-6 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h3 className="text-sm font-extrabold text-primary uppercase tracking-wider">
              {isCreating ? 'Add Experience Entry' : `Edit: ${editingItem.role} at ${editingItem.organization}`}
            </h3>
            <button
              type="button"
              onClick={() => {
                setEditingItem(null);
                setIsCreating(false);
              }}
              className="text-xs font-mono text-primary-dim hover:text-primary"
            >
              CANCEL
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Role / Title *
              </label>
              <input
                type="text"
                required
                value={editingItem.role}
                onChange={(e) => setEditingItem({ ...editingItem, role: e.target.value })}
                placeholder="e.g. AI & Software Developer"
                className={`w-full px-3.5 py-2 rounded-lg bg-surface-elevated border text-primary text-sm ${
                  errors.role ? 'border-red-500' : 'border-border'
                }`}
              />
              {errors.role && <span className="text-[11px] text-red-400 font-mono mt-1 block">{errors.role}</span>}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Organization / Company *
              </label>
              <input
                type="text"
                required
                value={editingItem.organization}
                onChange={(e) => setEditingItem({ ...editingItem, organization: e.target.value })}
                placeholder="e.g. AI & Software Solutions Lab"
                className={`w-full px-3.5 py-2 rounded-lg bg-surface-elevated border text-primary text-sm ${
                  errors.organization ? 'border-red-500' : 'border-border'
                }`}
              />
              {errors.organization && <span className="text-[11px] text-red-400 font-mono mt-1 block">{errors.organization}</span>}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Period Label *
              </label>
              <input
                type="text"
                required
                value={editingItem.period}
                onChange={(e) => setEditingItem({ ...editingItem, period: e.target.value })}
                placeholder="e.g. 2023 — Present"
                className={`w-full px-3.5 py-2 rounded-lg bg-surface-elevated border text-primary text-sm font-mono ${
                  errors.period ? 'border-red-500' : 'border-border'
                }`}
              />
              {errors.period && <span className="text-[11px] text-red-400 font-mono mt-1 block">{errors.period}</span>}
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Role Overview / Description *
              </label>
              <textarea
                required
                rows={3}
                value={editingItem.description}
                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                placeholder="Summary of responsibilities and focus areas..."
                className={`w-full px-3.5 py-2 rounded-lg bg-surface-elevated border text-primary text-sm leading-relaxed ${
                  errors.description ? 'border-red-500' : 'border-border'
                }`}
              />
              {errors.description && <span className="text-[11px] text-red-400 font-mono mt-1 block">{errors.description}</span>}
            </div>

            {/* Achievements */}
            <div className="md:col-span-2 space-y-3">
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase">
                Key Accomplishments &amp; Bullet Points
              </label>
              <div className="space-y-2">
                {editingItem.achievements?.map((ach, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-accent/20 text-accent-light text-[10px] flex items-center justify-center flex-shrink-0">
                      •
                    </span>
                    <span className="flex-1 text-xs text-primary-muted">{ach}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveAchievement(idx)}
                      className="text-primary-dim hover:text-red-400 p-1"
                      aria-label="Remove point"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={achievementInput}
                  onChange={(e) => setAchievementInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddAchievement();
                    }
                  }}
                  placeholder="Add achievement bullet point..."
                  className="flex-1 px-3 py-1.5 rounded bg-surface-elevated border border-border text-xs text-primary"
                />
                <button
                  type="button"
                  onClick={handleAddAchievement}
                  className="px-3 py-1.5 rounded bg-surface-elevated hover:bg-border text-xs font-mono font-semibold text-primary border border-border"
                >
                  + Add
                </button>
              </div>
            </div>

            {/* Technologies */}
            <div className="md:col-span-2 space-y-3">
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase">
                Technologies Used
              </label>
              <div className="flex flex-wrap gap-2">
                {editingItem.technologies.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface text-xs font-mono text-primary border border-border"
                  >
                    <span>{t}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTech(t)}
                      className="text-primary-dim hover:text-red-400"
                      aria-label={`Remove ${t}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 max-w-sm">
                <input
                  type="text"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTech();
                    }
                  }}
                  placeholder="Add technology..."
                  className="flex-1 px-3 py-1.5 rounded bg-surface-elevated border border-border text-xs font-mono text-primary"
                />
                <button
                  type="button"
                  onClick={handleAddTech}
                  className="px-3 py-1.5 rounded bg-surface-elevated hover:bg-border text-xs font-mono text-primary border border-border"
                >
                  + Add
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="px-4 py-2 rounded bg-surface border border-border text-xs font-mono text-primary-muted hover:text-primary"
            >
              CANCEL
            </button>
            <button
              type="submit"
              disabled={saveState === 'saving'}
              className={`min-w-[130px] px-6 py-2 rounded text-primary text-xs font-mono font-bold tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 ${
                saveState === 'saved'
                  ? 'bg-emerald-600 shadow-emerald-900/30'
                  : 'bg-accent hover:bg-accent-hover shadow-accent/20'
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
                <span>SAVE RECORD</span>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Experience List */}
      <div className="space-y-4">
        {experienceList.length === 0 ? (
          <div className="p-12 text-center bg-surface border border-border rounded-xl space-y-2">
            <Briefcase className="w-8 h-8 text-primary-dim mx-auto" />
            <h3 className="text-sm font-bold text-primary uppercase">No Experience Entries Yet</h3>
            <p className="text-xs text-primary-dim font-mono">
              Click "+ Add Experience" to record your career background.
            </p>
          </div>
        ) : (
          experienceList.map((exp) => (
            <div
              key={exp.id}
              className="card-silver-beam bg-surface border border-border rounded-xl p-6 flex flex-col md:flex-row md:items-start justify-between gap-6 transition-colors"
            >
              <div className="space-y-3 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="p-2 rounded-lg bg-emerald-950/50 border border-emerald-800/50 text-emerald-400">
                    <Briefcase className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-primary">{exp.role}</h3>
                    <p className="text-xs font-mono text-accent-light uppercase">{exp.organization}</p>
                  </div>
                  <span className="ml-auto md:ml-0 px-2.5 py-0.5 text-xs font-mono text-primary-dim bg-surface-elevated rounded border border-border">
                    {exp.period}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-primary-muted leading-relaxed">
                  {exp.description}
                </p>

                {exp.achievements && exp.achievements.length > 0 && (
                  <ul className="space-y-1.5 pt-1">
                    {exp.achievements.map((ach, i) => (
                      <li key={i} className="text-xs text-primary-muted flex items-start gap-2">
                        <span className="text-accent-light mt-0.5">•</span>
                        <span>{ach}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex flex-wrap gap-1.5 pt-2">
                  {exp.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-2 py-0.5 text-[10px] font-mono bg-surface-elevated text-primary-dim rounded border border-border"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2 self-end md:self-start flex-shrink-0">
                <button
                  onClick={() => {
                    setEditingItem(exp);
                    setIsCreating(false);
                    setErrors({});
                  }}
                  className="p-2 rounded bg-surface-elevated hover:bg-border text-primary-muted hover:text-primary border border-border"
                  title="Edit entry"
                  aria-label={`Edit ${exp.role}`}
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeletingId(exp.id)}
                  className="p-2 rounded bg-red-950/50 hover:bg-red-950/50 text-red-400 border border-red-800/50"
                  title="Delete entry"
                  aria-label={`Delete ${exp.role}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deletingId}
        title={`Delete "${deletingTarget?.role}"?`}
        message={`Are you sure you want to permanently delete this experience entry at ${deletingTarget?.organization}? This action cannot be undone.`}
        confirmLabel="CONFIRM DELETE"
        cancelLabel="CANCEL"
        variant="danger"
        isLoading={actionLoading}
        onConfirm={confirmDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  );
};
