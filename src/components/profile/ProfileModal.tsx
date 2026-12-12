import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Mail,
  MapPin,
  FileText,
  Github,
  Linkedin,
  Copy,
  Check,
  ArrowUpRight,
  Sparkles,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { Profile } from '../../types/portfolio';
import { buildGmailComposeUrl } from '../../utils/email';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: Profile;
  onNavigateToContact?: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  onNavigateToContact,
}) => {
  const [copied, setCopied] = useState(false);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const copyEmail = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (profile.email) {
      navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-md"
            aria-hidden="true"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 15 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg sm:max-w-xl bg-surface border border-border-strong rounded-2xl p-6 sm:p-8 shadow-2xl shadow-slate-900/15 overflow-hidden z-10"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-modal-title"
          >
            {/* Ambient Background Accents */}
            <div
              className="absolute -top-20 -right-20 w-64 h-64 bg-accent/15 rounded-full blur-3xl pointer-events-none"
              aria-hidden="true"
            />
            <div
              className="absolute -bottom-20 -left-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"
              aria-hidden="true"
            />

            {/* Top Bar with Close Button */}
            <div className="flex items-center justify-between pb-4 border-b border-border/80">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-subtle-pulse shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
                <span className="text-[11px] font-mono tracking-wider text-accent-light uppercase font-semibold">
                  BUILDER PROFILE &amp; BIO
                </span>
              </div>

              <button
                onClick={onClose}
                className="p-1.5 rounded-lg bg-surface-elevated hover:bg-border text-primary-muted hover:text-primary transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label="Close profile card"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Main Content */}
            <div className="pt-6 space-y-6">
              {/* Header section with enlarged avatar & basic info */}
              <div className="flex flex-col sm:flex-row items-center sm:items-center gap-6 text-center sm:text-left">
                {/* Enlarged Avatar */}
                <div className="relative flex-shrink-0 group">
                  <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl overflow-hidden border-2 border-border-strong bg-surface-elevated shadow-md flex items-center justify-center ring-4 ring-accent/5">
                    {profile.profileImageUrl ? (
                      <img
                        src={profile.profileImageUrl}
                        alt={profile.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-accent/30 via-surface-elevated to-cyan-500/20 flex items-center justify-center text-4xl font-mono font-extrabold text-primary">
                        {getInitials(profile.name)}
                      </div>
                    )}
                  </div>
                  {/* Status indicator on avatar corner */}
                  {/* Status indicator on avatar corner */}
                  <span className="absolute -bottom-1 -right-1 w-4 h-4 flex items-center justify-center">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                    <span className="relative inline-flex w-4 h-4 rounded-full bg-emerald-500 border-2 border-surface shadow-[0_0_10px_rgba(16,185,129,0.9)] animate-subtle-pulse" />
                  </span>
                </div>

                {/* Name & Headline */}
                <div className="space-y-2 flex-1 min-w-0">
                  <h2
                    id="profile-modal-title"
                    className="text-2xl sm:text-3xl font-extrabold text-primary tracking-tight uppercase"
                  >
                    {profile.name}
                  </h2>
                  <p className="text-xs sm:text-sm font-mono text-accent-light font-medium tracking-wide">
                    {profile.headline}
                  </p>
                  {profile.location && (
                    <div className="inline-flex items-center gap-1.5 text-xs text-primary-muted font-mono pt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-primary-dim" />
                      <span>{profile.location}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Status Badge */}
              {profile.status && (
                <div className="p-3 rounded-xl bg-[#1E1E22] border border-border flex items-center gap-2.5 text-xs font-mono text-zinc-200">
                  <Sparkles className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span className="leading-snug">{profile.status}</span>
                </div>
              )}

              {/* Bio & Intro */}
              <div className="space-y-2.5 text-xs sm:text-sm text-primary-muted font-normal leading-relaxed">
                {profile.bio && (
                  <p className="text-primary font-medium">
                    "{profile.bio}"
                  </p>
                )}
                {profile.supportingText && (
                  <p className="text-primary-muted">
                    {profile.supportingText}
                  </p>
                )}
              </div>

              {/* Direct Channels & Contact Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                {/* Email copy */}
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-surface-elevated border border-border text-xs font-mono">
                  <div className="flex items-center gap-2 min-w-0 pr-2">
                    <Mail className="w-3.5 h-3.5 text-accent-light flex-shrink-0" />
                    <span className="text-primary truncate">{profile.email}</span>
                  </div>
                  <button
                    onClick={copyEmail}
                    className="p-1 rounded hover:bg-border text-primary-dim hover:text-primary transition-colors flex-shrink-0"
                    title="Copy email"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* WhatsApp or Phone if available */}
                {(profile.whatsapp || profile.phone) && (
                  <div className="flex items-center p-2.5 rounded-lg bg-surface-elevated border border-border text-xs font-mono">
                    <div className="flex items-center gap-2 min-w-0">
                      {profile.whatsapp ? (
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      ) : (
                        <Phone className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                      )}
                      <span className="text-primary truncate">
                        {profile.whatsapp || profile.phone}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-border/80 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  {profile.github && (
                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-surface-elevated hover:bg-border border border-border text-primary-muted hover:text-primary transition-colors"
                      title="GitHub Profile"
                    >
                      <Github className="w-4 h-4" />
                    </a>
                  )}
                  {profile.linkedin && (
                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-lg bg-surface-elevated hover:bg-border border border-border text-primary-muted hover:text-primary transition-colors"
                      title="LinkedIn Profile"
                    >
                      <Linkedin className="w-4 h-4" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {profile.resumeUrl && (
                    <a
                      href={profile.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-elevated hover:bg-border text-primary text-xs font-mono font-semibold uppercase border border-border transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5 text-accent-light" />
                      <span>Resume</span>
                      <ArrowUpRight className="w-3 h-3 text-primary-dim" />
                    </a>
                  )}

                  <a
                    href={buildGmailComposeUrl({ to: profile.email })}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      onClose();
                      if (onNavigateToContact) onNavigateToContact();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-mono font-semibold uppercase transition-colors shadow-sm"
                  >
                    <span>Get in Touch</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
