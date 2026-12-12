import { Project, ProjectSection, ProjectStatus } from '../types/portfolio';
import { projectsData } from '../data/projects';
import { supabase } from './supabase';
import { withTimeout } from './serviceUtils';

const PROJECT_CATEGORIES_KEY = 'portfolio_project_categories';
const DEFAULT_PROJECT_CATEGORIES = [
  'AI / NLP / Legal Tech',
  'Full-Stack / Automation / FinTech',
  'AI / Deep Learning / Audio DSP',
  'AI / Software',
  'Embedded Systems',
  'Web Application',
];

const getCachedOrFallbackProjects = (includeDrafts: boolean): Project[] => {
  const local = localStorage.getItem('portfolio_local_projects');
  let dataset: Project[] = projectsData.map((p) => ({
    ...p,
    status: p.status || 'published',
  }));

  if (local) {
    try {
      dataset = JSON.parse(local);
    } catch {}
  }

  dataset.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  return includeDrafts ? dataset : dataset.filter((p) => p.status !== 'draft');
};

export const projectService = {
  /**
   * Get all projects.
   * @param includeDrafts Set to true for admin dashboard; false for public portfolio.
   */
  getProjects: async (includeDrafts: boolean = false): Promise<Project[]> => {
    const fallback = getCachedOrFallbackProjects(includeDrafts);
    const client = supabase;
    if (!client) {
      return fallback;
    }

    const fetchFromSupabase = async (): Promise<Project[]> => {
      try {
        let query = client
          .from('projects')
          .select('*')
          .order('display_order', { ascending: true });

        if (!includeDrafts) {
          query = query.eq('status', 'published');
        }

        const { data, error } = await query;

        if (error || !data) {
          return fallback;
        }

        if (data.length === 0) {
          const localRaw = localStorage.getItem('portfolio_local_projects');
          if (localRaw === '[]') return [];
          return fallback;
        }

        const mapped: Project[] = data.map((item: any): Project => {
          const cached = fallback.find((f) => f.id === item.id);
          return {
            id: item.id,
            slug: item.slug,
            title: item.title,
            category: item.category,
            shortDescription: item.short_description || '',
            technologies: Array.isArray(item.technologies) ? item.technologies : [],
            coverImageUrl: item.cover_image_url || undefined,
            galleryUrls: Array.isArray(item.gallery_urls)
              ? item.gallery_urls
              : cached?.galleryUrls || [],
            githubUrl: item.github_url || undefined,
            demoUrl: item.demo_url || undefined,
            featured: item.featured ?? false,
            displayOrder: item.display_order ?? 0,
            status: (item.status === 'draft' ? 'draft' : 'published') as ProjectStatus,
            type: item.type || 'generic',
            accentColor: item.accent_color || '#6366F1',
            overview: item.overview || '',
            problem: item.problem || '',
            approach: item.approach || '',
            implementation: Array.isArray(item.implementation) ? item.implementation : [],
            keyOutcomes: Array.isArray(item.key_outcomes) ? item.key_outcomes : [],
            architectureFlow: Array.isArray(item.architecture_flow) ? item.architecture_flow : undefined,
          };
        });

        mapped.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
        if (includeDrafts) {
          localStorage.setItem('portfolio_local_projects', JSON.stringify(mapped));
        }
        return mapped;
      } catch (err) {
        return fallback;
      }
    };

    return withTimeout(fetchFromSupabase(), 2500, fallback);
  },

  getProjectBySlug: async (slug: string, includeDrafts: boolean = false): Promise<Project | null> => {
    const all = await projectService.getProjects(includeDrafts);
    const project = all.find((p) => p.slug === slug);
    if (!project) return null;

    if (supabase) {
      try {
        const { data: sectionsData } = await supabase
          .from('project_sections')
          .select('*')
          .eq('project_id', project.id)
          .order('display_order', { ascending: true });

        if (sectionsData && sectionsData.length > 0) {
          project.sections = sectionsData.map((s: any) => ({
            id: s.id,
            projectId: s.project_id,
            sectionType: s.section_type,
            title: s.title,
            content: s.content,
            displayOrder: s.display_order,
          }));
        }
      } catch (err) {
        console.warn('Could not load sections from Supabase:', err);
      }
    }

    return project;
  },

  saveProject: async (project: Project): Promise<{ success: boolean; error?: string }> => {
    const safeProject: Project = {
      ...project,
      status: project.status || 'published',
    };

    const current = getCachedOrFallbackProjects(true);
    const existingIdx = current.findIndex((p) => p.id === safeProject.id);
    const updated =
      existingIdx >= 0
        ? current.map((p, i) => (i === existingIdx ? safeProject : p))
        : [...current, safeProject];
    localStorage.setItem('portfolio_local_projects', JSON.stringify(updated));

    if (!supabase) {
      return { success: true };
    }

    try {
      const dbRecord: Record<string, any> = {
        id: safeProject.id,
        slug: safeProject.slug,
        title: safeProject.title,
        category: safeProject.category,
        short_description: safeProject.shortDescription,
        technologies: safeProject.technologies,
        cover_image_url: safeProject.coverImageUrl || null,
        gallery_urls: safeProject.galleryUrls || [],
        github_url: safeProject.githubUrl || null,
        demo_url: safeProject.demoUrl || null,
        featured: safeProject.featured ?? false,
        display_order: safeProject.displayOrder ?? 0,
        status: safeProject.status,
        type: safeProject.type || 'generic',
        accent_color: safeProject.accentColor || '#6366F1',
        overview: safeProject.overview,
        problem: safeProject.problem,
        approach: safeProject.approach,
        implementation: safeProject.implementation,
        key_outcomes: safeProject.keyOutcomes,
        architecture_flow: safeProject.architectureFlow || [],
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('projects').upsert(dbRecord);
      if (error) {
        if (error.message.includes('column') || error.code === 'PGRST204') {
          const fallbackRecord = { ...dbRecord };
          delete fallbackRecord.gallery_urls;
          const retry = await supabase.from('projects').upsert(fallbackRecord);
          if (retry.error) return { success: false, error: retry.error.message };
          if (safeProject.galleryUrls && safeProject.galleryUrls.length > 0) {
            return {
              success: false,
              error:
                'Project saved, but Supabase projects table is missing the gallery_urls column. Run the SQL migration in Supabase SQL Editor so screenshots sync to mobile.',
            };
          }
        } else {
          return { success: false, error: error.message };
        }
      }

      // If sections were provided, sync sections
      if (safeProject.sections && safeProject.sections.length > 0) {
        await projectService.saveProjectSections(safeProject.id, safeProject.sections);
      }

      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to save project' };
    }
  },

  deleteProject: async (id: string): Promise<{ success: boolean; error?: string }> => {
    const current = getCachedOrFallbackProjects(true);
    const updated = current.filter((p) => p.id !== id);
    localStorage.setItem('portfolio_local_projects', JSON.stringify(updated));

    if (!supabase) {
      return { success: true };
    }

    try {
      await supabase.from('project_sections').delete().eq('project_id', id);
      const { error } = await supabase.from('projects').delete().eq('id', id);
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to delete project' };
    }
  },

  saveProjectSections: async (
    projectId: string,
    sections: ProjectSection[]
  ): Promise<{ success: boolean; error?: string }> => {
    if (!supabase) return { success: true };

    try {
      await supabase.from('project_sections').delete().eq('project_id', projectId);

      const rows = sections.map((s, idx) => ({
        project_id: projectId,
        section_type: s.sectionType,
        title: s.title,
        content: s.content,
        display_order: idx + 1,
      }));

      const { error } = await supabase.from('project_sections').insert(rows);
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to save project sections' };
    }
  },

  reorderProjects: async (projects: Project[]): Promise<{ success: boolean; error?: string }> => {
    const updatedList = projects.map((p, idx) => ({
      ...p,
      displayOrder: idx + 1,
    }));

    if (!supabase) {
      localStorage.setItem('portfolio_local_projects', JSON.stringify(updatedList));
      return { success: true };
    }

    try {
      for (const p of updatedList) {
        await projectService.saveProject(p);
      }
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to reorder projects' };
    }
  },

  getProjectCategories: (projects: Project[] = []): string[] => {
    let saved: string[] | null = null;
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(PROJECT_CATEGORIES_KEY);
        if (raw !== null) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            saved = parsed.filter((c): c is string => typeof c === 'string' && c.trim().length > 0);
          }
        }
      } catch {}
    }
    const base = saved !== null ? saved : DEFAULT_PROJECT_CATEGORIES;
    const fromProjects = projects.map((p) => p.category).filter(Boolean);
    return Array.from(new Set([...base, ...fromProjects]));
  },

  addProjectCategory: (category: string): string[] => {
    const trimmed = category.trim();
    const current = projectService.getProjectCategories();
    if (!trimmed) return current;
    const next = Array.from(new Set([...current, trimmed]));
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(PROJECT_CATEGORIES_KEY, JSON.stringify(next));
      } catch {}
    }
    return next;
  },

  removeProjectCategory: (category: string): string[] => {
    const current = projectService.getProjectCategories();
    const next = current.filter((c) => c !== category);
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(PROJECT_CATEGORIES_KEY, JSON.stringify(next));
      } catch {}
    }
    return next;
  },
};
