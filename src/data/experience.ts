import { Experience } from '../types/portfolio';

export const experienceData: Experience[] = [
  {
    id: "exp-1",
    organization: "AI & Software Solutions Lab",
    role: "AI & Software Developer",
    period: "2023 — Present",
    startDate: "2023",
    endDate: "Present",
    description: "Developing intelligent web applications, natural language processing pipelines, and data-driven systems. Translating ambiguous technical requirements into modular, reliable production code.",
    achievements: [
      "Architected conversational NLP assistants reducing manual query triage overhead.",
      "Engineered responsive React web clients with state-of-the-art UX and performance.",
      "Collaborated on data models, SQL optimization, and backend API integration."
    ],
    technologies: ["React", "TypeScript", "Python", "NLP", "FastAPI", "SQL", "Tailwind CSS"],
  },
  {
    id: "exp-2",
    organization: "Hardware & IoT Innovation",
    role: "Embedded Systems & Electronics Project Lead",
    period: "2022 — 2023",
    startDate: "2022",
    endDate: "2023",
    description: "Led the design, prototyping, and firmware implementation of real-time microcontroller-driven smart lighting and audio-reactive systems.",
    achievements: [
      "Implemented fast digital signal processing (FFT) algorithms for music-reactive lighting.",
      "Designed clean power distribution circuits preventing voltage drop across long LED arrays.",
      "Authored modular C++/Arduino libraries for simplified hardware re-use."
    ],
    technologies: ["Arduino", "C++", "WS2812B", "DSP", "Electronics", "Circuit Design"],
  },
];
