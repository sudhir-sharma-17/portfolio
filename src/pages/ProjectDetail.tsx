import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Github,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  Terminal,
  ArrowRight,
  Layers,
  ArrowUpRight,
  Image as ImageIcon,
  Maximize2,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Project } from '../types/portfolio';
import { ProjectVisualMockup } from '../components/projects/ProjectVisualMockup';
import { ArchitectureFlow } from '../components/projects/ArchitectureFlow';
import { ScrollReveal } from '../components/common/ScrollReveal';
import { TechBadgeIcon } from '../utils/techIcons';

interface ProjectDetailProps {
  project: Project;
  onBack: () => void;
  onSelectProject: (project: Project) => void;
  allProjects: Project[];
}

export const ProjectDetail: React.FC<ProjectDetailProps> = ({
  project,
  onBack,
  onSelectProject,
  allProjects = [],
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [previewIndex, setPreviewIndex] = useState(0);

  const gallery = project.galleryUrls || [];

  useEffect(() => {
    setPreviewIndex(0);
    setLightboxIndex(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [project.id]);

  useEffect(() => {
    if (lightboxIndex === null || gallery.length === 0) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i === null ? 0 : (i + 1) % gallery.length));
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i === null ? 0 : (i - 1 + gallery.length) % gallery.length));
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, gallery.length]);

  const currentIndex = allProjects.findIndex((p) => p.id === project.id);
  const prevProject = currentIndex > 0 ? allProjects[currentIndex - 1] : null;
  const nextProject = currentIndex < allProjects.length - 1 ? allProjects[currentIndex + 1] : null;

  const technologies = project.technologies || [];
  const implementation = project.implementation || [];
  const keyOutcomes = project.keyOutcomes || [];
  const customSections = project.sections || [];

  return (
    <main className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      {/* Top Back Navigation Bar */}
      <motion.div
        initial={{ opacity: 0, y: shouldReduceMotion ? 0 : -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-center justify-between gap-4 mb-8"
      >
        <button
          onClick={onBack}
          className="group inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-wider text-primary-muted hover:text-primary uppercase transition-colors py-2 px-3.5 rounded-lg bg-surface border border-border hover:border-border-strong active:scale-95"
          aria-label="Back to selected work"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-accent-light transform group-hover:-translate-x-1 transition-transform" />
          <span>BACK TO SELECTED WORK</span>
        </button>

        {/* Quick Prev / Next Desktop Navigation */}
        <div className="hidden sm:flex items-center gap-2">
          {prevProject && (
            <button
              onClick={() => onSelectProject(prevProject)}
              className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs font-mono text-primary-dim hover:text-primary hover:border-border-strong transition-colors active:scale-95"
              title={`Previous: ${prevProject.title}`}
            >
              <ArrowLeft className="w-3 h-3 text-accent-light transform group-hover:-translate-x-0.5 transition-transform" />
              <span>PREVIOUS</span>
            </button>
          )}
          {nextProject && (
            <button
              onClick={() => onSelectProject(nextProject)}
              className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface border border-border text-xs font-mono text-primary-dim hover:text-primary hover:border-border-strong transition-colors active:scale-95"
              title={`Next: ${nextProject.title}`}
            >
              <span>NEXT</span>
              <ArrowRight className="w-3 h-3 text-accent-light transform group-hover:translate-x-0.5 transition-transform" />
            </button>
          )}
        </div>
      </motion.div>

      {/* Case Study Header */}
      <motion.header
        initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="mb-12"
      >
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="px-3 py-1 text-xs font-mono font-medium tracking-wider text-accent-light bg-accent/10 border border-accent/30 rounded-full uppercase">
            {project.category}
          </span>
          <span className="text-xs font-mono text-primary-dim uppercase">
            CASE STUDY · TECHNICAL SPECIFICATION
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-primary tracking-tightest mb-6">
          {project.title}
        </h1>

        <p className="text-base sm:text-xl text-primary-muted leading-relaxed max-w-3xl mb-8 font-normal">
          {project.shortDescription}
        </p>

        {/* Technologies Badges */}
        {technologies.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-8">
            {technologies.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono bg-surface-elevated text-primary rounded-md border border-border hover:border-accent/40 transition-colors"
              >
                <TechBadgeIcon name={tech} className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{tech}</span>
              </span>
            ))}
          </div>
        )}

        {/* Quick Action Buttons (Rendered only if links exist) */}
        {(project.demoUrl || project.githubUrl) && (
          <div className="flex flex-wrap items-center gap-3.5 pt-4 border-t border-border">
            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-accent text-white font-semibold text-xs sm:text-sm font-mono tracking-wider uppercase hover:bg-zinc-200 hover:text-zinc-950 transition-all shadow-md active:scale-[0.98]"
              >
                <span>LIVE DEMO</span>
                <ExternalLink className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            )}

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-surface hover:bg-surface-elevated text-primary hover:text-primary font-semibold text-xs sm:text-sm font-mono tracking-wider uppercase border border-border hover:border-border-strong transition-all active:scale-[0.98]"
              >
                <Github className="w-4 h-4 text-accent-light" />
                <span>SOURCE CODE</span>
              </a>
            )}
          </div>
        )}
      </motion.header>

      {/* 1. Project Visual Mockup / Hero Cover */}
      <ScrollReveal className="mb-16">
        <h2 className="sr-only">Project Visual Preview</h2>
        <div className="p-4 sm:p-6 bg-surface rounded-2xl border border-border shadow-xl relative overflow-hidden">
          {project.coverImageUrl ? (
            <div className="w-full aspect-[16/9] rounded-xl overflow-hidden border border-border bg-black">
              <img
                src={project.coverImageUrl}
                alt={`${project.title} Hero Preview`}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <ProjectVisualMockup project={project} interactive />
          )}
        </div>
      </ScrollReveal>

      {/* Project Snapshots Gallery (Stacked Card + Lightbox Carousel) */}
      {gallery.length > 0 && (
        <ScrollReveal className="mb-16">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-2.5">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>SNAPSHOTS GALLERY</span>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-primary">Project Screenshots</h2>
            <span className="text-xs font-mono text-primary-dim">
              {previewIndex + 1} / {gallery.length}
            </span>
          </div>

          <div className="max-w-md">
            <div className="relative pb-2.5 pr-2.5">
              {/* Stacked back-cards arranged behind the main card */}
              {gallery.length > 2 && (
                <div
                  className="absolute top-0 left-0 bottom-2.5 right-2.5 translate-x-2.5 translate-y-2.5 rounded-2xl bg-[#18181D]/70 border border-border/50 overflow-hidden pointer-events-none"
                  aria-hidden="true"
                >
                  <img
                    src={gallery[(previewIndex + 2) % gallery.length]}
                    alt=""
                    className="w-full h-full object-cover opacity-25"
                  />
                </div>
              )}
              {gallery.length > 1 && (
                <div
                  className="absolute top-0 left-0 bottom-2.5 right-2.5 translate-x-1.5 translate-y-1.5 rounded-2xl bg-[#141418]/90 border border-border/80 overflow-hidden pointer-events-none"
                  aria-hidden="true"
                >
                  <img
                    src={gallery[(previewIndex + 1) % gallery.length]}
                    alt=""
                    className="w-full h-full object-cover opacity-40"
                  />
                </div>
              )}

              {/* Front active screenshot card */}
              <div className="group/gal relative card-silver-beam rounded-2xl overflow-hidden border border-border bg-[#0E0E11] shadow-2xl">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(previewIndex)}
                  className="block w-full aspect-[16/10] relative text-left cursor-pointer focus:outline-none"
                  aria-label="Open project screenshots gallery"
                >
                  <img
                    src={gallery[previewIndex]}
                    alt={`${project.title} Snapshot ${previewIndex + 1}`}
                    className="w-full h-full object-cover group-hover/gal:scale-[1.02] transition-transform duration-300"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#121214]/90 border border-border text-xs font-mono text-white shadow-lg">
                      <Maximize2 className="w-3.5 h-3.5 text-accent-light" />
                      <span>
                        {gallery.length > 1
                          ? `View All ${gallery.length} Images`
                          : 'View Full Image'}
                      </span>
                    </span>
                  </div>
                </button>

                {/* Quick Previous / Next arrows on the card when multiple screenshots exist */}
                {gallery.length > 1 && (
                  <div className="flex items-center justify-between px-4 py-2.5 bg-[#111114] border-t border-border/80">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewIndex((i) => (i - 1 + gallery.length) % gallery.length)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-elevated hover:bg-border border border-border text-xs font-mono text-primary transition-colors"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setLightboxIndex(previewIndex)}
                      className="text-[11px] font-mono text-accent-light hover:underline uppercase tracking-wider"
                    >
                      Open Gallery
                    </button>

                    <button
                      type="button"
                      onClick={() => setPreviewIndex((i) => (i + 1) % gallery.length)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-elevated hover:bg-border border border-border text-xs font-mono text-primary transition-colors"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* Gallery Lightbox Modal with Stacked Card Feel + Next / Previous */}
      <AnimatePresence>
        {lightboxIndex !== null && gallery[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full flex flex-col gap-4"
            >
              {/* Top Modal Header */}
              <div className="flex items-center justify-between text-xs font-mono text-zinc-300">
                <span>
                  {project.title} — Snapshot {lightboxIndex + 1} of {gallery.length}
                </span>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#141418] border border-border text-zinc-200 hover:text-white transition-colors"
                  aria-label="Close snapshot preview"
                >
                  <X className="w-4 h-4" />
                  <span>Close</span>
                </button>
              </div>

              {/* Stacked Card Frame */}
              <div className="relative pb-2 pr-2">
                {gallery.length > 1 && (
                  <div
                    className="absolute top-0 left-0 bottom-2 right-2 translate-x-2 translate-y-2 rounded-2xl bg-[#18181D]/70 border border-border/50 pointer-events-none"
                    aria-hidden="true"
                  />
                )}
                <div className="relative rounded-2xl overflow-hidden border border-border bg-[#0A0A0A] shadow-2xl">
                  <img
                    src={gallery[lightboxIndex]}
                    alt={`${project.title} Snapshot ${lightboxIndex + 1}`}
                    className="w-full max-h-[68vh] object-contain mx-auto"
                  />

                  {gallery.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxIndex((i) =>
                            i === null ? 0 : (i - 1 + gallery.length) % gallery.length
                          )
                        }
                        className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/80 hover:bg-black border border-border text-white items-center justify-center transition-all"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxIndex((i) =>
                            i === null ? 0 : (i + 1) % gallery.length
                          )
                        }
                        className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/80 hover:bg-black border border-border text-white items-center justify-center transition-all"
                        aria-label="Next image"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Mobile & Desktop Prev / Next Bar + Thumbnails */}
              {gallery.length > 1 && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between sm:justify-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((i) =>
                          i === null ? 0 : (i - 1 + gallery.length) % gallery.length
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#141418] hover:bg-[#1E1E24] border border-border text-xs font-mono text-white transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Previous</span>
                    </button>
                    <span className="text-xs font-mono text-zinc-400">
                      {lightboxIndex + 1} / {gallery.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((i) =>
                          i === null ? 0 : (i + 1) % gallery.length
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#141418] hover:bg-[#1E1E24] border border-border text-xs font-mono text-white transition-colors"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {gallery.map((url, idx) => (
                      <button
                        key={`${url}-${idx}`}
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className={`relative flex-shrink-0 w-16 h-11 rounded-lg overflow-hidden border transition-all ${
                          idx === lightboxIndex
                            ? 'border-white ring-2 ring-white/30'
                            : 'border-border opacity-55 hover:opacity-90'
                        }`}
                        aria-label={`View snapshot ${idx + 1}`}
                      >
                        <img src={url} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Overview */}
      {project.overview && (
        <ScrollReveal className="mb-14">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-2.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>01 / OVERVIEW</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-4">Project Summary</h2>
          <div className="bg-surface border border-border rounded-xl p-6 sm:p-8 text-primary-muted leading-relaxed text-sm sm:text-base">
            {project.overview}
          </div>
        </ScrollReveal>
      )}

      {/* 3. The Problem & 4. The Approach (2 Columns) */}
      {(project.problem || project.approach) && (
        <ScrollReveal className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {/* The Problem */}
          {project.problem && (
            <section className="bg-surface border border-border rounded-xl p-6 sm:p-8 flex flex-col justify-between shadow-sm">
              <div>
                <div className="text-xs font-mono font-semibold tracking-[0.18em] text-red-400 uppercase mb-2">
                  02 / THE CHALLENGE
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-primary mb-4">The Problem</h2>
                <p className="text-sm sm:text-base text-primary-muted leading-relaxed">
                  {project.problem}
                </p>
              </div>
            </section>
          )}

          {/* The Approach */}
          {project.approach && (
            <section className="bg-surface border border-border rounded-xl p-6 sm:p-8 flex flex-col justify-between shadow-sm">
              <div>
                <div className="text-xs font-mono font-semibold tracking-[0.18em] text-emerald-400 uppercase mb-2">
                  03 / METHODOLOGY
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-primary mb-4">The Approach</h2>
                <p className="text-sm sm:text-base text-primary-muted leading-relaxed">
                  {project.approach}
                </p>
              </div>
            </section>
          )}
        </ScrollReveal>
      )}

      {/* 5. Architecture Flow */}
      {project.architectureFlow && project.architectureFlow.length > 0 && (
        <ScrollReveal className="mb-16 overflow-x-auto">
          <h2 className="sr-only">Architecture Flow</h2>
          <ArchitectureFlow steps={project.architectureFlow} />
        </ScrollReveal>
      )}

      {/* 6. Implementation Highlights */}
      {implementation.length > 0 && (
        <ScrollReveal className="mb-16">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-2.5">
            <Terminal className="w-3.5 h-3.5" />
            <span>04 / ENGINEERING</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-6">Implementation Details</h2>
          <div className="bg-surface border border-border rounded-xl p-6 sm:p-8 shadow-sm">
            <ul className="space-y-4">
              {implementation.map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center text-[10px] font-mono font-bold text-accent-light flex-shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <span className="text-sm sm:text-base text-primary-muted leading-relaxed">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </ScrollReveal>
      )}

      {/* 7. Key Results & Outcomes (Only shown if populated) */}
      {keyOutcomes.length > 0 && (
        <ScrollReveal className="mb-16">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-emerald-400 uppercase mb-2.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>05 / IMPACT</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary mb-6">Results &amp; Key Outcomes</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {keyOutcomes.map((outcome, i) => (
              <div
                key={i}
                className="bg-surface border border-border hover:border-emerald-500/40 p-6 rounded-xl transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-950/50 border border-emerald-800/50 flex items-center justify-center text-emerald-400 mb-4">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <p className="text-sm text-primary-muted leading-relaxed">
                  {outcome}
                </p>
              </div>
            ))}
          </div>
        </ScrollReveal>
      )}

      {/* 8. Custom Case Study Sections (if added via CMS) */}
      {customSections.length > 0 && (
        <div className="space-y-12 mb-16">
          {customSections.map((sec, i) => (
            <ScrollReveal key={sec.id || i} className="bg-surface border border-border rounded-xl p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-2">
                <Layers className="w-3.5 h-3.5" />
                <span>SECTION / {sec.sectionType.toUpperCase()}</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-primary mb-4">{sec.title}</h2>
              <div className="text-sm sm:text-base text-primary-muted leading-relaxed whitespace-pre-line">
                {sec.content}
              </div>
            </ScrollReveal>
          ))}
        </div>
      )}

      {/* Previous & Next Project Navigation Cards */}
      <ScrollReveal className="pt-12 border-t border-border">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-base sm:text-lg font-bold text-primary uppercase tracking-wider">
            Explore Other Work
          </h2>
          <button
            onClick={onBack}
            className="text-xs font-mono text-accent-light hover:underline flex items-center gap-1"
          >
            <span>All Projects</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {prevProject ? (
            <button
              onClick={() => onSelectProject(prevProject)}
              className="text-left bg-surface border border-border hover:border-border-strong p-5 rounded-xl transition-all duration-150 group flex flex-col justify-between hover:-translate-y-1 active:scale-[0.99]"
            >
              <div>
                <span className="text-[10px] font-mono text-primary-dim uppercase block mb-1">
                  ← PREVIOUS CASE STUDY
                </span>
                <h3 className="text-sm sm:text-base font-bold text-primary group-hover:text-accent-light transition-colors line-clamp-1">
                  {prevProject.title}
                </h3>
              </div>
              <span className="text-[11px] font-mono text-primary-dim mt-2">
                {prevProject.category}
              </span>
            </button>
          ) : (
            <div className="p-5 rounded-xl border border-dashed border-border/50 text-xs font-mono text-primary-dim flex items-center">
              Beginning of selected projects list
            </div>
          )}

          {nextProject ? (
            <button
              onClick={() => onSelectProject(nextProject)}
              className="text-left bg-surface border border-border hover:border-border-strong p-5 rounded-xl transition-all duration-150 group flex flex-col justify-between hover:-translate-y-1 active:scale-[0.99]"
            >
              <div>
                <span className="text-[10px] font-mono text-primary-dim uppercase block mb-1 text-right">
                  NEXT CASE STUDY →
                </span>
                <h3 className="text-sm sm:text-base font-bold text-primary group-hover:text-accent-light transition-colors line-clamp-1 text-right">
                  {nextProject.title}
                </h3>
              </div>
              <span className="text-[11px] font-mono text-primary-dim mt-2 text-right">
                {nextProject.category}
              </span>
            </button>
          ) : (
            <div className="p-5 rounded-xl border border-dashed border-border/50 text-xs font-mono text-primary-dim flex items-center justify-end">
              End of selected projects list
            </div>
          )}
        </div>
      </ScrollReveal>
    </main>
  );
};


