import { Education } from '../types/portfolio';
import { educationData } from '../data/education';
import { supabase } from './supabase';

export const educationService = {
  getEducation: async (): Promise<Education[]> => {
    if (!supabase) {
      const local = localStorage.getItem('portfolio_local_education');
      if (local) {
        try {
          return JSON.parse(local);
        } catch {}
      }
      return educationData;
    }

    try {
      const { data, error } = await supabase
        .from('education')
        .select('*')
        .order('display_order', { ascending: true });

      if (error || !data || data.length === 0) {
        console.warn('Supabase education empty/error, fallback to local data.', error);
        return educationData;
      }

      return data.map((item: any) => ({
        id: item.id,
        institution: item.institution,
        degree: item.degree,
        period: item.period,
        startDate: item.start_date || undefined,
        endDate: item.end_date || undefined,
        description: item.description,
        highlights: Array.isArray(item.highlights) ? item.highlights : [],
        displayOrder: item.display_order ?? 0,
      }));
    } catch (err) {
      console.error('Failed to fetch education from Supabase:', err);
      return educationData;
    }
  },

  saveEducation: async (edu: Education): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      const current = await educationService.getEducation();
      const idx = current.findIndex((e) => e.id === edu.id);
      let updated: Education[];
      if (idx >= 0) {
        updated = [...current];
        updated[idx] = edu;
      } else {
        updated = [...current, edu];
      }
      localStorage.setItem('portfolio_local_education', JSON.stringify(updated));
      return { success: true };
    }

    try {
      const dbRecord = {
        id: edu.id || `edu-${Date.now()}`,
        institution: edu.institution,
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
      if (error) return { success: false, error: error.message };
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
