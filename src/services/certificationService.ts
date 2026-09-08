import { Certification } from '../types/portfolio';
import { certificationsData } from '../data/certifications';
import { supabase } from './supabase';

export const certificationService = {
  getCertifications: async (): Promise<Certification[]> => {
    if (!supabase) {
      const local = localStorage.getItem('portfolio_local_certifications');
      if (local) {
        try {
          return JSON.parse(local);
        } catch {}
      }
      return certificationsData;
    }

    try {
      const { data, error } = await supabase
        .from('certifications')
        .select('*')
        .order('display_order', { ascending: true });

      if (error || !data || data.length === 0) {
        console.warn('Supabase certifications returned empty/error, using fallback.', error);
        return certificationsData;
      }

      return data.map((item: any) => ({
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
    } catch (err) {
      console.error('Failed to fetch certifications from Supabase:', err);
      return certificationsData;
    }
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
    if (!supabase) {
      const current = await certificationService.getCertifications();
      const updated = current.filter((c) => c.id !== id);
      localStorage.setItem('portfolio_local_certifications', JSON.stringify(updated));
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
