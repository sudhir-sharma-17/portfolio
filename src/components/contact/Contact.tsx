import React, { useState } from 'react';
import { Mail, Github, Linkedin, Copy, Check, ArrowUpRight, MessageSquare } from 'lucide-react';
import { Profile, SocialLink } from '../../types/portfolio';
import { ScrollReveal } from '../common/ScrollReveal';

interface ContactProps {
  profile: Profile;
  socialLinks: SocialLink[];
}

export const Contact: React.FC<ContactProps> = ({ profile, socialLinks }) => {
  const [copied, setCopied] = useState(false);

  const copyEmailToClipboard = () => {
    navigator.clipboard.writeText(profile.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getSocialIcon = (icon: string) => {
    switch (icon) {
      case 'github':
        return <Github className="w-5 h-5" />;
      case 'linkedin':
        return <Linkedin className="w-5 h-5" />;
      case 'email':
      default:
        return <Mail className="w-5 h-5" />;
    }
  };

  return (
    <section
      id="contact"
      className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-border-subtle/80 relative"
    >
      <ScrollReveal>
        <div className="relative bg-surface hover:bg-surface-elevated/20 border border-border hover:border-accent/50 rounded-2xl p-8 sm:p-12 lg:p-16 overflow-hidden shadow-2xl transition-all duration-300">
          {/* Inner technical grid */}
          <div
            className="absolute inset-0 bg-tech-grid mask-radial-faded pointer-events-none opacity-70"
            aria-hidden="true"
          />

          {/* Top edge glow accent */}
          <div
            className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-accent/60 to-transparent pointer-events-none"
            aria-hidden="true"
          />

          {/* Soft ambient blue/violet lighting in corner */}
          <div
            className="absolute -top-20 -right-20 w-[420px] h-[420px] rounded-full blur-[110px] pointer-events-none animate-ambient-1"
            style={{
              background:
                'radial-gradient(circle, rgba(94, 106, 210, 0.26) 0%, rgba(129, 140, 248, 0.1) 45%, transparent 75%)',
            }}
            aria-hidden="true"
          />

          {/* Slow moving signal scan line */}
          <div
            className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-400/25 to-transparent pointer-events-none animate-scanline-sweep"
            aria-hidden="true"
          />

          <div className="relative max-w-3xl z-10">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-3">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>06 / GET IN TOUCH</span>
            </div>

            <h2 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tightest uppercase mb-4">
              LET'S BUILD SOMETHING.
            </h2>

            <p className="text-base sm:text-xl text-primary-muted leading-relaxed mb-10 font-normal">
              Have an idea, project, or opportunity? I'm always open to discussing new engineering challenges, AI integrations, or collaborative ventures.
            </p>

            {/* Primary Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 mb-12">
              <a
                href={`mailto:${profile.email}?subject=Project%20Inquiry%20-%20Sudhir%20Sharma`}
                className="group inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-lg bg-white text-black font-semibold text-xs sm:text-sm font-mono tracking-wider uppercase hover:bg-zinc-200 transition-all duration-150 shadow-md shadow-white/5 hover:shadow-white/15 active:scale-[0.98]"
              >
                <Mail className="w-4 h-4" />
                <span>GET IN TOUCH</span>
                <ArrowUpRight className="w-4 h-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
              </a>

              <button
                onClick={copyEmailToClipboard}
                type="button"
                className="group inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 text-primary hover:text-white font-semibold text-xs sm:text-sm font-mono tracking-wider uppercase border border-border hover:border-accent/40 transition-all active:scale-[0.98]"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400 font-mono">EMAIL COPIED!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-primary-dim group-hover:text-accent-light transition-colors" />
                    <span>COPY EMAIL ADDRESS</span>
                  </>
                )}
              </button>
            </div>

            {/* Social Links Cards */}
            <div>
              <div className="text-xs font-mono text-primary-dim uppercase tracking-wider mb-4">
                Direct Channels &amp; Profiles
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {socialLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-4 rounded-xl bg-surface-elevated/70 hover:bg-surface-elevated border border-border hover:border-accent/40 transition-all duration-150 group shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-primary-dim group-hover:text-accent-light transition-colors">
                        {getSocialIcon(link.icon)}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white group-hover:text-accent-light transition-colors">
                          {link.name}
                        </div>
                        {link.handle && (
                          <div className="text-[11px] font-mono text-primary-dim truncate max-w-[120px]">
                            {link.handle}
                          </div>
                        )}
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-primary-dim group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
};



