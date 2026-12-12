import React, { useState } from 'react';
import { Mail, Github, Linkedin, Copy, Check, ArrowUpRight, MessageSquare, Phone, PhoneCall } from 'lucide-react';
import { Profile, SocialLink } from '../../types/portfolio';
import { ScrollReveal } from '../common/ScrollReveal';
import { buildGmailComposeUrl } from '../../utils/email';

interface ContactProps {
  profile: Profile;
  socialLinks: SocialLink[];
}

// Crisp Vector SVG for WhatsApp
const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M17.472 14.382c-.301-.15-1.781-.878-2.057-.978-.276-.1-.476-.15-.676.15s-.777.978-.953 1.179-.351.226-.652.075a8.204 8.204 0 0 1-2.417-1.491 9.052 9.052 0 0 1-1.674-2.083c-.176-.301-.019-.464.132-.614.135-.135.301-.351.452-.527.15-.176.201-.301.301-.502.1-.201.05-.376-.025-.526s-.676-1.63-.927-2.232c-.244-.587-.492-.507-.676-.516l-.577-.01c-.2 0-.526.075-.802.376s-1.053 1.028-1.053 2.508 1.078 2.909 1.229 3.11c.15.201 2.121 3.24 5.138 4.544.718.311 1.278.497 1.715.636.721.23 1.378.197 1.897.12.578-.087 1.781-.728 2.032-1.431.251-.703.251-1.305.176-1.431-.076-.126-.276-.201-.577-.351z" />
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M12 2C6.477 2 2 6.477 2 12c0 1.884.524 3.648 1.434 5.158L2 22l4.982-1.398A9.957 9.957 0 0 0 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18.2a8.163 8.163 0 0 1-4.218-1.168l-.302-.18-2.957.829.83-2.884-.197-.314A8.17 8.17 0 1 1 12 20.2z"
    />
  </svg>
);

export const Contact: React.FC<ContactProps> = ({ profile, socialLinks }) => {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const phoneValue = profile.phone || '+91 98765 43210';
  const rawWhatsapp = profile.whatsapp || profile.phone || '919876543210';
  const cleanWhatsAppNumber = rawWhatsapp.replace(/[^0-9]/g, '');
  const whatsappUrl = `https://wa.me/${cleanWhatsAppNumber}?text=${encodeURIComponent(
    'Hi Sudhir, I came across your portfolio and would like to discuss an opportunity / project!'
  )}`;
  const phoneTelUrl = `tel:${phoneValue.replace(/\s+/g, '')}`;

  const copyEmailToClipboard = () => {
    navigator.clipboard.writeText(profile.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const copyPhoneToClipboard = () => {
    navigator.clipboard.writeText(phoneValue);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2500);
  };

  const getSocialIcon = (icon: string) => {
    switch (icon.toLowerCase()) {
      case 'whatsapp':
        return <WhatsAppIcon className="w-4 h-4 text-emerald-400" />;
      case 'phone':
      case 'call':
        return <Phone className="w-4 h-4 text-cyan-400" />;
      case 'github':
        return <Github className="w-4 h-4" />;
      case 'linkedin':
        return <Linkedin className="w-4 h-4" />;
      case 'email':
        return <Mail className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  return (
    <section
      id="contact"
      className="pt-6 sm:pt-10 pb-16 sm:pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative scroll-mt-20"
    >
      <ScrollReveal>
        <div className="relative pb-2 pr-2">
          <div
            className="absolute top-0 left-0 bottom-2 right-2 translate-x-2 translate-y-2 rounded-2xl bg-[#18181D]/65 border border-border/50 pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute top-0 left-0 bottom-2 right-2 translate-x-1 translate-y-1 rounded-2xl bg-[#141418]/85 border border-border/75 pointer-events-none"
            aria-hidden="true"
          />
          <div className="relative card-silver-beam bg-surface border border-border rounded-2xl p-6 sm:p-9 lg:p-11 overflow-hidden shadow-2xl transition-all duration-300">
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

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-2">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>06 / GET IN TOUCH</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tightest uppercase mb-3 text-gradient-mono">
              LET'S BUILD SOMETHING.
            </h2>

            <p className="text-sm sm:text-base text-primary-muted leading-relaxed mb-6 font-normal max-w-2xl">
              Have an idea, project, or opportunity? I'm always open to discussing new engineering challenges, AI integrations, or collaborative ventures.
            </p>

            {/* Direct Connect Quick Action Cards: WhatsApp & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-5">
              {/* WhatsApp Direct Chat Card */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative flex items-center justify-between p-3.5 sm:p-4 rounded-xl bg-emerald-950/50 hover:bg-emerald-950/50 border border-emerald-800/50 hover:border-emerald-500/60 shadow-md shadow-emerald-950/20 transition-all duration-200 active:scale-[0.98]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500/20 group-hover:text-emerald-300 transition-colors flex-shrink-0">
                    <WhatsAppIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] font-mono text-emerald-400 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                      <span>WhatsApp Direct</span>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-primary group-hover:text-emerald-300 transition-colors mt-0.5">
                      Chat on WhatsApp
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[11px] font-mono text-emerald-400 group-hover:text-primary transition-colors">
                  <span className="hidden sm:inline">Message</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </a>

              {/* Phone Direct Call & Copy Card */}
              <div className="group relative flex items-center justify-between p-3.5 sm:p-4 rounded-xl bg-surface border border-border hover:border-accent/40 shadow-md transition-all duration-200 overflow-hidden">
                <a
                  href={phoneTelUrl}
                  className="flex items-center gap-3 flex-1 min-w-0"
                  title="Click to Call"
                >
                  <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500/20 group-hover:text-cyan-300 transition-colors flex-shrink-0">
                    <PhoneCall className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono text-cyan-400 font-semibold uppercase tracking-wider">
                      Direct Phone
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-primary truncate group-hover:text-accent-light transition-colors mt-0.5 font-mono">
                      {phoneValue}
                    </div>
                  </div>
                </a>

                <button
                  onClick={copyPhoneToClipboard}
                  type="button"
                  title="Copy Phone Number"
                  className="p-1.5 rounded-md bg-surface border border-border hover:border-accent/40 text-primary-dim hover:text-primary transition-colors active:scale-95 ml-2 flex-shrink-0"
                >
                  {copiedPhone ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Primary Action Buttons: Email */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
              <a
                href={buildGmailComposeUrl({
                  to: profile.email,
                  subject: `Project Inquiry - ${profile.name || 'Sudhir Sharma'}`,
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-accent text-white font-semibold text-xs font-mono tracking-wider uppercase hover:bg-zinc-200 transition-all duration-150 shadow-md shadow-white/5 hover:shadow-white/15 active:scale-[0.98]"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>SEND AN EMAIL</span>
                <ArrowUpRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
              </a>

              <button
                onClick={copyEmailToClipboard}
                type="button"
                className="group inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 text-primary hover:text-primary font-semibold text-xs font-mono tracking-wider uppercase border border-border hover:border-accent/40 transition-all active:scale-[0.98]"
              >
                {copiedEmail ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400 font-mono">EMAIL COPIED!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-primary-dim group-hover:text-accent-light transition-colors" />
                    <span>COPY EMAIL ADDRESS</span>
                  </>
                )}
              </button>
            </div>

            {/* Social Links & Online Profiles */}
            <div>
              <div className="text-[11px] font-mono text-primary-dim uppercase tracking-wider mb-2.5">
                Direct Channels &amp; Profiles
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {socialLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl bg-surface border border-border hover:border-accent/40 transition-all duration-150 group shadow-sm hover:shadow-md overflow-hidden"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="text-primary-dim group-hover:text-accent-light transition-colors">
                        {getSocialIcon(link.icon)}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-primary group-hover:text-accent-light transition-colors">
                          {link.name}
                        </div>
                        {link.handle && (
                          <div className="text-[10px] font-mono text-primary-dim truncate max-w-[120px]">
                            {link.handle}
                          </div>
                        )}
                      </div>
                    </div>
                    <ArrowUpRight className="w-3.5 h-3.5 text-primary-dim group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                  </a>
                ))}
              </div>
            </div>
            </div>

            {/* Right Column: Availability Box */}
            <div className="lg:col-span-4">
              <div className="rounded-xl bg-[#0D0D0F] border border-border p-5 sm:p-6 space-y-4">
                <h3 className="text-base sm:text-lg font-bold text-primary tracking-tight">
                  Availability
                </h3>
                <p className="text-xs sm:text-sm text-primary-muted leading-relaxed">
                  {profile.availabilityNote ||
                    "I'm currently available for freelance work and full-time positions. If you need help with a project, feel free to reach out!"}
                </p>
                <div className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[#1A1A1E] border border-border text-xs font-semibold text-primary">
                  <span
                    className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                      (profile.isAvailable ?? true)
                        ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.65)]'
                        : 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.55)]'
                    }`}
                  />
                  <span>
                    {profile.availabilityBadge?.trim() ||
                      ((profile.isAvailable ?? true)
                        ? 'Open to opportunities'
                        : 'Currently unavailable')}
                  </span>
                </div>
              </div>
            </div>
          </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
};
