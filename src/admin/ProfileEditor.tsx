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
} from 'lucide-react';
import { Profile } from '../types/portfolio';
import { profileService } from '../services/profileService';
import { storageService } from '../services/storageService';
import { validateProfileForm } from '../services/validation';
import { useToast } from '../components/common/Toast';
import { ConfirmModal } from '../components/common/ConfirmModal';

interface ProfileEditorProps {
  initialProfile: Profile;
  onProfileUpdated: (updated: Profile) => void;
}

export const ProfileEditor: React.FC<ProfileEditorProps> = ({
  initialProfile,
  onProfileUpdated,
}) => {
  const toast = useToast();
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [initialSnapshot] = useState<string>(JSON.stringify(initialProfile));
  const [isDirty, setIsDirty] = useState(false);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);

  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ [field: string]: string }>({});

  useEffect(() => {
    setIsDirty(JSON.stringify(profile) !== initialSnapshot);
  }, [profile, initialSnapshot]);

  const handleChange = (field: keyof Profile, value: string) => {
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
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight uppercase">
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
              className="px-3.5 py-2 rounded-lg bg-surface border border-border text-xs font-mono text-primary-muted hover:text-white"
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
        <div className="bg-surface border border-border rounded-xl p-6 space-y-6">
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
                className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border text-white text-sm ${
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
                className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border text-white text-sm ${
                  fieldErrors.headline ? 'border-red-500' : 'border-border focus:border-accent'
                }`}
              />
              {fieldErrors.headline && (
                <span className="text-[11px] text-red-400 font-mono mt-1 block">
                  {fieldErrors.headline}
                </span>
              )}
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
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-white text-sm font-mono uppercase"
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
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-white text-sm font-sans"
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
                className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border text-white text-sm font-sans leading-relaxed ${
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
                  className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-surface-elevated border text-white text-sm ${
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
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-white text-sm font-sans"
              />
            </div>
          </div>
        </div>

        {/* Media & Documents (Supabase Storage) */}
        <div className="bg-surface border border-border rounded-xl p-6 space-y-6">
          <h3 className="text-xs font-mono font-semibold tracking-widest text-accent-light uppercase">
            02 / MEDIA ASSETS &amp; RESUME (SUPABASE STORAGE)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Profile Avatar */}
            <div className="space-y-3">
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase">
                Profile Avatar
              </label>
              <div className="flex items-center gap-4">
                {profile.profileImageUrl ? (
                  <img
                    src={profile.profileImageUrl}
                    alt="Profile Avatar"
                    className="w-16 h-16 rounded-xl object-cover border border-border"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-xl bg-surface-elevated border border-dashed border-border flex items-center justify-center text-primary-dim">
                    <User className="w-6 h-6" />
                  </div>
                )}

                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 border border-border text-xs font-mono text-primary hover:text-white cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5 text-accent-light" />
                      <span>{uploadingAvatar ? 'Uploading...' : profile.profileImageUrl ? 'Replace Photo' : 'Upload Photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingAvatar}
                        onChange={handleAvatarUpload}
                        className="hidden"
                      />
                    </label>

                    {profile.profileImageUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        className="px-2.5 py-1.5 rounded bg-red-950/30 hover:bg-red-950/60 border border-red-800/40 text-red-400 text-xs font-mono transition-colors"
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

            {/* Resume Document */}
            <div className="space-y-3">
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase">
                Resume PDF Document
              </label>
              <div className="p-4 rounded-xl bg-surface-elevated border border-border space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-accent-light" />
                    <span className="text-xs font-mono text-white truncate max-w-[160px]">
                      {profile.resumeUrl ? 'Resume Linked' : 'No Resume Attached'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {profile.resumeUrl && (
                      <a
                        href={profile.resumeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 text-primary-dim hover:text-white"
                        title="View current PDF"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}

                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface hover:bg-surface/80 border border-border text-xs font-mono text-primary hover:text-white cursor-pointer transition-colors">
                      <Upload className="w-3 h-3 text-accent-light" />
                      <span>{uploadingResume ? 'Uploading...' : profile.resumeUrl ? 'Replace PDF' : 'Upload PDF'}</span>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        disabled={uploadingResume}
                        onChange={handleResumeUpload}
                        className="hidden"
                      />
                    </label>

                    {profile.resumeUrl && (
                      <button
                        type="button"
                        onClick={handleRemoveResume}
                        className="px-2.5 py-1.5 rounded bg-red-950/30 hover:bg-red-950/60 border border-red-800/40 text-red-400 text-xs font-mono transition-colors"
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
        <div className="bg-surface border border-border rounded-xl p-6 space-y-6">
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
                  className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-surface-elevated border text-white text-sm font-mono ${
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
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-white text-sm font-mono"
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
                  className="w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-emerald-500/60 text-white text-sm font-mono"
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
                  className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-surface-elevated border text-white text-sm font-mono ${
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
                  className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg bg-surface-elevated border text-white text-sm font-mono ${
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
