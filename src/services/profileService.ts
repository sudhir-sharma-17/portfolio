import { Profile } from '../types/portfolio';
import { profileData } from '../data/profile';
import { supabase } from './supabase';
import { withTimeout } from './serviceUtils';

const getCachedOrFallbackProfile = (): Profile => {
  const cached = localStorage.getItem('portfolio_local_profile');
  if (cached) {
    try {
      return JSON.parse(cached);
    } catch {}
  }
  return profileData;
};

export const profileService = {
  getProfile: async (): Promise<Profile> => {
    const fallback = getCachedOrFallbackProfile();
    const client = supabase;
    if (!client) {
      return fallback;
    }

    const fetchFromSupabase = async (): Promise<Profile> => {
      try {
        const { data, error } = await client
          .from('profiles')
          .select('*')
          .limit(1)
          .maybeSingle();

        if (error || !data) {
          return fallback;
        }

        const cachedRaw = localStorage.getItem('portfolio_local_profile');
        const cachedProfile = cachedRaw ? JSON.parse(cachedRaw) : null;

        const profile: Profile = {
          id: data.id,
          name: data.name || profileData.name,
          headline: data.headline || profileData.headline,
          heroHeadlines: cachedProfile?.heroHeadlines,
          navSubtitle: data.nav_subtitle || cachedProfile?.navSubtitle || profileData.navSubtitle || 'AI DEV',
          supportingText: data.supporting_text || profileData.supportingText || '',
          bio: data.bio || profileData.bio,
          location: data.location || profileData.location,
          email: data.email || profileData.email,
          phone: data.phone || cachedProfile?.phone || profileData.phone || '',
          whatsapp: data.whatsapp || cachedProfile?.whatsapp || profileData.whatsapp || '',
          profileImageUrl: data.profile_image_url || '',
          heroImageUrl: data.hero_image_url || cachedProfile?.heroImageUrl || '',
          heroImageSize: cachedProfile?.heroImageSize ?? 280,
          heroImageWidth: cachedProfile?.heroImageWidth ?? 0,
          heroImageOffsetX: cachedProfile?.heroImageOffsetX ?? 0,
          heroImageOffsetY: cachedProfile?.heroImageOffsetY ?? 0,
          heroImageFade: cachedProfile?.heroImageFade ?? 62,
          heroContentOffsetX: cachedProfile?.heroContentOffsetX ?? 0,
          heroContentOffsetY: cachedProfile?.heroContentOffsetY ?? 0,
          heroContentScale: cachedProfile?.heroContentScale ?? 100,
          heroLinesColor: cachedProfile?.heroLinesColor || '',
          heroLineColors: cachedProfile?.heroLineColors,
          showWebAnimation: cachedProfile?.showWebAnimation ?? true,
          resumeUrl: data.resume_url || '',
          github: data.github_url || profileData.github || '',
          linkedin: data.linkedin_url || profileData.linkedin || '',
          status: data.status || profileData.status || '',
          isAvailable: cachedProfile?.isAvailable ?? true,
          availabilityNote:
            cachedProfile?.availabilityNote ??
            "I'm currently available for freelance work and full-time positions. If you need help with a project, feel free to reach out!",
          availabilityBadge: cachedProfile?.availabilityBadge,
          aboutEyebrow: cachedProfile?.aboutEyebrow,
          aboutHeading: cachedProfile?.aboutHeading,
          aboutDescription: cachedProfile?.aboutDescription,
          aboutOpenFor: cachedProfile?.aboutOpenFor,
          aboutHighlights: cachedProfile?.aboutHighlights,
        };

        // Update local cache
        localStorage.setItem('portfolio_local_profile', JSON.stringify(profile));
        return profile;
      } catch (err) {
        return fallback;
      }
    };

    return withTimeout(fetchFromSupabase(), 2500, fallback);
  },

  updateProfile: async (profile: Profile): Promise<{ success: boolean; error?: string }> => {
    // Keep local storage cache updated immediately
    localStorage.setItem('portfolio_local_profile', JSON.stringify(profile));

    if (!supabase) {
      return { success: true };
    }

    try {
      const record: Record<string, any> = {
        name: profile.name,
        headline: profile.headline,
        nav_subtitle: profile.navSubtitle ?? null,
        supporting_text: profile.supportingText ?? null,
        bio: profile.bio,
        location: profile.location,
        email: profile.email,
        phone: profile.phone ?? null,
        whatsapp: profile.whatsapp ?? null,
        profile_image_url: profile.profileImageUrl ?? null,
        resume_url: profile.resumeUrl ?? null,
        github_url: profile.github ?? null,
        linkedin_url: profile.linkedin ?? null,
        status: profile.status ?? null,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase
        .from('profiles')
        .upsert({ id: profile.id || 'primary-profile', ...record });

      if (error) {
        // If the Supabase profiles table is missing optional columns, retry without them so base profile saves
        if (error.message.includes('column') || error.code === 'PGRST204') {
          const fallbackRecord = { ...record };
          delete fallbackRecord.phone;
          delete fallbackRecord.whatsapp;
          delete fallbackRecord.nav_subtitle;
          const retryRes = await supabase
            .from('profiles')
            .upsert({ id: profile.id || 'primary-profile', ...fallbackRecord });
          if (!retryRes.error) {
            localStorage.setItem('portfolio_local_profile', JSON.stringify(profile));
            return { success: true };
          }
        }
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to update profile' };
    }
  },
};
