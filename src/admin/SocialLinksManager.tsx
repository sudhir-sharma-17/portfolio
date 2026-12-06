import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Share2, Check, ExternalLink } from 'lucide-react';
import { SocialLink } from '../types/portfolio';
import { socialLinkService } from '../services/socialLinkService';
import { isValidUrl } from '../services/validation';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useToast } from '../components/common/Toast';

interface SocialLinksManagerProps {
  links: SocialLink[];
  onRefresh: () => void;
}

export const SocialLinksManager: React.FC<SocialLinksManagerProps> = ({
  links,
  onRefresh,
}) => {
  const toast = useToast();
  const [editingItem, setEditingItem] = useState<SocialLink | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const [errors, setErrors] = useState<{ [field: string]: string }>({});

  const startNew = () => {
    setEditingItem({
      id: `social-${Date.now()}`,
      name: 'GitHub',
      url: 'https://github.com/',
      icon: 'github',
      handle: '@username',
      displayOrder: links.length + 1,
    });
    setIsCreating(true);
    setErrors({});
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const newErrors: { [field: string]: string } = {};
    if (!editingItem.name.trim()) newErrors.name = 'Platform name is required.';
    if (!editingItem.url.trim()) {
      newErrors.url = 'URL is required.';
    } else if (!isValidUrl(editingItem.url)) {
      newErrors.url = 'Please enter a valid URL (e.g. https://... or mailto:...).';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error('Please fix the errors before saving.');
      return;
    }

    setSaveState('saving');

    try {
      const res = await socialLinkService.saveSocialLink(editingItem);
      if (res.success) {
        setSaveState('saved');
        toast.success(`Social link "${editingItem.name}" saved!`);
        setTimeout(() => {
          setSaveState('idle');
          setEditingItem(null);
          setIsCreating(false);
          onRefresh();
        }, 800);
      } else {
        setSaveState('idle');
        toast.error(res.error || 'Failed to save social link.');
      }
    } catch (err: any) {
      setSaveState('idle');
      toast.error(err.message || 'Error saving link.');
    }
  };

  const confirmDelete = async () => {
    if (!deletingId) return;

    setActionLoading(true);
    try {
      const res = await socialLinkService.deleteSocialLink(deletingId);
      if (res.success) {
        toast.success('Social link deleted.');
        onRefresh();
      } else {
        toast.error(res.error || 'Failed to delete link.');
      }
    } finally {
      setActionLoading(false);
      setDeletingId(null);
    }
  };

  const deletingTarget = links.find((l) => l.id === deletingId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight uppercase">
            Social &amp; Contact Links
          </h2>
          <p className="text-xs text-primary-dim font-mono mt-1">
            Configure external profiles, developer handles, and public reachout destinations
          </p>
        </div>

        {!editingItem && (
          <button
            onClick={startNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold text-xs tracking-wider uppercase transition-colors shadow-lg shadow-accent/20 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>+ ADD SOCIAL LINK</span>
          </button>
        )}
      </div>

      {/* Editor */}
      {editingItem && (
        <form onSubmit={handleSave} className="card-silver-beam bg-surface border border-accent/40 rounded-xl p-6 space-y-6 animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h3 className="text-sm font-extrabold text-primary uppercase tracking-wider">
              {isCreating ? 'Add Social Link' : `Edit: ${editingItem.name}`}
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
                Platform Name *
              </label>
              <input
                type="text"
                required
                value={editingItem.name}
                onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                placeholder="e.g. GitHub, LinkedIn, Twitter / X"
                className={`w-full px-3.5 py-2 rounded-lg bg-surface-elevated border text-primary text-sm ${
                  errors.name ? 'border-red-500' : 'border-border'
                }`}
              />
              {errors.name && <span className="text-[11px] text-red-400 font-mono mt-1 block">{errors.name}</span>}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Icon Type
              </label>
              <select
                value={editingItem.icon}
                onChange={(e) => setEditingItem({ ...editingItem, icon: e.target.value as any })}
                className="w-full px-3.5 py-2 rounded-lg bg-surface-elevated border border-border text-primary text-sm font-mono"
              >
                <option value="github">GitHub</option>
                <option value="linkedin">LinkedIn</option>
                <option value="email">Email</option>
                <option value="twitter">Twitter / X</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Destination URL *
              </label>
              <input
                type="text"
                required
                value={editingItem.url}
                onChange={(e) => setEditingItem({ ...editingItem, url: e.target.value })}
                placeholder="https://... or mailto:..."
                className={`w-full px-3.5 py-2 rounded-lg bg-surface-elevated border text-primary text-sm font-mono ${
                  errors.url ? 'border-red-500' : 'border-border'
                }`}
              />
              {errors.url && <span className="text-[11px] text-red-400 font-mono mt-1 block">{errors.url}</span>}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Handle / Display Label
              </label>
              <input
                type="text"
                value={editingItem.handle || ''}
                onChange={(e) => setEditingItem({ ...editingItem, handle: e.target.value })}
                placeholder="e.g. @sudhir-sharma"
                className="w-full px-3.5 py-2 rounded-lg bg-surface-elevated border border-border text-primary text-sm font-mono"
              />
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
                <span>SAVE LINK</span>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Social Links List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {links.map((link) => (
          <div
            key={link.id}
            className="card-silver-beam bg-surface border border-border rounded-xl p-5 flex flex-col justify-between transition-colors"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-primary uppercase flex items-center gap-2">
                  <Share2 className="w-3.5 h-3.5 text-accent-light" />
                  <span>{link.name}</span>
                </span>
                <span className="text-[10px] font-mono text-primary-dim uppercase px-2 py-0.5 rounded bg-surface-elevated border border-border">
                  {link.icon}
                </span>
              </div>

              <p className="text-xs font-mono text-accent-light truncate">
                {link.handle || link.name}
              </p>
              <p className="text-[11px] text-primary-muted font-mono truncate">
                {link.url}
              </p>
            </div>

            <div className="flex items-center justify-between pt-4 mt-3 border-t border-border/60">
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-mono text-primary-dim hover:text-primary flex items-center gap-1"
                aria-label={`Test link for ${link.name}`}
              >
                <span>Test Link</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setEditingItem(link);
                    setIsCreating(false);
                    setErrors({});
                  }}
                  className="p-1.5 rounded bg-surface-elevated hover:bg-border text-primary-muted hover:text-primary"
                  title="Edit link"
                  aria-label={`Edit ${link.name}`}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setDeletingId(link.id)}
                  className="p-1.5 rounded bg-red-950/50 hover:bg-red-950/50 text-red-400"
                  title="Delete link"
                  aria-label={`Delete ${link.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!deletingId}
        title={`Delete "${deletingTarget?.name}"?`}
        message={`Are you sure you want to delete this social link to ${deletingTarget?.url}?`}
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
