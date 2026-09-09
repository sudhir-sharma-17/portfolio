import { Profile } from '../types/portfolio';
import { profileData } from '../data/profile';
import { supabase } from './supabase';

export const profileService = {
  getProfile: async (): Promise<Profile> => {
    if (!supabase) {
      // Local storage fallback for admin edits when Supabase is not yet connected
      const cached = localStorage.getItem('portfolio_local_profile');
      if (cached) {
        try {
          return JSON.parse(cached);
        } catch {
          // Ignore parse error and fall back
        }
      }
      return profileData;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (error || !data) {
        console.warn('Supabase profiles query returned empty or error, falling back to local dataset.', error);
        return profileData;
      }

      return {
        id: data.id,
        name: data.name,
        headline: data.headline,
        supportingText: data.supporting_text || '',
        bio: data.bio,
        location: data.location,
        email: data.email,
        profileImageUrl: data.profile_image_url || '',
        resumeUrl: data.resume_url || '',
        github: data.github_url || '',
        linkedin: data.linkedin_url || '',
        status: data.status || '',
      };
    } catch (err) {
      console.error('Failed to fetch profile from Supabase:', err);
      return profileData;
    }
  },

  updateProfile: async (profile: Profile): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      localStorage.setItem('portfolio_local_profile', JSON.stringify(profile));
      return { success: true };
    }

    try {
      const record = {
        name: profile.name,
        headline: profile.headline,
        supporting_text: profile.supportingText ?? null,
        bio: profile.bio,
        location: profile.location,
        email: profile.email,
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
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to update profile' };
    }
  },
};
