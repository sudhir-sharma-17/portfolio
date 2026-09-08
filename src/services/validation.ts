/**
 * Production Validation Utilities
 */

export const isValidUrl = (url: string): boolean => {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return true; // Optional fields can be empty
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
};

export const isValidGitHubUrl = (url: string): boolean => {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return true; // Optional
  try {
    const parsed = new URL(trimmed);
    return (parsed.protocol === 'https:' || parsed.protocol === 'http:') && parsed.hostname.includes('github.com');
  } catch {
    return false;
  }
};

export const isValidEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

export const isValidSlug = (slug: string): boolean => {
  if (!slug || typeof slug !== 'string') return false;
  const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  return slugRegex.test(slug.trim());
};

export const validateProjectForm = (project: {
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  overview: string;
  problem: string;
  approach: string;
  githubUrl?: string;
  demoUrl?: string;
}): { valid: boolean; errors: { [field: string]: string } } => {
  const errors: { [field: string]: string } = {};

  if (!project.title.trim()) {
    errors.title = 'Project title is required.';
  } else if (project.title.length < 3) {
    errors.title = 'Project title must be at least 3 characters.';
  }

  if (!project.slug.trim()) {
    errors.slug = 'Project slug identifier is required.';
  } else if (!isValidSlug(project.slug)) {
    errors.slug = 'Slug must only contain lowercase letters, numbers, and single hyphens (e.g. "my-project").';
  }

  if (!project.category.trim()) {
    errors.category = 'Category is required.';
  }

  if (!project.shortDescription.trim()) {
    errors.shortDescription = 'Short description is required.';
  }

  if (!project.overview.trim()) {
    errors.overview = 'Case study overview is required.';
  }

  if (!project.problem.trim()) {
    errors.problem = 'Problem statement is required.';
  }

  if (!project.approach.trim()) {
    errors.approach = 'Approach methodology is required.';
  }

  if (project.githubUrl && !isValidUrl(project.githubUrl)) {
    errors.githubUrl = 'Please enter a valid GitHub repository URL (e.g. https://github.com/username/repo).';
  }

  if (project.demoUrl && !isValidUrl(project.demoUrl)) {
    errors.demoUrl = 'Please enter a valid live demo URL (e.g. https://demo.example.com).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateProfileForm = (profile: {
  name: string;
  headline: string;
  bio: string;
  location: string;
  email: string;
  github?: string;
  linkedin?: string;
}): { valid: boolean; errors: { [field: string]: string } } => {
  const errors: { [field: string]: string } = {};

  if (!profile.name.trim()) {
    errors.name = 'Full name is required.';
  }

  if (!profile.headline.trim()) {
    errors.headline = 'Hero headline is required.';
  }

  if (!profile.bio.trim()) {
    errors.bio = 'Biography is required.';
  }

  if (!profile.location.trim()) {
    errors.location = 'Location is required.';
  }

  if (!profile.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!isValidEmail(profile.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (profile.github && !isValidUrl(profile.github)) {
    errors.github = 'Please enter a valid GitHub URL.';
  }

  if (profile.linkedin && !isValidUrl(profile.linkedin)) {
    errors.linkedin = 'Please enter a valid LinkedIn URL.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};
