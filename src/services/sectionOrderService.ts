export type SectionKey = 'work' | 'about' | 'skills' | 'experience' | 'education' | 'contact';

export const DEFAULT_SECTION_ORDER: SectionKey[] = [
  'work',
  'about',
  'skills',
  'experience',
  'education',
  'contact',
];

export const DEFAULT_DASHBOARD_CARD_ORDER: string[] = [
  'work',
  'skills',
  'certifications',
  'experience',
  'education',
  'hero-modules',
  'about',
  'contact',
];

const SECTION_ORDER_KEY = 'portfolio_section_order';
const DASHBOARD_ORDER_KEY = 'portfolio_dashboard_card_order';

export const sectionOrderService = {
  getSectionOrder: (): SectionKey[] => {
    if (typeof window === 'undefined') return DEFAULT_SECTION_ORDER;
    try {
      const raw = localStorage.getItem(SECTION_ORDER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const valid = parsed.filter((k): k is SectionKey =>
            DEFAULT_SECTION_ORDER.includes(k as SectionKey)
          );
          for (const key of DEFAULT_SECTION_ORDER) {
            if (!valid.includes(key)) valid.push(key);
          }
          return valid;
        }
      }
    } catch {}
    return DEFAULT_SECTION_ORDER;
  },

  saveSectionOrder: (order: SectionKey[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(SECTION_ORDER_KEY, JSON.stringify(order));
      window.dispatchEvent(new CustomEvent('portfolio-section-order-changed', { detail: order }));
    } catch {}
  },

  getDashboardCardOrder: (): string[] => {
    if (typeof window === 'undefined') return DEFAULT_DASHBOARD_CARD_ORDER;
    try {
      const raw = localStorage.getItem(DASHBOARD_ORDER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const valid = parsed.filter((k): k is string =>
            DEFAULT_DASHBOARD_CARD_ORDER.includes(k)
          );
          for (const key of DEFAULT_DASHBOARD_CARD_ORDER) {
            if (!valid.includes(key)) valid.push(key);
          }
          return valid;
        }
      }
    } catch {}
    return DEFAULT_DASHBOARD_CARD_ORDER;
  },

  saveDashboardCardOrder: (cardOrder: string[]) => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(DASHBOARD_ORDER_KEY, JSON.stringify(cardOrder));
      const sectionOrder = cardOrder.filter((k): k is SectionKey =>
        DEFAULT_SECTION_ORDER.includes(k as SectionKey)
      );
      for (const key of DEFAULT_SECTION_ORDER) {
        if (!sectionOrder.includes(key)) sectionOrder.push(key);
      }
      sectionOrderService.saveSectionOrder(sectionOrder);
    } catch {}
  },
};
