import React from 'react';
import { Sparkles, ArrowUpRight, Calendar } from 'lucide-react';
import { CustomSection } from '../../types/portfolio';
import { ScrollReveal } from '../common/ScrollReveal';

interface CustomSectionsProps {
  sections: CustomSection[];
}

export const CustomSections: React.FC<CustomSectionsProps> = ({ sections }) => {
  const visibleSections = [...sections]
    .filter((s) => s.visible !== false && Array.isArray(s.items) && s.items.length > 0)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

  if (visibleSections.length === 0) {
    return null;
  }

  return (
    <>
      {visibleSections.map((section, sIdx) => {
        const sortedItems = [...section.items].sort(
          (a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)
        );
        const gridCols =
          sortedItems.length === 1
            ? 'grid-cols-1 max-w-3xl'
            : sortedItems.length === 2
              ? 'grid-cols-1 md:grid-cols-2'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

        return (
          <section
            key={section.id}
            id={`custom-section-${section.id}`}
            className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto relative"
          >
            {/* Subtle Ambient Light */}
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 w-[550px] h-[220px] bg-white/[0.025] rounded-full blur-[130px] pointer-events-none"
              aria-hidden="true"
            />

            {/* Section Header matching SelectedWork */}
            <ScrollReveal className="mb-12 text-left relative z-10">
              <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold tracking-[0.18em] text-accent-light uppercase mb-2.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{section.eyebrow || `SECTION ${String(sIdx + 1).padStart(2, '0')}`}</span>
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tightest uppercase text-gradient-mono">
                {section.title}
              </h2>
              {section.subtitle && (
                <p className="mt-3 text-sm sm:text-base text-primary-muted max-w-2xl font-normal leading-relaxed">
                  {section.subtitle}
                </p>
              )}
            </ScrollReveal>

            {/* Items Grid */}
            <div className={`grid ${gridCols} gap-6 relative z-10`}>
              {sortedItems.map((item, idx) => {
                const rawUrl = item.linkUrl?.trim() || '';
                const href =
                  rawUrl &&
                  !/^https?:\/\//i.test(rawUrl) &&
                  !rawUrl.startsWith('/') &&
                  !rawUrl.startsWith('#')
                    ? `https://${rawUrl}`
                    : rawUrl;
                const openInNewTab = item.openInNewTab !== false;

                const cardContent = (
                  <>
                    <div>
                      {item.imageUrl && (
                        <div className="aspect-[16/9] w-full overflow-hidden bg-surface-elevated border-b border-border">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                      )}

                      <div className="p-6 space-y-3">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-wider">
                          <span className="text-accent-light font-semibold truncate">
                            {item.category || 'FEATURED'}
                          </span>
                          <span className="text-primary-dim flex items-center gap-1 flex-shrink-0">
                            {item.date ? (
                              <>
                                <Calendar className="w-3 h-3" />
                                {item.date}
                              </>
                            ) : (
                              String(idx + 1).padStart(2, '0')
                            )}
                          </span>
                        </div>

                        <h3 className="text-xl font-bold text-primary group-hover:text-accent-light transition-colors leading-snug">
                          {item.title}
                        </h3>

                        {item.description && (
                          <p className="text-sm text-primary-muted leading-relaxed whitespace-pre-line">
                            {item.description}
                          </p>
                        )}

                        {item.skills && item.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-2">
                            {item.skills.map((skill) => (
                              <span
                                key={skill}
                                className="px-2.5 py-0.5 text-[11px] font-mono bg-surface-elevated text-primary-muted rounded border border-border"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {href && (
                      <div className="px-6 pb-5 pt-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold tracking-wider text-primary group-hover:text-accent-light uppercase transition-colors">
                          <span>{item.linkLabel || 'VIEW DETAILS'}</span>
                          <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                        </span>
                      </div>
                    )}
                  </>
                );

                if (href) {
                  return (
                    <ScrollReveal key={item.id} delay={idx * 0.08} className="h-full">
                      <div className="relative h-full pb-2 pr-2">
                        <div
                          className="absolute top-0 left-0 bottom-2 right-2 translate-x-2 translate-y-2 rounded-xl bg-[#18181D]/65 border border-border/50 pointer-events-none"
                          aria-hidden="true"
                        />
                        <div
                          className="absolute top-0 left-0 bottom-2 right-2 translate-x-1 translate-y-1 rounded-xl bg-[#141418]/85 border border-border/75 pointer-events-none"
                          aria-hidden="true"
                        />
                        <a
                          href={href}
                          target={openInNewTab ? '_blank' : undefined}
                          rel={openInNewTab ? 'noopener noreferrer' : undefined}
                          className="relative h-full card-silver-beam bg-surface border border-border rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-300 group cursor-pointer"
                        >
                          {cardContent}
                        </a>
                      </div>
                    </ScrollReveal>
                  );
                }

                return (
                  <ScrollReveal key={item.id} delay={idx * 0.08} className="h-full">
                    <div className="relative h-full pb-2 pr-2">
                      <div
                        className="absolute top-0 left-0 bottom-2 right-2 translate-x-2 translate-y-2 rounded-xl bg-[#18181D]/65 border border-border/50 pointer-events-none"
                        aria-hidden="true"
                      />
                      <div
                        className="absolute top-0 left-0 bottom-2 right-2 translate-x-1 translate-y-1 rounded-xl bg-[#141418]/85 border border-border/75 pointer-events-none"
                        aria-hidden="true"
                      />
                      <div className="relative h-full card-silver-beam bg-surface border border-border rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-300 group">
                        {cardContent}
                      </div>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
};
