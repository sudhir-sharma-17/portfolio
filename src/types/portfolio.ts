export interface AboutHighlight {
  title: string;
  desc: string;
  steps: [string, string, string];
}

export interface Profile {
  id?: string;
  name: string;
  headline: string;
  heroHeadlines?: string[];
  navSubtitle?: string;
  supportingText?: string;
  bio: string;
  location: string;
  email: string;
  phone?: string;
  whatsapp?: string;
  profileImageUrl?: string;
  heroImageUrl?: string;
  heroImageSize?: number;
  heroImageWidth?: number;
  heroImageOffsetX?: number;
  heroImageOffsetY?: number;
  heroImageFade?: number;
  heroContentOffsetX?: number;
  heroContentOffsetY?: number;
  heroContentScale?: number;
  heroLinesColor?: string;
  heroLineColors?: {
    leftPrimary?: string;
    leftSecondary?: string;
    rightPrimary?: string;
    rightSecondary?: string;
    bridges?: string;
    topBridge?: string;
    bottomBridge?: string;
  };
  showWebAnimation?: boolean;
  showWebAnimationMobile?: boolean;
  resumeUrl?: string;
  github?: string;
  linkedin?: string;
  status: string;
  isAvailable?: boolean;
  availabilityNote?: string;
  availabilityBadge?: string;
  aboutEyebrow?: string;
  aboutHeading?: string;
  aboutDescription?: string;
  aboutOpenFor?: string;
  aboutHighlights?: AboutHighlight[];
}

export interface ArchitectureStep {
  id: number;
  label: string;
  title: string;
  description: string;
  tag: string;
  iconType: 'user' | 'language' | 'nlp' | 'ai' | 'database' | 'response' | 'hardware' | 'sensor' | 'led';
}

export interface ProjectSection {
  id?: string;
  projectId?: string;
  sectionType: 'overview' | 'problem' | 'approach' | 'architecture' | 'implementation' | 'key_outcomes' | 'custom';
  title: string;
  content: string;
  displayOrder: number;
}

export type ProjectStatus = 'draft' | 'published';

export interface Project {
  id: string;
  slug: string;
  title: string;
  category: string;
  shortDescription: string;
  technologies: string[];
  coverImageUrl?: string;
  galleryUrls?: string[];
  featured?: boolean;
  displayOrder?: number;
  status?: ProjectStatus;
  
  // Case Study detailed fields
  overview: string;
  problem: string;
  approach: string;
  architectureFlow?: ArchitectureStep[];
  implementation: string[];
  keyOutcomes: string[];
  sections?: ProjectSection[];
  githubUrl?: string;
  demoUrl?: string;
  accentColor?: string;
  type: 'ai-chatbot' | 'police-intelligence' | 'music-led' | 'generic';
}

export interface SkillItem {
  id: string;
  category: string;
  name: string;
  icon?: string;
  description?: string;
  displayOrder?: number;
}

export interface SkillCategory {
  id: string;
  category: string;
  description?: string;
  skills: string[];
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
  certificateImageUrl?: string;
  description?: string;
  skills?: string[];
  displayOrder?: number;
  featured?: boolean;
}

export interface Experience {
  id: string;
  organization: string;
  role: string;
  period: string;
  startDate?: string;
  endDate?: string;
  description: string;
  achievements?: string[];
  technologies: string[];
  displayOrder?: number;
}

export interface Education {
  id: string;
  institution: string;
  institutionUrl?: string;
  degree: string;
  period: string;
  startDate?: string;
  endDate?: string;
  description: string;
  highlights?: string[];
  displayOrder?: number;
}

export interface SocialLink {
  id: string;
  name: string;
  url: string;
  icon: 'github' | 'linkedin' | 'email' | 'twitter' | string;
  handle?: string;
  displayOrder?: number;
}

export interface HeroModule {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  accentColor: string;
  icon: 'brain' | 'database' | 'layers' | 'cpu' | 'activity' | 'terminal' | 'code' | 'sparkles' | string;
  displayOrder?: number;
  positionId?: 'top-left' | 'top-right' | 'mid-right' | 'bottom-left' | 'bottom-right' | string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  category?: string;
  date?: string;
  description: string;
  imageUrl?: string;
  linkUrl?: string;
  linkLabel?: string;
  openInNewTab?: boolean;
  skills?: string[];
  displayOrder?: number;
}

export interface CustomSection {
  id: string;
  eyebrow: string;
  title: string;
  subtitle?: string;
  visible: boolean;
  displayOrder?: number;
  items: CustomSectionItem[];
}

export interface AdminUser {
  id: string;
  email: string;
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
}
