import { SkillCategory, SkillItem } from '../types/portfolio';
import { supabase } from './supabase';
import { withTimeout } from './serviceUtils';

const STORAGE_KEY = 'portfolio_local_skills';

const getCachedOrFallbackSkills = (): SkillCategory[] => {
  const local = localStorage.getItem(STORAGE_KEY);
  if (local) {
    try {
      const parsed = JSON.parse(local);
      if (Array.isArray(parsed)) return parsed;
    } catch {}
  }
  return [];
};

export const skillService = {
  getSkills: async (): Promise<SkillCategory[]> => {
    const fallback = getCachedOrFallbackSkills();
    const client = supabase;
    if (!client) {
      return fallback;
    }

    const fetchFromSupabase = async (): Promise<SkillCategory[]> => {
      try {
        const { data, error } = await client
          .from('skills')
          .select('*')
          .order('display_order', { ascending: true });

        if (error || !data) {
          return fallback;
        }

        // Group flat skills into categories
        const categoryMap = new Map<string, string[]>();
        const categoryDescMap = new Map<string, string>();

        data.forEach((item: any) => {
          const cat = item.category || 'General';
          if (!categoryMap.has(cat)) {
            categoryMap.set(cat, []);
            if (item.description) {
              categoryDescMap.set(cat, item.description);
            }
          }
          categoryMap.get(cat)!.push(item.name);
        });

        const result: SkillCategory[] = [];
        categoryMap.forEach((skills, categoryName) => {
          result.push({
            id: categoryName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
            category: categoryName,
            description: categoryDescMap.get(categoryName),
            skills,
          });
        });

        localStorage.setItem(STORAGE_KEY, JSON.stringify(result));
        return result;
      } catch {
        return fallback;
      }
    };

    return withTimeout(fetchFromSupabase(), 2500, fallback);
  },

  getAllRawSkills: async (): Promise<SkillItem[]> => {
    if (!supabase) {
      const categories = await skillService.getSkills();
      const raw: SkillItem[] = [];
      categories.forEach((cat) => {
        cat.skills.forEach((name, idx) => {
          raw.push({
            id: `${cat.id}-${idx}`,
            category: cat.category,
            name,
            description: cat.description,
            displayOrder: idx + 1,
          });
        });
      });
      return raw;
    }

    try {
      const { data, error } = await supabase
        .from('skills')
        .select('*')
        .order('display_order', { ascending: true });

      if (error || !data) return [];
      return data.map((d: any) => ({
        id: d.id,
        category: d.category,
        name: d.name,
        icon: d.icon,
        description: d.description,
        displayOrder: d.display_order,
      }));
    } catch {
      return [];
    }
  },

  saveSkillCategories: async (categories: SkillCategory[]): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      localStorage.setItem('portfolio_local_skills', JSON.stringify(categories));
      return { success: true };
    }

    try {
      // Clear existing skills and bulk insert new
      await supabase.from('skills').delete().neq('id', '00000000-0000-0000-0000-000000000000');

      const rows: any[] = [];
      let order = 1;
      categories.forEach((cat) => {
        cat.skills.forEach((skillName) => {
          rows.push({
            id: `skill-${order}-${Date.now()}`,
            category: cat.category,
            name: skillName,
            description: cat.description || null,
            display_order: order++,
          });
        });
      });

      const { error } = await supabase.from('skills').insert(rows);
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to save skills' };
    }
  },

  addSkill: async (category: string, name: string, description?: string): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      const current = await skillService.getSkills();
      const existingCat = current.find((c) => c.category.toLowerCase() === category.toLowerCase());
      if (existingCat) {
        existingCat.skills.push(name);
      } else {
        current.push({
          id: category.toLowerCase().replace(/[^a-z0-9]/g, '-'),
          category,
          description,
          skills: [name],
        });
      }
      localStorage.setItem('portfolio_local_skills', JSON.stringify(current));
      return { success: true };
    }

    try {
      const { error } = await supabase.from('skills').insert({
        id: `skill-${Date.now()}`,
        category,
        name,
        description: description || null,
        display_order: 999,
      });

      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to add skill' };
    }
  },

  deleteSkill: async (category: string, skillName: string): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) {
      const current = await skillService.getSkills();
      const cat = current.find((c) => c.category === category);
      if (cat) {
        cat.skills = cat.skills.filter((s) => s !== skillName);
      }
      localStorage.setItem('portfolio_local_skills', JSON.stringify(current));
      return { success: true };
    }

    try {
      const { error } = await supabase
        .from('skills')
        .delete()
        .eq('category', category)
        .eq('name', skillName);

      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to delete skill' };
    }
  },
};
