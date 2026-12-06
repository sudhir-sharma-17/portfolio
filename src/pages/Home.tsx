import React from 'react';
import { Profile, Project, SkillCategory, Certification, Experience as ExperienceType, Education as EducationType, SocialLink, HeroModule, CustomSection } from '../types/portfolio';
import { DEFAULT_SECTION_ORDER, SectionKey } from '../services/sectionOrderService';
import { Hero } from '../components/hero/Hero';
import { SelectedWork } from '../components/projects/SelectedWork';
import { About } from '../components/about/About';
import { Skills } from '../components/skills/Skills';
import { Experience } from '../components/experience/Experience';
import { Education } from '../components/education/Education';
import { CustomSections } from '../components/custom/CustomSections';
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
  customSections?: CustomSection[];
  sectionOrder?: SectionKey[];
  heroKey?: number;
  isEditingHeroLayout?: boolean;
  onUpdateHeroProfile?: (updated: Profile) => void;
  onSaveHeroProfile?: (updated: Profile) => Promise<{ success: boolean; error?: string }>;
  onCloseHeroLayoutEditor?: () => void;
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
  customSections = [],
  sectionOrder = DEFAULT_SECTION_ORDER,
  heroKey = 0,
  isEditingHeroLayout = false,
  onUpdateHeroProfile,
  onSaveHeroProfile,
  onCloseHeroLayoutEditor,
  onSelectProject,
  onNavigate,
}) => {
  const renderSection = (key: SectionKey) => {
    switch (key) {
      case 'work':
        return <SelectedWork key="work" projects={projects} onSelectProject={onSelectProject} />;
      case 'about':
        return <About key="about" profile={profile} />;
      case 'skills':
        return <Skills key="skills" categories={skills} certifications={certifications} />;
      case 'experience':
        return <Experience key="experience" experienceList={experience} />;
      case 'education':
        return <Education key="education" educationList={education} />;
      case 'contact':
        return (
          <React.Fragment key="contact">
            <CustomSections sections={customSections} />
            <Contact profile={profile} socialLinks={socialLinks} />
          </React.Fragment>
        );
      default:
        return null;
    }
  };

  return (
    <main>
      <Hero
        profile={profile}
        modules={heroModules}
        onNavigate={onNavigate}
        heroKey={heroKey}
        isEditingLayout={isEditingHeroLayout}
        onUpdateProfile={onUpdateHeroProfile}
        onSaveLayout={onSaveHeroProfile}
        onCloseLayoutEditor={onCloseHeroLayoutEditor}
      />
      {sectionOrder.map((key) => renderSection(key))}
    </main>
  );
};
