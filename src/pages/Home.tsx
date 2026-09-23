import React from 'react';
import { Profile, Project, SkillCategory, Certification, Experience as ExperienceType, Education as EducationType, SocialLink, HeroModule } from '../types/portfolio';
import { Hero } from '../components/hero/Hero';
import { SelectedWork } from '../components/projects/SelectedWork';
import { About } from '../components/about/About';
import { Skills } from '../components/skills/Skills';
import { Experience } from '../components/experience/Experience';
import { Education } from '../components/education/Education';
import { Contact } from '../components/contact/Contact';

interface HomeProps {
  profile: Profile;
  projects: Project[];
  skills: SkillCategory[];
  certifications?: Certification[];
  experience: ExperienceType[];
  education: EducationType[];
  socialLinks: SocialLink[];
  heroModules?: HeroModule[];
  heroKey?: number;
  onSelectProject: (project: Project) => void;
  onNavigate: (route: string, sectionId?: string) => void;
}

export const Home: React.FC<HomeProps> = ({
  profile,
  projects,
  skills,
  certifications = [],
  experience,
  education,
  socialLinks,
  heroModules = [],
  heroKey = 0,
  onSelectProject,
  onNavigate,
}) => {
  return (
    <main>
      <Hero profile={profile} modules={heroModules} onNavigate={onNavigate} heroKey={heroKey} />
      <SelectedWork projects={projects} onSelectProject={onSelectProject} />
      <About profile={profile} />
      <Skills categories={skills} certifications={certifications} />
      <Experience experienceList={experience} />
      <Education educationList={education} />
      <Contact profile={profile} socialLinks={socialLinks} />
    </main>
  );
};
