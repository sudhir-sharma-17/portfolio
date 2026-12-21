import { SocialLink } from '../types/portfolio';
import { supabase } from './supabase';
import { withTimeout } from './serviceUtils';

const STORAGE_KEY = 'portfolio_local_social_links';

const getCachedOrFallbackSocialLinks = (): SocialLink[] => {
  const local = localStorage.getItem(STORAGE_KEY);
  if (local) {
    try {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  return [];
};

export const socialLinkService = {
  getSocialLinks: async (): Promise<SocialLink[]> => {
    const fallback = getCachedOrFallbackSocialLinks();
    const client = supabase;
    if (!client) {
      return fallback;
    }

    const fetchFromSupabase = async (): Promise<SocialLink[]> => {
      try {
        const { data, error } = await client
          .from('social_links')
          .select('*')
          .order('display_order', { ascending: true });

        if (error || !data) {
          return fallback;
        }

        const mapped: SocialLink[] = data.map((item: any) => ({
          id: item.id,
          name: item.platform,
          label: item.label,
          handle: item.label,
          url: item.url,
          icon: item.icon,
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

  saveSocialLink: async (link: SocialLink): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      const current = await socialLinkService.getSocialLinks();
      const idx = current.findIndex((s) => s.id === link.id);
      let updated: SocialLink[];
      if (idx >= 0) {
        updated = [...current];
        updated[idx] = link;
      } else {
        updated = [...current, link];
      }
      localStorage.setItem('portfolio_local_social_links', JSON.stringify(updated));
      return { success: true };
    }

    try {
      const dbRecord = {
        id: link.id || `social-${Date.now()}`,
        platform: link.name,
        label: link.handle || link.name,
        url: link.url,
        icon: link.icon,
        display_order: link.displayOrder ?? 0,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('social_links').upsert(dbRecord);
      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to save social link' };
    }
  },

  deleteSocialLink: async (id: string): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      const current = await socialLinkService.getSocialLinks();
      const updated = current.filter((s) => s.id !== id);
      localStorage.setItem('portfolio_local_social_links', JSON.stringify(updated));
      return { success: true };
    }

    try {
      const { error } = await supabase.from('social_links').delete().eq('id', id);
      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to delete social link' };
    }
  },
};
