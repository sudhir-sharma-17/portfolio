import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Award, ExternalLink, Check, ShieldCheck, Star, Upload } from 'lucide-react';
import { Certification } from '../types/portfolio';
import { certificationService } from '../services/certificationService';
import { storageService } from '../services/storageService';
import { isValidUrl } from '../services/validation';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useToast } from '../components/common/Toast';

interface CertificationsManagerProps {
  certifications: Certification[];
  onRefresh: () => void;
}

export const CertificationsManager: React.FC<CertificationsManagerProps> = ({
  certifications,
  onRefresh,
}) => {
  const toast = useToast();
  const [editingItem, setEditingItem] = useState<Certification | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [skillInput, setSkillInput] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [errors, setErrors] = useState<{ [field: string]: string }>({});

  const startNew = () => {
    setEditingItem({
      id: `cert-${Date.now()}`,
      name: '',
      issuer: '',
      issueDate: new Date().getFullYear().toString(),
      expiryDate: '',
      credentialId: '',
      credentialUrl: '',
      certificateImageUrl: '',
      description: '',
      skills: ['AI / ML', 'Python'],
      displayOrder: certifications.length + 1,
      featured: true,
    });
    setIsCreating(true);
    setErrors({});
  };

  const handleAddSkill = () => {
    if (!editingItem || !skillInput.trim()) return;
    const trimmed = skillInput.trim();
    if (editingItem.skills?.includes(trimmed)) return;
    setEditingItem({
      ...editingItem,
      skills: [...(editingItem.skills || []), trimmed],
    });
    setSkillInput('');
  };

  const handleRemoveSkill = (skill: string) => {
    if (!editingItem) return;
    setEditingItem({
      ...editingItem,
      skills: editingItem.skills?.filter((s) => s !== skill),
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingItem) return;

    setUploadingImage(true);
    const { url, error } = await storageService.uploadFile(file, {
      folder: 'certifications',
      maxSizeMB: 5,
      allowedTypes: ['jpg', 'jpeg', 'png', 'webp', 'pdf'],
    });
    setUploadingImage(false);

    if (error || !url) {
      toast.error(error || 'Failed to upload certificate image.');
    } else {
      setEditingItem({ ...editingItem, certificateImageUrl: url });
      toast.success('Certificate image uploaded successfully!');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const newErrors: { [field: string]: string } = {};
    if (!editingItem.name.trim()) newErrors.name = 'Certification name is required.';
    if (!editingItem.issuer.trim()) newErrors.issuer = 'Issuing organization is required.';
    if (!editingItem.issueDate.trim()) newErrors.issueDate = 'Issue date is required.';
    if (editingItem.credentialUrl && !isValidUrl(editingItem.credentialUrl)) {
      newErrors.credentialUrl = 'Please provide a valid verification URL (https://...).';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fix the errors before saving.');
      return;
    }

    setSaveState('saving');

    try {
      const res = await certificationService.saveCertification(editingItem);
      if (res.success) {
        setSaveState('saved');
        toast.success(`Certification "${editingItem.name}" saved!`);
        setTimeout(() => {
          setSaveState('idle');
          setEditingItem(null);
          setIsCreating(false);
          onRefresh();
        }, 800);
      } else {
        setSaveState('idle');
        toast.error(res.error || 'Failed to save certification.');
      }
    } catch (err: any) {
      setSaveState('idle');
      toast.error(err.message || 'Error saving certification.');
    }
  };

  const confirmDelete = async () => {
    if (!deletingId) return;

    setActionLoading(true);
    try {
      const res = await certificationService.deleteCertification(deletingId);
      if (res.success) {
        toast.success('Certification deleted.');
        onRefresh();
      } else {
        toast.error(res.error || 'Failed to delete certification.');
      }
    } finally {
      setActionLoading(false);
      setDeletingId(null);
    }
  };

  const deletingTarget = certifications.find((c) => c.id === deletingId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight uppercase">
            Certifications &amp; Accreditations
          </h2>
          <p className="text-xs text-primary-dim font-mono mt-1">
            Manage verified credentials, industry certificates, and technical specializations
          </p>
        </div>

        {!editingItem && (
          <button
            onClick={startNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold text-xs tracking-wider uppercase transition-colors shadow-lg shadow-accent/20 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>+ ADD CERTIFICATION</span>
          </button>
        )}
      </div>

      {/* Editor Card / Form */}
      {editingItem && (
        <form onSubmit={handleSave} className="card-silver-beam bg-surface border border-accent/40 rounded-xl p-6 space-y-6 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h3 className="text-sm font-extrabold text-primary uppercase tracking-wider">
              {isCreating ? 'Add Certification' : `Edit: ${editingItem.name}`}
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
                Certification Name *
              </label>
              <input
                type="text"
                required
                value={editingItem.name}
                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                placeholder="e.g. Deep Learning Specialization"
                className={`w-full px-3.5 py-2 rounded-lg bg-surface-elevated border text-primary text-sm ${
                  errors.name ? 'border-red-500' : 'border-border'
                }`}
              />
              {errors.name && <span className="text-[11px] text-red-400 font-mono mt-1 block">{errors.name}</span>}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Issuing Organization *
              </label>
              <input
                type="text"
                required
                value={editingItem.issuer}
                onChange={(e) => setEditingItem({ ...editingItem, issuer: e.target.value })}
                placeholder="e.g. DeepLearning.AI / Coursera / AWS"
                className={`w-full px-3.5 py-2 rounded-lg bg-surface-elevated border text-primary text-sm ${
                  errors.issuer ? 'border-red-500' : 'border-border'
                }`}
              />
              {errors.issuer && <span className="text-[11px] text-red-400 font-mono mt-1 block">{errors.issuer}</span>}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Issue Date *
              </label>
              <input
                type="text"
                required
                value={editingItem.issueDate}
                onChange={(e) => setEditingItem({ ...editingItem, issueDate: e.target.value })}
                placeholder="e.g. 2023 or Nov 2023"
                className={`w-full px-3.5 py-2 rounded-lg bg-surface-elevated border text-primary text-sm font-mono ${
                  errors.issueDate ? 'border-red-500' : 'border-border'
                }`}
              />
              {errors.issueDate && <span className="text-[11px] text-red-400 font-mono mt-1 block">{errors.issueDate}</span>}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Expiry Date (Optional)
              </label>
              <input
                type="text"
                value={editingItem.expiryDate || ''}
                onChange={(e) => setEditingItem({ ...editingItem, expiryDate: e.target.value })}
                placeholder="e.g. Never / 2026"
                className="w-full px-3.5 py-2 rounded-lg bg-surface-elevated border border-border text-primary text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Credential ID / License Number
              </label>
              <input
                type="text"
                value={editingItem.credentialId || ''}
                onChange={(e) => setEditingItem({ ...editingItem, credentialId: e.target.value })}
                placeholder="e.g. DL-AI-88392"
                className="w-full px-3.5 py-2 rounded-lg bg-surface-elevated border border-border text-primary text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Verification / Credential URL
              </label>
              <input
                type="url"
                value={editingItem.credentialUrl || ''}
                onChange={(e) => setEditingItem({ ...editingItem, credentialUrl: e.target.value })}
                placeholder="https://coursera.org/verify/..."
                className={`w-full px-3.5 py-2 rounded-lg bg-surface-elevated border text-primary text-sm font-mono ${
                  errors.credentialUrl ? 'border-red-500' : 'border-border'
                }`}
              />
              {errors.credentialUrl && <span className="text-[11px] text-red-400 font-mono mt-1 block">{errors.credentialUrl}</span>}
            </div>

            {/* Certificate Image Asset */}
            <div className="md:col-span-2 space-y-2">
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase">
                Certificate Preview Image / Asset (Shown below Title)
              </label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <label className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 border border-border text-xs font-mono text-primary hover:text-primary cursor-pointer touch-manipulation select-none transition-colors">
                  <Upload className="w-3.5 h-3.5 text-accent-light" />
                  <span>{uploadingImage ? 'Uploading...' : 'Upload Certificate File'}</span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    disabled={uploadingImage}
                    onChange={handleImageUpload}
                    className="sr-only"
                  />
                </label>
                <input
                  type="url"
                  value={editingItem.certificateImageUrl || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, certificateImageUrl: e.target.value })}
                  placeholder="Or enter direct image URL (https://...)"
                  className="flex-1 w-full px-3.5 py-2 rounded-lg bg-surface-elevated border border-border text-xs font-mono text-primary"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Description / Curriculum Highlights
              </label>
              <textarea
                rows={3}
                value={editingItem.description || ''}
                onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                placeholder="Comprehensive coverage of neural architectures, transformer mechanisms..."
                className="w-full px-3.5 py-2 rounded-lg bg-surface-elevated border border-border text-primary text-sm leading-relaxed"
              />
            </div>

            {/* Skills Tags */}
            <div className="md:col-span-2 space-y-3">
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase">
                Associated Skills &amp; Technologies
              </label>
              <div className="flex flex-wrap gap-2">
                {editingItem.skills?.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-surface text-xs font-mono text-primary border border-border"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="text-primary-dim hover:text-red-400"
                      aria-label={`Remove ${skill}`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 max-w-sm">
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  placeholder="Add skill tag..."
                  className="flex-1 px-3 py-1.5 rounded bg-surface-elevated border border-border text-xs font-mono text-primary"
                />
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="px-3 py-1.5 rounded bg-surface-elevated hover:bg-border text-xs font-mono font-semibold text-primary border border-border"
                >
                  + Add
                </button>
              </div>
            </div>

            {/* Featured Checkbox */}
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingItem.featured ?? false}
                  onChange={(e) => setEditingItem({ ...editingItem, featured: e.target.checked })}
                  className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
                />
                <span className="text-xs font-mono font-semibold text-primary uppercase">
                  Featured Certification
                </span>
              </label>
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
              className={`min-w-[140px] px-6 py-2 rounded text-primary text-xs font-mono font-bold tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-2 ${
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
                <span>SAVE CERTIFICATION</span>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Certifications List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {certifications.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-surface border border-border rounded-xl space-y-2">
            <Award className="w-8 h-8 text-primary-dim mx-auto" />
            <h3 className="text-sm font-bold text-primary uppercase">No Certifications Recorded Yet</h3>
            <p className="text-xs text-primary-dim font-mono">
              Click "+ Add Certification" to record your credentials.
            </p>
          </div>
        ) : (
          certifications.map((cert) => (
            <div
              key={cert.id}
              className="card-silver-beam bg-surface border border-border rounded-xl p-6 flex flex-col justify-between transition-colors space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-400 uppercase">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{cert.issuer}</span>
                  </span>
                  <span className="text-xs font-mono text-primary-dim">
                    {cert.issueDate}
                  </span>
                </div>

                <h3 className="text-base font-bold text-primary">
                  {cert.name}
                </h3>

                {cert.certificateImageUrl && (
                  <div className="aspect-[16/10] rounded-lg overflow-hidden border border-border bg-surface-elevated">
                    <img
                      src={cert.certificateImageUrl}
                      alt={cert.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                {cert.description && (
                  <p className="text-xs text-primary-muted line-clamp-3 leading-relaxed">
                    {cert.description}
                  </p>
                )}

                {cert.skills && cert.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {cert.skills.map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 text-[10px] font-mono bg-surface-elevated text-primary-dim rounded border border-border"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-border/60 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded bg-surface-elevated hover:bg-border text-primary-muted hover:text-primary transition-colors"
                      title="Test Credential URL"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {cert.featured && (
                    <span className="p-1 rounded text-amber-300" title="Featured on website">
                      <Star className="w-3.5 h-3.5 fill-amber-300" />
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditingItem(cert);
                      setIsCreating(false);
                      setErrors({});
                    }}
                    className="p-1.5 rounded bg-surface-elevated hover:bg-border text-primary-muted hover:text-primary transition-colors"
                    title="Edit Certification"
                    aria-label={`Edit ${cert.name}`}
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeletingId(cert.id)}
                    className="p-1.5 rounded bg-red-950/50 hover:bg-red-950/50 text-red-400 transition-colors"
                    title="Delete Certification"
                    aria-label={`Delete ${cert.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deletingId}
        title={`Delete "${deletingTarget?.name}"?`}
        message={`Are you sure you want to permanently delete this certification credential issued by ${deletingTarget?.issuer}? This action cannot be undone.`}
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
