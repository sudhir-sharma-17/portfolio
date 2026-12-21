import React, { useState, useEffect } from 'react';
import {
  User,
  Mail,
  MapPin,
  Github,
  Linkedin,
  Upload,
  FileText,
  Check,
  ExternalLink,
  Phone,
  MessageCircle,
  Plus,
  Trash2,
  Lock,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Profile, AboutHighlight } from '../types/portfolio';
import { profileService } from '../services/profileService';
import { storageService } from '../services/storageService';
import { authService, isSupabaseConfigured } from '../services/supabase';
import { validateProfileForm } from '../services/validation';
import { useToast } from '../components/common/Toast';
import { ConfirmModal } from '../components/common/ConfirmModal';

interface ProfileEditorProps {
  initialProfile: Profile;
  onProfileUpdated: (updated: Profile) => void;
  onOpenVisualEditor?: () => void;
}

export const ProfileEditor: React.FC<ProfileEditorProps> = ({
  initialProfile,
  onProfileUpdated,
  onOpenVisualEditor,
}) => {
  const toast = useToast();
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [initialSnapshot] = useState<string>(JSON.stringify(initialProfile));
  const [isDirty, setIsDirty] = useState(false);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);

  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingHeroImage, setUploadingHeroImage] = useState(false);
  const [newHeadlineSentence, setNewHeadlineSentence] = useState('');
  const [uploadingResume, setUploadingResume] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ [field: string]: string }>({});

  // CMS Password change state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError(null);

    if (!isSupabaseConfigured()) {
      setPasswordError('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to change the password.');
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError('Password must be at least 8 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }

    setUpdatingPassword(true);
    try {
      const { error } = await authService.updatePassword(newPassword);
      if (error) {
        setPasswordError(error.message || 'Failed to update password.');
        toast.error(error.message || 'Failed to update password.');
      } else {
        setNewPassword('');
        setConfirmPassword('');
        toast.success('CMS password updated successfully!');
      }
    } catch (err: any) {
      const msg = err?.message || 'An unexpected error occurred while updating password.';
      setPasswordError(msg);
      toast.error(msg);
    } finally {
      setUpdatingPassword(false);
    }
  };

  useEffect(() => {
    setIsDirty(JSON.stringify(profile) !== initialSnapshot);
  }, [profile, initialSnapshot]);

  const handleChange = (field: keyof Profile, value: string | number | boolean) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);

    const { url, error } = await storageService.uploadFile(file, {
      folder: 'profile',
      maxSizeMB: 5,
      allowedTypes: ['jpg', 'jpeg', 'png', 'webp'],
    });

    setUploadingAvatar(false);

    if (error || !url) {
      toast.error(error || 'Failed to upload profile image.');
    } else {
      handleChange('profileImageUrl', url);
      toast.success('Profile avatar uploaded successfully!');
    }
  };

  const handleRemoveAvatar = () => {
    handleChange('profileImageUrl', '');
    toast.info('Profile avatar removed.');
  };

  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingHeroImage(true);

    const { url, error } = await storageService.uploadFile(file, {
      folder: 'profile',
      maxSizeMB: 5,
      allowedTypes: ['png', 'webp', 'jpg', 'jpeg'],
    });

    setUploadingHeroImage(false);

    if (error || !url) {
      toast.error(error || 'Failed to upload hero photo.');
    } else {
      handleChange('heroImageUrl', url);
      toast.success('Hero photo uploaded successfully!');
    }
  };

  const handleRemoveHeroImage = () => {
    handleChange('heroImageUrl', '');
    toast.info('Hero photo removed.');
  };

  const handleStripSolidBackground = async () => {
    if (!profile.heroImageUrl) return;
    setUploadingHeroImage(true);
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Could not load image for background removal.'));
        img.src = profile.heroImageUrl!;
      });

      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context unavailable');

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const { data, width, height } = imageData;

      // Sample top-left pixel as background color
      const bgR = data[0];
      const bgG = data[1];
      const bgB = data[2];
      const bgA = data[3];

      if (bgA === 0) {
        toast.info('Image already has a transparent background.');
        setUploadingHeroImage(false);
        return;
      }

      const tolerance = 38;
      const visited = new Uint8Array(width * height);
      const queue: number[] = [];

      const enqueueIfMatch = (x: number, y: number) => {
        const idx = y * width + x;
        if (visited[idx]) return;
        const p = idx * 4;
        const dist = Math.abs(data[p] - bgR) + Math.abs(data[p + 1] - bgG) + Math.abs(data[p + 2] - bgB);
        if (dist <= tolerance * 3) {
          visited[idx] = 1;
          queue.push(idx);
        }
      };

      // Seed flood fill from all 4 edges
      for (let x = 0; x < width; x++) {
        enqueueIfMatch(x, 0);
        enqueueIfMatch(x, height - 1);
      }
      for (let y = 0; y < height; y++) {
        enqueueIfMatch(0, y);
        enqueueIfMatch(width - 1, y);
      }

      let head = 0;
      while (head < queue.length) {
        const idx = queue[head++];
        data[idx * 4 + 3] = 0;
        const x = idx % width;
        const y = (idx - x) / width;
        if (x > 0) enqueueIfMatch(x - 1, y);
        if (x < width - 1) enqueueIfMatch(x + 1, y);
        if (y > 0) enqueueIfMatch(x, y - 1);
        if (y < height - 1) enqueueIfMatch(x, y + 1);
      }

      ctx.putImageData(imageData, 0, 0);
      const pngDataUrl = canvas.toDataURL('image/png');
      handleChange('heroImageUrl', pngDataUrl);
      toast.success('Solid background removed!');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to remove background (try uploading a local PNG file).');
    } finally {
      setUploadingHeroImage(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingResume(true);

    const { url, error } = await storageService.uploadFile(file, {
      folder: 'resume',
      maxSizeMB: 10,
      allowedTypes: ['pdf'],
    });

    setUploadingResume(false);

    if (error || !url) {
      toast.error(error || 'Failed to upload resume PDF.');
    } else {
      handleChange('resumeUrl', url);
      toast.success('Resume PDF uploaded successfully!');
    }
  };

  const handleRemoveResume = () => {
    handleChange('resumeUrl', '');
    toast.info('Resume document reference removed.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validateProfileForm(profile);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      toast.error('Please fix the profile validation errors.');
      return;
    }

    setSaveState('saving');

    try {
      const result = await profileService.updateProfile(profile);
      if (result.success) {
        setSaveState('saved');
        setIsDirty(false);
        toast.success('Profile updated and synchronized to Supabase!');
        onProfileUpdated(profile);

        setTimeout(() => {
          setSaveState('idle');
        }, 2000);
      } else {
        setSaveState('idle');
        toast.error(result.error || 'Failed to update profile.');
      }
    } catch (err: any) {
      setSaveState('idle');
      toast.error(err.message || 'An error occurred while saving.');
    }
  };

  const handleReset = () => {
    if (isDirty) {
      setShowUnsavedModal(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight uppercase">
              Edit Portfolio Profile
            </h2>
            {isDirty && (
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" title="Unsaved changes" />
            )}
          </div>
          <p className="text-xs text-primary-dim font-mono mt-1">
            Configure primary bio, hero headlines, resume document, and contact links
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isDirty && (
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 rounded-lg bg-surface border border-border text-xs font-mono text-primary-muted hover:text-primary"
            >
              DISCARD CHANGES
            </button>
          )}

          <button
            type="button"
            onClick={handleSubmit}
            disabled={saveState === 'saving'}
            className={`min-w-[140px] px-6 py-2.5 rounded-lg font-semibold text-xs font-mono tracking-wider uppercase transition-all shadow-lg flex items-center justify-center gap-2 ${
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
              <span>SAVE CHANGES</span>
            )}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Identity Grid */}
        <div className="card-silver-beam bg-surface border border-border rounded-xl p-6 space-y-6">
          <h3 className="text-xs font-mono font-semibold tracking-widest text-accent-light uppercase">
            01 / PERSONAL IDENTITY &amp; HERO
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={profile.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-sm ${
                  fieldErrors.name ? 'border-red-500' : 'border-border focus:border-accent'
                }`}
              />
              {fieldErrors.name && (
                <span className="text-[11px] text-red-400 font-mono mt-1 block">
                  {fieldErrors.name}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Hero Headline *
              </label>
              <input
                type="text"
                required
                value={profile.headline}
                onChange={(e) => handleChange('headline', e.target.value)}
                placeholder="e.g. AI & SOFTWARE DEVELOPER"
                className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-sm ${
                  fieldErrors.headline ? 'border-red-500' : 'border-border focus:border-accent'
                }`}
              />
              {fieldErrors.headline && (
                <span className="text-[11px] text-red-400 font-mono mt-1 block">
                  {fieldErrors.headline}
                </span>
              )}
            </div>

            {/* Rotating Hero Headlines (Typewriter + Backspace) */}
            <div className="md:col-span-2 p-4 rounded-xl bg-surface-elevated border border-border space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-mono font-medium text-primary uppercase tracking-wider">
                  Rotating Hero Headlines (Typewriter &amp; Backspace Effect)
                </label>
                <span className="text-[10px] font-mono text-primary-dim">
                  Cycles automatically on Home screen
                </span>
              </div>

              <div className="space-y-2">
                {(profile.heroHeadlines && profile.heroHeadlines.length > 0
                  ? profile.heroHeadlines
                  : [
                      profile.headline || 'AI & Software Developer',
                      'AI & Software Engineer',
                      'Open Source Contributor',
                      'Backend Integration',
                    ]
                ).map((sentence, idx, arr) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={sentence}
                      onChange={(e) => {
                        const next = [...arr];
                        next[idx] = e.target.value;
                        setProfile((prev) => ({ ...prev, heroHeadlines: next }));
                      }}
                      className="flex-1 px-3 py-2 rounded-lg bg-surface border border-border focus:border-accent text-xs font-mono text-primary uppercase outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = arr.filter((_, i) => i !== idx);
                        setProfile((prev) => ({ ...prev, heroHeadlines: next }));
                      }}
                      disabled={arr.length <= 1}
                      title="Remove sentence"
                      className="p-2 rounded-lg bg-surface border border-border text-primary-dim hover:text-rose-400 disabled:opacity-30 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newHeadlineSentence}
                  onChange={(e) => setNewHeadlineSentence(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = newHeadlineSentence.trim();
                      if (!val) return;
                      const base =
                        profile.heroHeadlines && profile.heroHeadlines.length > 0
                          ? profile.heroHeadlines
                          : [
                              profile.headline || 'AI & Software Developer',
                              'AI & Software Engineer',
                              'Open Source Contributor',
                              'Backend Integration',
                            ];
                      setProfile((prev) => ({ ...prev, heroHeadlines: [...base, val] }));
                      setNewHeadlineSentence('');
                    }
                  }}
                  placeholder="Add new sentence (e.g. Cloud Architect, ML Researcher)..."
                  className="flex-1 px-3 py-2 rounded-lg bg-surface border border-border focus:border-accent text-xs font-mono text-primary placeholder:text-primary-dim outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const val = newHeadlineSentence.trim();
                    if (!val) return;
                    const base =
                      profile.heroHeadlines && profile.heroHeadlines.length > 0
                        ? profile.heroHeadlines
                        : [
                            profile.headline || 'AI & Software Developer',
                            'AI & Software Engineer',
                            'Open Source Contributor',
                            'Backend Integration',
                          ];
                    setProfile((prev) => ({ ...prev, heroHeadlines: [...base, val] }));
                    setNewHeadlineSentence('');
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-mono font-semibold uppercase transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Navbar Subtitle / Tag
              </label>
              <input
                type="text"
                value={profile.navSubtitle || ''}
                onChange={(e) => handleChange('navSubtitle', e.target.value)}
                placeholder="e.g. AI DEV"
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-primary text-sm font-mono uppercase"
              />
              <span className="text-[11px] text-primary-dim font-mono mt-1 block">
                Displayed under your name in the top navbar logo (e.g. AI DEV)
              </span>
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Supporting Headline Text
              </label>
              <input
                type="text"
                value={profile.supportingText || ''}
                onChange={(e) => handleChange('supportingText', e.target.value)}
                placeholder="Building intelligent software and practical technology solutions..."
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-primary text-sm font-sans"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Full Biography (About Me) *
              </label>
              <textarea
                required
                rows={4}
                value={profile.bio}
                onChange={(e) => handleChange('bio', e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-sm font-sans leading-relaxed ${
                  fieldErrors.bio ? 'border-red-500' : 'border-border focus:border-accent'
                }`}
              />
              {fieldErrors.bio && (
                <span className="text-[11px] text-red-400 font-mono mt-1 block">
                  {fieldErrors.bio}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Current Location *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary-dim">
                  <MapPin className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  required
                  value={profile.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-sm ${
                    fieldErrors.location ? 'border-red-500' : 'border-border focus:border-accent'
                  }`}
                />
              </div>
              {fieldErrors.location && (
                <span className="text-[11px] text-red-400 font-mono mt-1 block">
                  {fieldErrors.location}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Availability Status Tag
              </label>
              <input
                type="text"
                value={profile.status}
                onChange={(e) => handleChange('status', e.target.value)}
                placeholder="Available for high-impact roles & collaborations"
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-primary text-sm font-sans"
              />
            </div>

            <div className="md:col-span-2 p-4 rounded-xl bg-[#0D0D0F] border border-border space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-mono font-semibold text-primary uppercase tracking-wider">
                    Contact Section Availability Box
                  </div>
                  <div className="text-[11px] text-primary-dim mt-0.5">
                    Toggle your live availability status and customize the note shown in the Contact section.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleChange('isAvailable', !(profile.isAvailable ?? true))}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-semibold transition-colors ${
                    (profile.isAvailable ?? true)
                      ? 'bg-emerald-950/50 border-emerald-700/60 text-emerald-300'
                      : 'bg-zinc-900 border-border text-zinc-400'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      (profile.isAvailable ?? true) ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                  />
                  <span>{(profile.isAvailable ?? true) ? 'AVAILABLE (ON)' : 'UNAVAILABLE (OFF)'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono text-primary-muted mb-1.5 uppercase">
                    Status Pill Text
                  </label>
                  <input
                    type="text"
                    value={profile.availabilityBadge ?? ''}
                    onChange={(e) => handleChange('availabilityBadge', e.target.value)}
                    placeholder={
                      (profile.isAvailable ?? true)
                        ? 'Open to opportunities'
                        : 'Currently unavailable'
                    }
                    className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border focus:border-accent text-primary text-xs font-sans"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-primary-muted mb-1.5 uppercase">
                    Availability Note
                  </label>
                  <textarea
                    rows={2}
                    value={
                      profile.availabilityNote ??
                      "I'm currently available for freelance work and full-time positions. If you need help with a project, feel free to reach out!"
                    }
                    onChange={(e) => handleChange('availabilityNote', e.target.value)}
                    placeholder="I'm currently available for freelance work and full-time positions..."
                    className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border focus:border-accent text-primary text-xs font-sans resize-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Media & Documents (Supabase Storage) */}
        <div className="card-silver-beam bg-surface border border-border rounded-xl p-6 space-y-6">
          <h3 className="text-xs font-mono font-semibold tracking-widest text-accent-light uppercase">
            02 / MEDIA ASSETS &amp; RESUME (SUPABASE STORAGE)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Profile Avatar */}
            <div className="space-y-3">
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase">
                Profile Avatar
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                {profile.profileImageUrl ? (
                  <img
                    src={profile.profileImageUrl}
                    alt="Profile Avatar"
                    className="w-16 h-16 rounded-xl object-cover border border-border flex-shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-surface-elevated border border-dashed border-border flex items-center justify-center text-primary-dim flex-shrink-0">
                    <User className="w-6 h-6" />
                  </div>
                )}

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="relative inline-flex items-center gap-2 px-3 py-2 sm:py-1.5 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 border border-border text-xs font-mono text-primary hover:text-primary cursor-pointer touch-manipulation select-none transition-colors">
                      <Upload className="w-3.5 h-3.5 text-accent-light" />
                      <span>{uploadingAvatar ? 'Uploading...' : profile.profileImageUrl ? 'Replace Photo' : 'Upload Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingAvatar}
                        onChange={handleAvatarUpload}
                        className="sr-only"
                      />
                    </label>

                    {profile.profileImageUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        className="px-2.5 py-1.5 rounded bg-red-950/50 hover:bg-red-950/50 border border-red-800/50 text-red-400 text-xs font-mono transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <input
                    type="url"
                    value={profile.profileImageUrl || ''}
                    onChange={(e) => handleChange('profileImageUrl', e.target.value)}
                    placeholder="Or enter direct image URL"
                    className="w-full px-3 py-1.5 rounded bg-surface-elevated border border-border text-xs font-mono text-primary-muted"
                  />
                </div>
              </div>
            </div>

            {/* Hero Cutout Photo (No Background) */}
            <div className="space-y-3 md:col-span-2 pt-2 border-t border-border/60">
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase">
                Home Screen Photo (Transparent PNG / No Background)
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                {profile.heroImageUrl ? (
                  <img
                    src={profile.heroImageUrl}
                    alt="Home Screen Photo"
                    className="w-16 h-16 object-contain flex-shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-surface-elevated border border-dashed border-border flex items-center justify-center text-primary-dim flex-shrink-0">
                    <User className="w-6 h-6" />
                  </div>
                )}

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="relative inline-flex items-center gap-2 px-3 py-2 sm:py-1.5 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 border border-border text-xs font-mono text-primary hover:text-primary cursor-pointer touch-manipulation select-none transition-colors">
                      <Upload className="w-3.5 h-3.5 text-accent-light" />
                      <span>
                        {uploadingHeroImage
                          ? 'Uploading...'
                          : profile.heroImageUrl
                            ? 'Replace Photo'
                            : 'Upload Photo (PNG)'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingHeroImage}
                        onChange={handleHeroImageUpload}
                        className="sr-only"
                      />
                    </label>

                    {profile.heroImageUrl && (
                      <>
                        <button
                          type="button"
                          onClick={handleStripSolidBackground}
                          disabled={uploadingHeroImage}
                          className="px-2.5 py-1.5 rounded bg-surface-elevated hover:bg-border border border-border text-primary text-xs font-mono transition-colors"
                        >
                          Remove Solid BG
                        </button>
                        <button
                          type="button"
                          onClick={handleRemoveHeroImage}
                          className="px-2.5 py-1.5 rounded bg-red-950/50 hover:bg-red-900/50 border border-red-800/50 text-red-600 text-xs font-mono transition-colors"
                        >
                          Remove
                        </button>
                      </>
                    )}
                  </div>

                  <input
                    type="text"
                    value={profile.heroImageUrl || ''}
                    onChange={(e) => handleChange('heroImageUrl', e.target.value)}
                    placeholder="Or paste transparent PNG image URL (renders with no background)"
                    className="w-full px-3 py-1.5 rounded bg-surface-elevated border border-border text-xs font-mono text-primary-muted"
                  />
                </div>
              </div>

              {profile.heroImageUrl && (
                <div className="p-4 rounded-xl bg-surface-elevated border border-border space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-semibold text-primary uppercase tracking-wider">
                      Home Screen Size &amp; Position
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setProfile((prev) => ({
                          ...prev,
                          heroImageSize: 280,
                          heroImageWidth: 0,
                          heroImageOffsetX: 0,
                          heroImageOffsetY: 0,
                          heroImageFade: 62,
                          heroContentOffsetX: 0,
                          heroContentOffsetY: 0,
                          heroContentScale: 100,
                        }));
                      }}
                      className="text-[11px] font-mono text-primary-dim hover:text-primary underline"
                    >
                      Reset Defaults
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-primary-muted mb-1">
                        <span>Photo Size (Height)</span>
                        <span className="text-primary font-semibold">{profile.heroImageSize ?? 280}px</span>
                      </div>
                      <input
                        type="range"
                        min={120}
                        max={720}
                        step={4}
                        value={profile.heroImageSize ?? 280}
                        onChange={(e) => handleChange('heroImageSize', Number(e.target.value))}
                        className="w-full accent-accent cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-primary-muted mb-1">
                        <span>Bottom Fade Start</span>
                        <span className="text-primary font-semibold">{profile.heroImageFade ?? 62}%</span>
                      </div>
                      <input
                        type="range"
                        min={35}
                        max={100}
                        step={1}
                        value={profile.heroImageFade ?? 62}
                        onChange={(e) => handleChange('heroImageFade', Number(e.target.value))}
                        className="w-full accent-accent cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-primary-muted mb-1">
                        <span>Photo Horizontal (X)</span>
                        <span className="text-primary font-semibold">{profile.heroImageOffsetX ?? 0}px</span>
                      </div>
                      <input
                        type="range"
                        min={-500}
                        max={500}
                        step={4}
                        value={profile.heroImageOffsetX ?? 0}
                        onChange={(e) => handleChange('heroImageOffsetX', Number(e.target.value))}
                        className="w-full accent-accent cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-primary-muted mb-1">
                        <span>Photo Vertical (Y)</span>
                        <span className="text-primary font-semibold">{profile.heroImageOffsetY ?? 0}px</span>
                      </div>
                      <input
                        type="range"
                        min={-300}
                        max={300}
                        step={4}
                        value={profile.heroImageOffsetY ?? 0}
                        onChange={(e) => handleChange('heroImageOffsetY', Number(e.target.value))}
                        className="w-full accent-accent cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-primary-muted mb-1">
                        <span>Center Content (Left / Right)</span>
                        <span className="text-primary font-semibold">{profile.heroContentOffsetX ?? 0}px</span>
                      </div>
                      <input
                        type="range"
                        min={-500}
                        max={500}
                        step={4}
                        value={profile.heroContentOffsetX ?? 0}
                        onChange={(e) => handleChange('heroContentOffsetX', Number(e.target.value))}
                        className="w-full accent-accent cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono text-primary-muted mb-1">
                        <span>Center Content (Up / Down)</span>
                        <span className="text-primary font-semibold">{profile.heroContentOffsetY ?? 0}px</span>
                      </div>
                      <input
                        type="range"
                        min={-300}
                        max={300}
                        step={4}
                        value={profile.heroContentOffsetY ?? 0}
                        onChange={(e) => handleChange('heroContentOffsetY', Number(e.target.value))}
                        className="w-full accent-accent cursor-pointer"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <div className="flex justify-between text-[11px] font-mono text-primary-muted mb-1">
                        <span>Center Content Size</span>
                        <span className="text-primary font-semibold">{profile.heroContentScale ?? 100}%</span>
                      </div>
                      <input
                        type="range"
                        min={60}
                        max={130}
                        step={2}
                        value={profile.heroContentScale ?? 100}
                        onChange={(e) => handleChange('heroContentScale', Number(e.target.value))}
                        className="w-full accent-accent cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Open Real Main Home Page Visual Editor */}
                  {onOpenVisualEditor && (
                    <div className="pt-2 border-t border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-[11px] font-mono text-primary-muted">
                        Want to adjust photo &amp; center content directly on the live Home screen?
                      </p>
                      <button
                        type="button"
                        onClick={async () => {
                          const res = await profileService.updateProfile(profile);
                          if (res.success) {
                            onProfileUpdated(profile);
                            setIsDirty(false);
                            onOpenVisualEditor();
                          } else {
                            toast.error(res.error || 'Failed to save profile before opening editor');
                          }
                        }}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-mono font-semibold uppercase tracking-wider transition-colors shadow-sm flex-shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Edit on Main Home Page</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Web Background Animation Toggles (Website & Phone separately) */}
              <div className="p-4 rounded-xl bg-surface-elevated border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="block text-xs font-mono font-medium text-primary uppercase">
                    Background Web Animation
                  </span>
                  <span className="block text-[11px] font-mono text-primary-dim mt-0.5">
                    Turn the animated node-web background ON or OFF separately for Website (Desktop) and Phone (Mobile).
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => handleChange('showWebAnimation', profile.showWebAnimation === false ? true : false)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-mono transition-all flex items-center gap-1.5 touch-manipulation ${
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
                      Website: {profile.showWebAnimation !== false ? 'ON' : 'OFF'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleChange('showWebAnimationMobile', profile.showWebAnimationMobile === false ? true : false)
                    }
                    className={`px-3 py-1.5 rounded-lg border text-xs font-mono transition-all flex items-center gap-1.5 touch-manipulation ${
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
                      Phone: {profile.showWebAnimationMobile !== false ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Resume Document */}
            <div className="space-y-3">
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase">
                Resume PDF Document
              </label>
              <div className="p-4 rounded-xl bg-surface-elevated border border-border space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-accent-light" />
                    <span className="text-xs font-mono text-primary truncate max-w-[160px]">
                      {profile.resumeUrl ? 'Resume Linked' : 'No Resume Attached'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {profile.resumeUrl && (
                      <a
                        href={profile.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 text-primary-dim hover:text-primary"
                        title="View current PDF"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}

                    <label className="relative inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 rounded bg-surface hover:bg-surface/80 border border-border text-xs font-mono text-primary hover:text-primary cursor-pointer touch-manipulation select-none transition-colors">
                      <Upload className="w-3 h-3 text-accent-light" />
                      <span>{uploadingResume ? 'Uploading...' : profile.resumeUrl ? 'Replace PDF' : 'Upload PDF'}</span>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        disabled={uploadingResume}
                        onChange={handleResumeUpload}
                        className="sr-only"
                      />
                    </label>

                    {profile.resumeUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveResume}
                        className="px-2.5 py-1.5 rounded bg-red-950/50 hover:bg-red-950/50 border border-red-800/50 text-red-400 text-xs font-mono transition-colors"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                <input
                  type="url"
                  value={profile.resumeUrl || ''}
                  onChange={(e) => handleChange('resumeUrl', e.target.value)}
                  placeholder="https://.../resume.pdf"
                  className="w-full px-3 py-1.5 rounded bg-surface border border-border text-xs font-mono text-primary-muted"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Contact & Social Handles */}
        <div className="card-silver-beam bg-surface border border-border rounded-xl p-6 space-y-6">
          <h3 className="text-xs font-mono font-semibold tracking-widest text-accent-light uppercase">
            03 / CONTACT &amp; ONLINE PROFILES
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Public Email Address *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary-dim">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  required
                  value={profile.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-sm font-mono ${
                    fieldErrors.email ? 'border-red-500' : 'border-border focus:border-accent'
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <span className="text-[11px] text-red-400 font-mono mt-1 block">
                  {fieldErrors.email}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Direct Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary-dim">
                  <Phone className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={profile.phone || ''}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-primary text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                WhatsApp Number / Link
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-emerald-400">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={profile.whatsapp || ''}
                  onChange={(e) => handleChange('whatsapp', e.target.value)}
                  placeholder="+919876543210 or wa.me/..."
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-emerald-500/60 text-primary text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                GitHub URL
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary-dim">
                  <Github className="w-4 h-4" />
                </div>
                <input
                  type="url"
                  value={profile.github || ''}
                  onChange={(e) => handleChange('github', e.target.value)}
                  placeholder="https://github.com/..."
                  className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-sm font-mono ${
                    fieldErrors.github ? 'border-red-500' : 'border-border focus:border-accent'
                  }`}
                />
              </div>
              {fieldErrors.github && (
                <span className="text-[11px] text-red-400 font-mono mt-1 block">
                  {fieldErrors.github}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                LinkedIn URL
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-primary-dim">
                  <Linkedin className="w-4 h-4" />
                </div>
                <input
                  type="url"
                  value={profile.linkedin || ''}
                  onChange={(e) => handleChange('linkedin', e.target.value)}
                  placeholder="https://linkedin.com/in/..."
                  className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-sm font-mono ${
                    fieldErrors.linkedin ? 'border-red-500' : 'border-border focus:border-accent'
                  }`}
                />
              </div>
              {fieldErrors.linkedin && (
                <span className="text-[11px] text-red-400 font-mono mt-1 block">
                  {fieldErrors.linkedin}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* 04 / About Me Section Editor */}
        <div className="card-silver-beam bg-surface border border-border rounded-xl p-6 space-y-6">
          <h3 className="text-xs font-mono font-semibold tracking-widest text-accent-light uppercase">
            04 / ABOUT ME SECTION
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase mb-1.5">
                Section Eyebrow
              </label>
              <input
                type="text"
                value={profile.aboutEyebrow ?? '02 / ABOUT ME'}
                onChange={(e) => handleChange('aboutEyebrow', e.target.value)}
                placeholder="02 / ABOUT ME"
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-primary text-sm font-mono outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase mb-1.5">
                Section Heading
              </label>
              <input
                type="text"
                value={profile.aboutHeading ?? 'A LITTLE ABOUT ME'}
                onChange={(e) => handleChange('aboutHeading', e.target.value)}
                placeholder="A LITTLE ABOUT ME"
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-primary text-sm font-bold outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase mb-1.5">
                Open For Label
              </label>
              <input
                type="text"
                value={profile.aboutOpenFor ?? 'Full-Time & High-Impact Roles'}
                onChange={(e) => handleChange('aboutOpenFor', e.target.value)}
                placeholder="Full-Time & High-Impact Roles"
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-primary text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono font-medium text-primary-muted uppercase mb-1.5">
              About Me Detailed Description (2nd Paragraph)
            </label>
            <textarea
              rows={3}
              value={
                profile.aboutDescription ??
                'I bridge the gap between artificial intelligence algorithms and practical, dependable software products. Whether crafting multi-lingual citizen support bots, building secure intelligence analysis systems, or orchestrating real-time audio DSP on hardware microcontrollers, I focus on clean code, modular architecture, and tangible user value.'
              }
              onChange={(e) => handleChange('aboutDescription', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-primary text-sm leading-relaxed outline-none resize-none"
            />
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-mono font-medium text-primary-muted uppercase">
              About Me Highlight Cards (3 Right-Side Cards)
            </label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(
                profile.aboutHighlights && profile.aboutHighlights.length === 3
                  ? profile.aboutHighlights
                  : ([
                      {
                        title: 'AI & NLP Systems',
                        desc: 'Architecting generative AI, semantic retrieval, and conversational agent workflows.',
                        steps: ['INPUT', 'MODEL', 'OUTPUT'],
                      },
                      {
                        title: 'Clean Full-Stack Code',
                        desc: 'Building performant, decoupled React + TypeScript frontends and high-throughput APIs.',
                        steps: ['UI', 'API', 'DATA'],
                      },
                      {
                        title: 'Embedded Hardware',
                        desc: 'Developing microcontroller firmware, real-time DSP, and addressable lighting prototypes.',
                        steps: ['INPUT', 'MCU', 'DSP'],
                      },
                    ] as AboutHighlight[])
              ).map((card, idx) => {
                const updateHighlight = (patch: Partial<AboutHighlight>) => {
                  const base: AboutHighlight[] =
                    profile.aboutHighlights && profile.aboutHighlights.length === 3
                      ? [...profile.aboutHighlights]
                      : [
                          {
                            title: 'AI & NLP Systems',
                            desc: 'Architecting generative AI, semantic retrieval, and conversational agent workflows.',
                            steps: ['INPUT', 'MODEL', 'OUTPUT'],
                          },
                          {
                            title: 'Clean Full-Stack Code',
                            desc: 'Building performant, decoupled React + TypeScript frontends and high-throughput APIs.',
                            steps: ['UI', 'API', 'DATA'],
                          },
                          {
                            title: 'Embedded Hardware',
                            desc: 'Developing microcontroller firmware, real-time DSP, and addressable lighting prototypes.',
                            steps: ['INPUT', 'MCU', 'DSP'],
                          },
                        ];
                  base[idx] = { ...base[idx], ...patch };
                  setProfile((prev) => ({ ...prev, aboutHighlights: base }));
                };

                return (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-surface-elevated border border-border space-y-3"
                  >
                    <div className="text-[10px] font-mono text-primary-dim uppercase tracking-wider">
                      Card #{idx + 1}
                    </div>
                    <input
                      type="text"
                      value={card.title}
                      onChange={(e) => updateHighlight({ title: e.target.value })}
                      placeholder="Card Title"
                      className="w-full px-3 py-1.5 rounded bg-surface border border-border text-xs font-bold text-primary outline-none focus:border-accent"
                    />
                    <textarea
                      rows={3}
                      value={card.desc}
                      onChange={(e) => updateHighlight({ desc: e.target.value })}
                      placeholder="Card Description"
                      className="w-full px-3 py-1.5 rounded bg-surface border border-border text-xs text-primary-muted outline-none focus:border-accent resize-none"
                    />
                    <div className="grid grid-cols-3 gap-1.5">
                      {[0, 1, 2].map((stepIdx) => (
                        <input
                          key={stepIdx}
                          type="text"
                          value={card.steps[stepIdx] || ''}
                          onChange={(e) => {
                            const nextSteps = [...card.steps] as [string, string, string];
                            nextSteps[stepIdx] = e.target.value.toUpperCase();
                            updateHighlight({ steps: nextSteps });
                          }}
                          placeholder={`Step ${stepIdx + 1}`}
                          className="w-full px-2 py-1 rounded bg-surface border border-border text-[10px] font-mono text-primary text-center uppercase outline-none focus:border-accent"
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex items-center justify-end gap-4 pt-4 border-t border-border">
          <button
            type="submit"
            disabled={saveState === 'saving'}
            className={`min-w-[160px] px-8 py-3 rounded-lg font-semibold text-xs sm:text-sm font-mono tracking-wider uppercase transition-all shadow-lg flex items-center justify-center gap-2 ${
              saveState === 'saved'
                ? 'bg-emerald-600 text-white shadow-emerald-900/30'
                : 'bg-accent hover:bg-accent-hover text-white shadow-accent/20'
            }`}
          >
            {saveState === 'saving' && (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>SAVING CHANGES...</span>
              </>
            )}
            {saveState === 'saved' && (
              <>
                <Check className="w-4 h-4" />
                <span>SAVED ✓</span>
              </>
            )}
            {saveState === 'idle' && (
              <span>SAVE PROFILE CHANGES</span>
            )}
          </button>
        </div>
      </form>

      {/* CMS Security: Change Password */}
      <form
        onSubmit={handleUpdatePassword}
        className="card-silver-beam bg-surface border border-border rounded-2xl p-6 sm:p-8 space-y-5 shadow-xl"
      >
        <div className="flex items-start gap-3 pb-4 border-b border-border/70">
          <div className="w-10 h-10 rounded-xl bg-accent/15 border border-accent/30 flex items-center justify-center text-accent-light flex-shrink-0">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-primary uppercase tracking-tight">
              CMS Security &amp; Password
            </h3>
            <p className="text-xs font-mono text-primary-muted mt-0.5">
              Update your admin login password directly without leaving the CMS.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label
              htmlFor="cms-new-password"
              className="block text-xs font-mono font-medium text-primary-muted uppercase"
            >
              New Password
            </label>
            <div className="relative">
              <input
                id="cms-new-password"
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (passwordError) setPasswordError(null);
                }}
                placeholder="Min. 8 characters"
                autoComplete="new-password"
                className="w-full px-3.5 py-2.5 pr-10 rounded-lg bg-surface-elevated border border-border focus:border-accent text-sm font-mono text-primary outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-primary-dim hover:text-primary transition-colors"
                aria-label={showNewPassword ? 'Hide new password' : 'Show new password'}
              >
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cms-confirm-password"
              className="block text-xs font-mono font-medium text-primary-muted uppercase"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <input
                id="cms-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (passwordError) setPasswordError(null);
                }}
                placeholder="Re-enter new password"
                autoComplete="new-password"
                className="w-full px-3.5 py-2.5 pr-10 rounded-lg bg-surface-elevated border border-border focus:border-accent text-sm font-mono text-primary outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-primary-dim hover:text-primary transition-colors"
                aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {passwordError && (
          <p className="text-xs font-mono text-red-400 bg-red-950/40 border border-red-800/50 rounded-lg px-3 py-2">
            {passwordError}
          </p>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={updatingPassword}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-60 text-white font-semibold text-xs font-mono tracking-wider uppercase transition-all shadow-md"
          >
            {updatingPassword ? (
              <>
                <div className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>UPDATING...</span>
              </>
            ) : (
              <>
                <Lock className="w-3.5 h-3.5" />
                <span>UPDATE PASSWORD</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Discard confirmation modal */}
      <ConfirmModal
        isOpen={showUnsavedModal}
        title="Discard Unsaved Profile Changes?"
        message="Are you sure you want to discard your edits? All modified fields will revert to their previous saved state."
        confirmLabel="DISCARD EDITS"
        cancelLabel="CONTINUE EDITING"
        variant="warning"
        onConfirm={() => {
          setProfile(JSON.parse(initialSnapshot));
          setFieldErrors({});
          setShowUnsavedModal(false);
          setIsDirty(false);
          toast.info('Profile edits discarded.');
        }}
        onCancel={() => setShowUnsavedModal(false)}
      />
    </div>
  );
};
