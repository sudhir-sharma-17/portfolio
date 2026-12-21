import { Certification } from '../types/portfolio';
import { supabase } from './supabase';
import { withTimeout } from './serviceUtils';

const STORAGE_KEY = 'portfolio_local_certifications';

const getCachedCertifications = (): Certification[] => {
  const local = localStorage.getItem(STORAGE_KEY);
  if (local) {
    try {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  return [];
};

export const certificationService = {
  getCertifications: async (): Promise<Certification[]> => {
    const fallback = getCachedCertifications();
    const client = supabase;
    if (!client) {
      return fallback;
    }

    const fetchFromSupabase = async (): Promise<Certification[]> => {
      try {
        const { data, error } = await client
          .from('certifications')
          .select('*')
          .order('display_order', { ascending: true });

        if (error || !data) {
          return fallback;
        }

        const mapped: Certification[] = data.map((item: any) => ({
          id: item.id,
          name: item.name,
          issuer: item.issuer,
          issueDate: item.issue_date,
          expiryDate: item.expiry_date || undefined,
          credentialId: item.credential_id || undefined,
          credentialUrl: item.credential_url || undefined,
          certificateImageUrl: item.certificate_image_url || undefined,
          description: item.description || undefined,
          skills: Array.isArray(item.skills) ? item.skills : [],
          displayOrder: item.display_order ?? 0,
          featured: item.featured ?? false,
        }));

        localStorage.setItem(STORAGE_KEY, JSON.stringify(mapped));
        return mapped;
      } catch {
        return fallback;
      }
    };

    return withTimeout(fetchFromSupabase(), 2500, fallback);
  },

  saveCertification: async (cert: Certification): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      const current = await certificationService.getCertifications();
      const idx = current.findIndex((c) => c.id === cert.id);
      let updated: Certification[];
      if (idx >= 0) {
        updated = [...current];
        updated[idx] = cert;
      } else {
        updated = [...current, cert];
      }
      localStorage.setItem('portfolio_local_certifications', JSON.stringify(updated));
      return { success: true };
    }

    try {
      const dbRecord = {
        id: cert.id || `cert-${Date.now()}`,
        name: cert.name,
        issuer: cert.issuer,
        issue_date: cert.issueDate,
        expiry_date: cert.expiryDate || null,
        credential_id: cert.credentialId || null,
        credential_url: cert.credentialUrl || null,
        certificate_image_url: cert.certificateImageUrl || null,
        description: cert.description || null,
        skills: cert.skills || [],
        display_order: cert.displayOrder ?? 0,
        featured: cert.featured ?? false,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('certifications').upsert(dbRecord);
      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to save certification' };
    }
  },

  deleteCertification: async (id: string): Promise<{ success: boolean; error?: string }> => {
    const current = getCachedCertifications();
    const updated = current.filter((c) => c.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    if (!supabase) {
      return { success: true };
    }

    try {
      const { error } = await supabase.from('certifications').delete().eq('id', id);
      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to delete certification' };
    }
  },
};
