import { Profile, Project, SkillCategory, Certification, Experience, Education, SocialLink, HeroModule } from '../types/portfolio';
import { profileService } from './profileService';
import { projectService } from './projectService';
import { skillService } from './skillService';
import { certificationService } from './certificationService';
import { experienceService } from './experienceService';
import { educationService } from './educationService';
import { socialLinkService } from './socialLinkService';
import { heroModuleService } from './heroModuleService';

/**
 * Unified Portfolio Service Layer
 * Directly communicates with Supabase tables and provides graceful fallbacks.
 */
export const portfolioService = {
  getProfile: (): Promise<Profile> => {
    return profileService.getProfile();
  },

  getProjects: (): Promise<Project[]> => {
    return projectService.getProjects();
  },

  getProjectBySlug: (slug: string): Promise<Project | null> => {
    return projectService.getProjectBySlug(slug);
  },

  getSkills: (): Promise<SkillCategory[]> => {
    return skillService.getSkills();
  },

  getCertifications: (): Promise<Certification[]> => {
    return certificationService.getCertifications();
  },

  getExperience: (): Promise<Experience[]> => {
    return experienceService.getExperience();
  },

  getEducation: (): Promise<Education[]> => {
    return educationService.getEducation();
  },

  getSocialLinks: (): Promise<SocialLink[]> => {
    return socialLinkService.getSocialLinks();
  },

  getHeroModules: (): Promise<HeroModule[]> => {
    return heroModuleService.getHeroModules();
  },
};

export { heroModuleService };

