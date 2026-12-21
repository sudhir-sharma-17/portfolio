import { Experience } from '../types/portfolio';
import { supabase } from './supabase';
import { withTimeout } from './serviceUtils';

const STORAGE_KEY = 'portfolio_local_experience';

const getCachedExperience = (): Experience[] => {
  const local = localStorage.getItem(STORAGE_KEY);
  if (local) {
    try {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  return [];
};

export const experienceService = {
  getExperience: async (): Promise<Experience[]> => {
    const fallback = getCachedExperience();
    const client = supabase;
    if (!client) {
      return fallback;
    }

    const fetchFromSupabase = async (): Promise<Experience[]> => {
      try {
        const { data, error } = await client
          .from('experiences')
          .select('*')
          .order('display_order', { ascending: true });

        if (error || !data) {
          return fallback;
        }

        const mapped: Experience[] = data.map((item: any) => ({
          id: item.id,
          organization: item.organization,
          role: item.role,
          period: item.period,
          startDate: item.start_date || undefined,
          endDate: item.end_date || undefined,
          description: item.description,
          achievements: Array.isArray(item.achievements) ? item.achievements : [],
          technologies: Array.isArray(item.technologies) ? item.technologies : [],
          displayOrder: item.display_order ?? 0,
        }));

        localStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
        return mapped;
      } catch {
        return fallback;
      }
    };

    return withTimeout(fetchFromSupabase(), 2500, fallback);
  },

  saveExperience: async (exp: Experience): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      const current = await experienceService.getExperience();
      const idx = current.findIndex((e) => e.id === exp.id);
      let updated: Experience[];
      if (idx >= 0) {
        updated = [...current];
        updated[idx] = exp;
      } else {
        updated = [...current, exp];
      }
      localStorage.setItem('portfolio_local_experience', JSON.stringify(updated));
      return { success: true };
    }

    try {
      const dbRecord = {
        id: exp.id || `exp-${Date.now()}`,
        organization: exp.organization,
        role: exp.role,
        period: exp.period,
        start_date: exp.startDate || null,
        end_date: exp.endDate || null,
        description: exp.description,
        achievements: exp.achievements || [],
        technologies: exp.technologies || [],
        display_order: exp.displayOrder ?? 0,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('experiences').upsert(dbRecord);
      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to save experience' };
    }
  },

  deleteExperience: async (id: string): Promise<{ success: boolean; error?: string }> => {
    const current = getCachedExperience();
    const updated = current.filter((e) => e.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    if (!supabase) {
      return { success: true };
    }

    try {
      const { error } = await supabase.from('experiences').delete().eq('id', id);
      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to delete experience' };
    }
  },
};
