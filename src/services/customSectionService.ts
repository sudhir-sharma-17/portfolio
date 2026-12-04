import { CustomSection } from '../types/portfolio';
import { supabase } from './supabase';
import { withTimeout } from './serviceUtils';

const STORAGE_KEY = 'portfolio_local_custom_sections';

export const getInitialCustomSections = (): CustomSection[] => {
  if (typeof window === 'undefined') return [];
  const local = localStorage.getItem(STORAGE_KEY);
  if (local) {
    try {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    } catch {}
  }
  return [];
};

export const customSectionService = {
  getCustomSections: async (): Promise<CustomSection[]> => {
    const fallback = getInitialCustomSections();
    const client = supabase;
    if (!client) {
      return fallback;
    }

    const fetchFromSupabase = async (): Promise<CustomSection[]> => {
      try {
        const { data, error } = await client
          .from('custom_sections')
          .select('*')
          .order('display_order', { ascending: true });

        if (error || !data) {
          return fallback;
        }

        const mapped: CustomSection[] = data.map((row: any) => ({
          id: row.id,
          eyebrow: row.eyebrow || '',
          title: row.title || '',
          subtitle: row.subtitle || '',
          visible: row.visible !== false,
          displayOrder: row.display_order ?? row.displayOrder ?? 0,
          items: Array.isArray(row.items) ? row.items : [],
        }));

        localStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
        return mapped;
      } catch {
        return fallback;
      }
    };

    return withTimeout(fetchFromSupabase(), 2500, fallback);
  },

  saveAllCustomSections: async (
    sections: CustomSection[]
  ): Promise<{ success: boolean; error?: string }> => {
    const sorted = [...sections].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sorted));

    if (!supabase) {
      return { success: true };
    }

    try {
      const payloads = sorted.map((s, idx) => ({
        id: s.id,
        eyebrow: s.eyebrow,
        title: s.title,
        subtitle: s.subtitle || '',
        visible: s.visible,
        display_order: s.displayOrder ?? idx,
        items: s.items || [],
      }));

      if (payloads.length > 0) {
        const { error } = await supabase.from('custom_sections').upsert(payloads);
        if (error) {
          console.warn('Supabase custom_sections sync note (local fallback updated):', error.message);
        }
      }
      return { success: true };
    } catch {
      return { success: true };
    }
  },

  deleteCustomSection: async (id: string): Promise<{ success: boolean }> => {
    const current = getInitialCustomSections();
    const updated = current.filter((s) => s.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    if (supabase) {
      try {
        await supabase.from('custom_sections').delete().eq('id', id);
      } catch {
        // Local fallback already updated
      }
    }
    return { success: true };
  },
};
