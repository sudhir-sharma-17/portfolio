import { Project, ProjectSection, ProjectStatus } from '../types/portfolio';
import { projectsData } from '../data/projects';
import { supabase } from './supabase';

export const projectService = {
  /**
   * Get all projects.
   * @param includeDrafts Set to true for admin dashboard; false for public portfolio.
   */
  getProjects: async (includeDrafts: boolean = false): Promise<Project[]> => {
    if (!supabase) {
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

      // Ensure consistent display order sorting
      dataset.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

      if (!includeDrafts) {
        return dataset.filter((p) => p.status !== 'draft');
      }
      return dataset;
    }

    try {
      let query = supabase
        .from('projects')
        .select('*')
        .order('display_order', { ascending: true });

      if (!includeDrafts) {
        query = query.eq('status', 'published');
      }

      const { data, error } = await query;

      if (error || !data || data.length === 0) {
        console.warn('Supabase projects returned empty/error, using fallback dataset.', error);
        let fallback = projectsData.map((p) => ({
          ...p,
          status: p.status || 'published',
        }));
        const local = localStorage.getItem('portfolio_local_projects');
        if (local) {
          try {
            fallback = JSON.parse(local);
          } catch {}
        }
        fallback.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
        return includeDrafts ? fallback : fallback.filter((p) => p.status !== 'draft');
      }

      const mapped: Project[] = data.map((item: any): Project => ({
        id: item.id,
        slug: item.slug,
        title: item.title,
        category: item.category,
        shortDescription: item.short_description || '',
        technologies: Array.isArray(item.technologies) ? item.technologies : [],
        coverImageUrl: item.cover_image_url || undefined,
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
      }));

      mapped.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
      return mapped;
    } catch (err) {
      console.error('Failed to fetch projects from Supabase:', err);
      let fallback = projectsData.map((p) => ({
        ...p,
        status: p.status || 'published',
      }));
      const local = localStorage.getItem('portfolio_local_projects');
      if (local) {
        try {
          fallback = JSON.parse(local);
        } catch {}
      }
      fallback.sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
      return includeDrafts ? fallback : fallback.filter((p) => p.status !== 'draft');
    }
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

    if (!supabase) {
      const current = await projectService.getProjects(true);
      const existingIdx = current.findIndex((p) => p.id === safeProject.id);
      let updated: Project[];
      if (existingIdx >= 0) {
        updated = [...current];
        updated[existingIdx] = safeProject;
      } else {
        updated = [...current, safeProject];
      }
      localStorage.setItem('portfolio_local_projects', JSON.stringify(updated));
      return { success: true };
    }

    try {
      const dbRecord = {
        id: safeProject.id,
        slug: safeProject.slug,
        title: safeProject.title,
        category: safeProject.category,
        short_description: safeProject.shortDescription,
        technologies: safeProject.technologies,
        cover_image_url: safeProject.coverImageUrl || null,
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
        return { success: false, error: error.message };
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
    if (!supabase) {
      const current = await projectService.getProjects(true);
      const updated = current.filter((p) => p.id !== id);
      localStorage.setItem('portfolio_local_projects', JSON.stringify(updated));
      return { success: true };
    }

    try {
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
};
