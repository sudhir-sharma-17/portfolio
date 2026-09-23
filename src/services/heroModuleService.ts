import { HeroModule } from '../types/portfolio';
import { defaultHeroModules } from '../data/heroModules';
import { supabase } from './supabase';
import { withTimeout } from './serviceUtils';

const STORAGE_KEY = 'portfolio_local_hero_modules';

const getCachedOrFallbackHeroModules = (): HeroModule[] => {
  const local = localStorage.getItem(STORAGE_KEY);
  if (local) {
    try {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {}
  }
  return defaultHeroModules;
};

export const heroModuleService = {
  getHeroModules: async (): Promise<HeroModule[]> => {
    const fallback = getCachedOrFallbackHeroModules();
    const client = supabase;
    if (!client) {
      return fallback;
    }

    const fetchFromSupabase = async (): Promise<HeroModule[]> => {
      try {
        const { data, error } = await client
          .from('hero_modules')
          .select('*')
          .order('display_order', { ascending: true });

        if (error || !data || data.length === 0) {
          return fallback;
        }

        const mapped: HeroModule[] = data.map((item: any) => ({
          id: item.id,
          tag: item.tag || '',
          title: item.title || '',
          subtitle: item.subtitle || '',
          accentColor: item.accent_color || item.accentColor || '#818CF8',
          icon: item.icon || 'brain',
          displayOrder: item.display_order ?? item.displayOrder ?? 0,
          positionId: item.position_id || item.positionId || 'top-left',
        }));

        localStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
        return mapped;
      } catch (err) {
        return fallback;
      }
    };

    return withTimeout(fetchFromSupabase(), 2500, fallback);
  },

  saveHeroModule: async (module: HeroModule): Promise<{ success: boolean; error?: string }> => {
    const current = await heroModuleService.getHeroModules();
    const idx = current.findIndex((m) => m.id === module.id);
    let updated: HeroModule[];

    if (idx >= 0) {
      updated = [...current];
      updated[idx] = module;
    } else {
      updated = [...current, module];
    }

    updated.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    if (!supabase) {
      return { success: true };
    }

    try {
      const payload = {
        id: module.id,
        tag: module.tag,
        title: module.title,
        subtitle: module.subtitle,
        accent_color: module.accentColor,
        icon: module.icon,
        display_order: module.displayOrder ?? 0,
        position_id: module.positionId,
      };

      const { error } = await supabase.from('hero_modules').upsert(payload);
      if (error) {
        console.warn('Supabase hero_modules sync note (local fallback updated):', error.message);
      }
      return { success: true };
    } catch (err: any) {
      return { success: true };
    }
  },

  saveAllHeroModules: async (modules: HeroModule[]): Promise<{ success: boolean; error?: string }> => {
    const sorted = [...modules].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sorted));

    if (!supabase) {
      return { success: true };
    }

    try {
      const payloads = sorted.map((m) => ({
        id: m.id,
        tag: m.tag,
        title: m.title,
        subtitle: m.subtitle,
        accent_color: m.accentColor,
        icon: m.icon,
        display_order: m.displayOrder ?? 0,
        position_id: m.positionId,
      }));

      const { error } = await supabase.from('hero_modules').upsert(payloads);
      if (error) {
        console.warn('Supabase hero_modules batch sync note:', error.message);
      }
      return { success: true };
    } catch (err: any) {
      return { success: true };
    }
  },

  resetToDefaults: async (): Promise<HeroModule[]> => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultHeroModules));
    return defaultHeroModules;
  },
};
