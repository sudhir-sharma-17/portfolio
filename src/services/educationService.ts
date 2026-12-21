import { Education } from '../types/portfolio';
import { supabase } from './supabase';
import { withTimeout } from './serviceUtils';

const STORAGE_KEY = 'portfolio_local_education';

const getCachedOrFallbackEducation = (): Education[] => {
  const local = localStorage.getItem(STORAGE_KEY);
  if (local) {
    try {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  return [];
};

export const educationService = {
  getEducation: async (): Promise<Education[]> => {
    const fallback = getCachedOrFallbackEducation();
    const client = supabase;
    if (!client) {
      return fallback;
    }

    const fetchFromSupabase = async (): Promise<Education[]> => {
      try {
        const { data, error } = await client
          .from('education')
          .select('*')
          .order('display_order', { ascending: true });

        if (error || !data) {
          return fallback;
        }

        const mapped: Education[] = data.map((item: any) => {
          const cachedItem = fallback.find((f) => f.id === item.id);
          return {
            id: item.id,
            institution: item.institution,
            institutionUrl: item.institution_url || cachedItem?.institutionUrl || undefined,
            degree: item.degree,
            period: item.period,
            startDate: item.start_date || undefined,
            endDate: item.end_date || undefined,
            description: item.description,
            highlights: Array.isArray(item.highlights) ? item.highlights : [],
            displayOrder: item.display_order ?? 0,
          };
        });

        localStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
        return mapped;
      } catch {
        return fallback;
      }
    };

    return withTimeout(fetchFromSupabase(), 2500, fallback);
  },

  saveEducation: async (edu: Education): Promise<{ success: boolean; error?: string }> => {
    const current = getCachedOrFallbackEducation();
    const idx = current.findIndex((e) => e.id === edu.id);
    const updated =
      idx >= 0 ? current.map((e, i) => (i === idx ? edu : e)) : [...current, edu];
    localStorage.setItem('portfolio_local_education', JSON.stringify(updated));

    if (!supabase) {
      return { success: true };
    }

    try {
      const dbRecord: Record<string, any> = {
        id: edu.id || `edu-${Date.now()}`,
        institution: edu.institution,
        institution_url: edu.institutionUrl || null,
        degree: edu.degree,
        period: edu.period,
        start_date: edu.startDate || null,
        end_date: edu.endDate || null,
        description: edu.description,
        highlights: edu.highlights || [],
        display_order: edu.displayOrder ?? 0,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('education').upsert(dbRecord);
      if (error) {
        if (error.message.includes('column') || error.code === 'PGRST204') {
          const fallbackRecord = { ...dbRecord };
          delete fallbackRecord.institution_url;
          const retry = await supabase.from('education').upsert(fallbackRecord);
          if (retry.error) return { success: false, error: retry.error.message };
          return { success: true };
        }
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to save education' };
    }
  },

  deleteEducation: async (id: string): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      const current = await educationService.getEducation();
      const updated = current.filter((e) => e.id !== id);
      localStorage.setItem('portfolio_local_education', JSON.stringify(updated));
      return { success: true };
    }

    try {
      const { error } = await supabase.from('education').delete().eq('id', id);
      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to delete education' };
    }
  },
};
