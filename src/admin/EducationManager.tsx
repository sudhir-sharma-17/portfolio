import React, { useState } from 'react';
import { Plus, Edit2, Trash2, GraduationCap, Check } from 'lucide-react';
import { Education } from '../types/portfolio';
import { educationService } from '../services/educationService';
import { isValidUrl } from '../services/validation';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useToast } from '../components/common/Toast';

interface EducationManagerProps {
  educationList: Education[];
  onRefresh: () => void;
}

export const EducationManager: React.FC<EducationManagerProps> = ({
  educationList,
  onRefresh,
}) => {
  const toast = useToast();
  const [editingItem, setEditingItem] = useState<Education | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [highlightInput, setHighlightInput] = useState('');
  const [errors, setErrors] = useState<{ [field: string]: string }>({});

  const startNew = () => {
    setEditingItem({
      id: `edu-${Date.now()}`,
      institution: '',
      institutionUrl: '',
      degree: '',
      period: '2020 — 2024',
      startDate: '2020',
      endDate: '2024',
      description: '',
      highlights: [],
      displayOrder: educationList.length + 1,
    });
    setIsCreating(true);
    setErrors({});
  };

  const handleAddHighlight = () => {
    if (!editingItem || !highlightInput.trim()) return;
    setEditingItem({
      ...editingItem,
      highlights: [...(editingItem.highlights || []), highlightInput.trim()],
    });
    setHighlightInput('');
  };

  const handleRemoveHighlight = (index: number) => {
    if (!editingItem) return;
    setEditingItem({
      ...editingItem,
      highlights: editingItem.highlights?.filter((_, i) => i !== index),
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const newErrors: { [field: string]: string } = {};
    if (!editingItem.degree.trim()) newErrors.degree = 'Degree / Qualification is required.';
    if (!editingItem.institution.trim()) newErrors.institution = 'Institution is required.';
    if (!editingItem.period.trim()) newErrors.period = 'Period label is required.';
    if (!editingItem.description.trim()) newErrors.description = 'Description is required.';
    if (editingItem.institutionUrl?.trim() && !isValidUrl(editingItem.institutionUrl.trim())) {
      newErrors.institutionUrl = 'Please enter a valid URL (https://...).';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fill in all required education fields.');
      return;
    }

    setSaveState('saving');

    try {
      const res = await educationService.saveEducation(editingItem);
      if (res.success) {
        setSaveState('saved');
        toast.success(`Education record "${editingItem.degree}" saved!`);
        setTimeout(() => {
          setSaveState('idle');
          setEditingItem(null);
          setIsCreating(false);
          onRefresh();
        }, 800);
      } else {
        setSaveState('idle');
        toast.error(res.error || 'Failed to save education record.');
      }
    } catch (err: any) {
      setSaveState('idle');
      toast.error(err.message || 'Error saving education record.');
    }
  };

  const confirmDelete = async () => {
    if (!deletingId) return;

    setActionLoading(true);
    try {
      const res = await educationService.deleteEducation(deletingId);
      if (res.success) {
        toast.success('Education record deleted.');
        onRefresh();
      } else {
        toast.error(res.error || 'Failed to delete record.');
      }
    } finally {
      setActionLoading(false);
      setDeletingId(null);
    }
  };

  const deletingTarget = educationList.find((e) => e.id === deletingId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight uppercase">
            Education &amp; Academic Credentials
          </h2>
          <p className="text-xs text-primary-dim font-mono mt-1">
            Manage degrees, institutions, coursework, and honors
          </p>
        </div>

        {!editingItem && (
          <button
            onClick={startNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold text-xs tracking-wider uppercase transition-colors shadow-lg shadow-accent/20 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>+ ADD EDUCATION</span>
          </button>
        )}
      </div>

      {/* Editor Modal / Card */}
      {editingItem && (
        <form onSubmit={handleSave} className="card-silver-beam bg-surface border border-accent/40 rounded-xl p-6 space-y-6 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h3 className="text-sm font-extrabold text-primary uppercase tracking-wider">
              {isCreating ? 'Add Education Entry' : `Edit: ${editingItem.degree}`}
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
                Degree / Qualification *
              </label>
              <input
                type="text"
                required
                value={editingItem.degree}
                onChange={(e) => setEditingItem({ ...editingItem, degree: e.target.value })}
                placeholder="e.g. Computer Science & Engineering"
                className={`w-full px-3.5 py-2 rounded-lg bg-surface-elevated border text-primary text-sm ${
                  errors.degree ? 'border-red-500' : 'border-border'
                }`}
              />
              {errors.degree && <span className="text-[11px] text-red-400 font-mono mt-1 block">{errors.degree}</span>}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Institution / University *
              </label>
              <input
                type="text"
                required
                value={editingItem.institution}
                onChange={(e) => setEditingItem({ ...editingItem, institution: e.target.value })}
                placeholder="e.g. Bachelor of Technology"
                className={`w-full px-3.5 py-2 rounded-lg bg-surface-elevated border text-primary text-sm ${
                  errors.institution ? 'border-red-500' : 'border-border'
                }`}
              />
              {errors.institution && <span className="text-[11px] text-red-400 font-mono mt-1 block">{errors.institution}</span>}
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
                placeholder="e.g. 2020 — 2024"
                className={`w-full px-3.5 py-2 rounded-lg bg-surface-elevated border text-primary text-sm font-mono ${
                  errors.period ? 'border-red-500' : 'border-border'
                }`}
              />
              {errors.period && <span className="text-[11px] text-red-400 font-mono mt-1 block">{errors.period}</span>}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Institution URL (Optional)
              </label>
              <input
                type="url"
                value={editingItem.institutionUrl || ''}
                onChange={(e) => setEditingItem({ ...editingItem, institutionUrl: e.target.value })}
                placeholder="https://university.edu"
                className={`w-full px-3.5 py-2 rounded-lg bg-surface-elevated border text-primary text-sm font-mono ${
                  errors.institutionUrl ? 'border-red-500' : 'border-border'
                }`}
              />
              {errors.institutionUrl && (
                <span className="text-[11px] text-red-400 font-mono mt-1 block">{errors.institutionUrl}</span>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Description / Coursework Summary *
              </label>
              <textarea
                required
                rows={3}
                value={editingItem.description}
                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                placeholder="Core coursework and foundations..."
                className={`w-full px-3.5 py-2 rounded-lg bg-surface-elevated border text-primary text-sm leading-relaxed ${
                  errors.description ? 'border-red-500' : 'border-border'
                }`}
              />
              {errors.description && <span className="text-[11px] text-red-400 font-mono mt-1 block">{errors.description}</span>}
            </div>

            {/* Highlights */}
            <div className="md:col-span-2 space-y-3">
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase">
                Highlights &amp; Activities
              </label>
              <div className="space-y-2">
                {editingItem.highlights?.map((h, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full bg-cyan-950/50 text-cyan-400 text-[10px] flex items-center justify-center flex-shrink-0 border border-cyan-800/50">
                      •
                    </span>
                    <span className="flex-1 text-xs text-primary-muted">{h}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveHighlight(idx)}
                      className="text-primary-dim hover:text-red-400 p-1"
                      aria-label="Remove highlight"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={highlightInput}
                  onChange={(e) => setHighlightInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddHighlight();
                    }
                  }}
                  placeholder="Add academic highlight or award..."
                  className="flex-1 px-3 py-1.5 rounded bg-surface-elevated border border-border text-xs text-primary"
                />
                <button
                  type="button"
                  onClick={handleAddHighlight}
                  className="px-3 py-1.5 rounded bg-surface-elevated hover:bg-border text-xs font-mono font-semibold text-primary border border-border"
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

      {/* Education List */}
      <div className="space-y-4">
        {educationList.length === 0 ? (
          <div className="p-12 text-center bg-surface border border-border rounded-xl space-y-2">
            <GraduationCap className="w-8 h-8 text-primary-dim mx-auto" />
            <h3 className="text-sm font-bold text-primary uppercase">No Education Entries Yet</h3>
            <p className="text-xs text-primary-dim font-mono">
              Click "+ Add Education" to add your academic qualifications.
            </p>
          </div>
        ) : (
          educationList.map((edu) => (
            <div
              key={edu.id}
              className="card-silver-beam bg-surface border border-border rounded-xl p-6 flex flex-col md:flex-row md:items-start justify-between gap-6 transition-colors"
            >
              <div className="space-y-3 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="p-2 rounded-lg bg-cyan-950/50 border border-cyan-800/50 text-cyan-400">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-primary">{edu.degree}</h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-mono text-accent-light uppercase">{edu.institution}</p>
                      {edu.institutionUrl && (
                        <a
                          href={edu.institutionUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[10px] font-mono text-primary-dim hover:text-primary underline"
                        >
                          {edu.institutionUrl}
                        </a>
                      )}
                    </div>
                  </div>
                  <span className="ml-auto md:ml-0 px-2.5 py-0.5 text-xs font-mono text-primary-dim bg-surface-elevated rounded border border-border">
                    {edu.period}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-primary-muted leading-relaxed">
                  {edu.description}
                </p>

                {edu.highlights && edu.highlights.length > 0 && (
                  <ul className="space-y-1.5 pt-1">
                    {edu.highlights.map((h, i) => (
                      <li key={i} className="text-xs text-primary-muted flex items-start gap-2">
                        <span className="text-cyan-400 mt-0.5">•</span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex items-center gap-2 self-end md:self-start flex-shrink-0">
                <button
                  onClick={() => {
                    setEditingItem(edu);
                    setIsCreating(false);
                    setErrors({});
                  }}
                  className="p-2 rounded bg-surface-elevated hover:bg-border text-primary-muted hover:text-primary border border-border"
                  title="Edit entry"
                  aria-label={`Edit ${edu.degree}`}
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setDeletingId(edu.id)}
                  className="p-2 rounded bg-red-950/50 hover:bg-red-950/50 text-red-400 border border-red-800/50"
                  title="Delete entry"
                  aria-label={`Delete ${edu.degree}`}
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
        title={`Delete "${deletingTarget?.degree}"?`}
        message={`Are you sure you want to permanently delete this qualification from ${deletingTarget?.institution}? This action cannot be undone.`}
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
