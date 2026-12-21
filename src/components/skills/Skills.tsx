import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Code,
  Sparkles,
  Cpu,
  Wrench,
  Layers,
  Award,
  ExternalLink,
  ShieldCheck,
  Maximize2,
  X
} from 'lucide-react';
import { SkillCategory, Certification } from '../../types/portfolio';
import { ScrollReveal } from '../common/ScrollReveal';
import { ScrollDepth } from '../common/ScrollDepth';
import { TechBadgeIcon } from '../../utils/techIcons';

interface SkillsProps {
  categories: SkillCategory[];
  certifications?: Certification[];
}

export const SkillItem: React.FC<{ name: string; index?: number }> = ({ name, index = 0 }) => {
  const shouldReduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: shouldReduceMotion ? 0.01 : 0.3, delay: (index * 0.03) }}
      className="inline-flex items-center px-3 py-1.5 rounded-lg bg-surface-elevated/70 hover:bg-surface-elevated text-primary hover:text-primary border border-border hover:border-accent/40 text-xs font-medium font-mono transition-all duration-150 group/item cursor-default"
    >
      <TechBadgeIcon name={name} className="w-3.5 h-3.5 mr-2 flex-shrink-0" />
      <span>{name}</span>
    </motion.div>
  );
};

export const SkillGroup: React.FC<{ category: SkillCategory; index: number }> = ({ category, index: _index }) => {
  const shouldReduceMotion = useReducedMotion();

  const getCategoryIcon = (id: string) => {
    switch (id) {
      case 'ai-ml':
        return <Sparkles className="w-4 h-4 text-accent-light group-hover:rotate-12 transition-transform duration-300" />;
      case 'development':
        return <Code className="w-4 h-4 text-cyan-400 group-hover:-rotate-6 transition-transform duration-300" />;
      case 'embedded':
        return <Cpu className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform duration-300" />;
      case 'tools':
      default:
        return <Wrench className="w-4 h-4 text-amber-400 group-hover:rotate-12 transition-transform duration-300" />;
    }
  };

  return (
    <ScrollDepth className="h-full">
      <div className="relative h-full pb-2 pr-2">
        <div
          className="absolute top-0 left-0 bottom-2 right-2 translate-x-2 translate-y-2 rounded-xl bg-[#18181D]/65 border border-border/50 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute top-0 left-0 bottom-2 right-2 translate-x-1 translate-y-1 rounded-xl bg-[#141418]/85 border border-border/75 pointer-events-none"
          aria-hidden="true"
        />
        <motion.div
          whileHover={shouldReduceMotion ? {} : { y: -4, transition: { duration: 0.2, ease: 'easeOut' } }}
          className="group h-full card-silver-beam bg-surface border border-border rounded-xl p-6 sm:p-8 flex flex-col justify-between transition-all duration-300 shadow-md hover:shadow-xl shadow-black/10 relative overflow-hidden"
        >
      {/* Subtle top edge glow */}
      <div
        className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-accent/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        aria-hidden="true"
      />

      <div>
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-surface-elevated border border-border group-hover:border-accent/40 transition-colors">
              {getCategoryIcon(category.id)}
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-primary group-hover:text-accent-light transition-colors">
              {category.category}
            </h3>
          </div>
          <span className="text-[10px] font-mono text-primary-dim uppercase">
            {category.skills.length} SKILLS
          </span>
        </div>

        {category.description && (
          <p className="text-xs sm:text-sm text-primary-muted mb-6 font-normal leading-relaxed">
            {category.description}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {category.skills.map((skill, sIdx) => (
            <SkillItem key={skill} name={skill} index={sIdx} />
          ))}
        </div>
      </div>
      </motion.div>
      </div>
    </ScrollDepth>
  );
};

export const CertificationCard: React.FC<{
  cert: Certification;
  index: number;
  onPreviewImage: (cert: Certification) => void;
}> = ({ cert, index: _index, onPreviewImage }) => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <ScrollDepth className="h-full">
      <div className="relative h-full pb-2 pr-2">
        <div
          className="absolute top-0 left-0 bottom-2 right-2 translate-x-2 translate-y-2 rounded-xl bg-[#18181D]/65 border border-border/50 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute top-0 left-0 bottom-2 right-2 translate-x-1 translate-y-1 rounded-xl bg-[#141418]/85 border border-border/75 pointer-events-none"
          aria-hidden="true"
        />
        <motion.div
          whileHover={shouldReduceMotion ? {} : { y: -4, transition: { duration: 0.2, ease: 'easeOut' } }}
          className="h-full card-silver-beam bg-surface border border-border rounded-xl p-6 flex flex-col justify-between transition-all duration-300 shadow-md hover:shadow-xl shadow-black/10 group relative overflow-hidden"
        >
      {/* Subtle top edge glow */}
      <div
        className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-500/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        aria-hidden="true"
      />

      <div className="space-y-3.5">
        {/* Top: Issuer and Date */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold tracking-wider text-accent-light uppercase">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{cert.issuer}</span>
          </span>
          <span className="text-[11px] font-mono text-primary-dim">
            {cert.issueDate}
          </span>
        </div>

        {/* Title */}
        <h4 className="text-base sm:text-lg font-bold text-primary group-hover:text-accent-light transition-colors leading-snug">
          {cert.name}
        </h4>

        {/* Certificate Image Option (Just Below Title) */}
        {cert.certificateImageUrl && (
          <div
            onClick={() => onPreviewImage(cert)}
            className="relative rounded-lg overflow-hidden border border-border bg-surface-elevated/80 aspect-[16/10] cursor-pointer group/img"
            title="Click to view full certificate"
          >
            <img
              src={cert.certificateImageUrl}
              alt={`${cert.name} Certificate`}
              className="w-full h-full object-cover group-hover/img:scale-[1.02] transition-transform duration-300"
              loading="lazy"
            />
            {/* Hover Overlay */}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-1.5 text-xs font-mono font-semibold text-white">
              <Maximize2 className="w-4 h-4 text-accent-light" />
              <span>VIEW CERTIFICATE</span>
            </div>
          </div>
        )}

        {/* Description */}
        {cert.description && (
          <p className="text-xs sm:text-sm text-primary-muted leading-relaxed font-normal">
            {cert.description}
          </p>
        )}

        {/* Associated Skills */}
        {cert.skills && cert.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {cert.skills.map((skill) => (
              <span
                key={skill}
                className="px-2 py-0.5 text-[10px] font-mono bg-surface-elevated text-primary-dim rounded border border-border"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer / Verification Link */}
      <div className="pt-4 mt-4 border-t border-border flex items-center justify-between text-xs font-mono">
        {cert.credentialId ? (
          <span className="text-[11px] text-primary-dim truncate max-w-[150px]">
            ID: {cert.credentialId}
          </span>
        ) : (
          <span className="text-[11px] text-primary-dim">Verified Credential</span>
        )}

        {cert.credentialUrl && (
          <a
            href={cert.credentialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-primary-muted hover:text-primary transition-colors"
            aria-label={`Verify credential for ${cert.name}`}
          >
            <span>Verify</span>
            <ExternalLink className="w-3 h-3 text-accent-light" />
          </a>
        )}
      </div>
      </motion.div>
      </div>
    </ScrollDepth>
  );
};

export const Skills: React.FC<SkillsProps> = ({ categories, certifications = [] }) => {
  const [lightboxCert, setLightboxCert] = useState<Certification | null>(null);

  const hasSkills = categories && categories.length > 0;
  const hasCerts = certifications && certifications.length > 0;

  if (!hasSkills && !hasCerts) {
    return null;
  }

  return (
    <section id="skills" className="py-28 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative">
      {/* 1. Technical Skills Groups */}
      {hasSkills && (
        <>
          {/* Section Header */}
          <ScrollReveal className="mb-14 text-left">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-2.5">
              <Layers className="w-3.5 h-3.5" />
              <span>03 / TECH STACK</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tightest uppercase text-gradient-mono">
              TECH STACK
            </h2>
            <p className="mt-3 text-sm sm:text-base text-primary-muted max-w-xl font-normal leading-relaxed">
              Core technologies, AI/ML frameworks, full-stack tools, and embedded hardware platforms I build with.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {categories.map((category, index) => (
              <SkillGroup
                key={category.id}
                category={category}
                index={index}
              />
            ))}
          </div>
        </>
      )}

      {/* 2. Subsection: Certifications & Credentials */}
      {hasCerts && (
        <div className={hasSkills ? 'mt-20 pt-16 border-t border-border' : ''}>
          {/* Subsection Header */}
          <ScrollReveal className="mb-10 text-left">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-emerald-400 uppercase mb-2.5">
              <Award className="w-3.5 h-3.5" />
              <span>VERIFIED CREDENTIALS</span>
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-primary tracking-tight uppercase">
              CERTIFICATIONS
            </h3>
            <p className="mt-2 text-xs sm:text-sm text-primary-muted max-w-lg font-normal font-mono">
              Professional accreditations in artificial intelligence, neural architectures, and embedded firmware engineering.
            </p>
          </ScrollReveal>

          {/* Certifications Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {certifications.map((cert, index) => (
              <CertificationCard
                key={cert.id}
                cert={cert}
                index={index}
                onPreviewImage={(c) => setLightboxCert(c)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Lightbox Modal for Certificate Preview */}
      <AnimatePresence>
        {lightboxCert && lightboxCert.certificateImageUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxCert(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm p-4 sm:p-8 flex items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-surface border border-border rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl space-y-4 p-5 sm:p-6"
            >
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div>
                  <span className="text-xs font-mono text-accent-light uppercase">
                    {lightboxCert.issuer} · {lightboxCert.issueDate}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-primary">
                    {lightboxCert.name}
                  </h3>
                </div>
                <button
                  onClick={() => setLightboxCert(null)}
                  className="p-1.5 rounded-lg bg-surface-elevated hover:bg-border text-primary-muted hover:text-primary transition-colors"
                  aria-label="Close Preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="rounded-xl overflow-hidden border border-border bg-black max-h-[70vh] flex items-center justify-center">
                <img
                  src={lightboxCert.certificateImageUrl}
                  alt={lightboxCert.name}
                  className="max-h-[70vh] w-auto object-contain"
                />
              </div>

              {lightboxCert.credentialUrl && (
                <div className="flex items-center justify-end pt-2">
                  <a
                    href={lightboxCert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-zinc-200 text-black text-xs font-mono font-semibold uppercase transition-colors"
                  >
                    <span>Verify Credential Online</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

