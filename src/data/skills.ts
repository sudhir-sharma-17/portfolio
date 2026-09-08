import { SkillCategory } from '../types/portfolio';

export const skillsData: SkillCategory[] = [
  {
    id: "ai-ml",
    category: "AI / ML",
    description: "Intelligent systems, language modeling, and conversational engines",
    skills: [
      "NLP",
      "Generative AI",
      "LLM Applications",
      "Prompt Engineering",
      "Vector Search & Embeddings",
      "RAG Systems",
    ],
  },
  {
    id: "development",
    category: "Development",
    description: "Modern web applications, APIs, and data architecture",
    skills: [
      "Python",
      "JavaScript (ES6+)",
      "TypeScript",
      "React",
      "SQL",
      "FastAPI",
      "HTML5 / CSS3",
      "RESTful APIs",
    ],
  },
  {
    id: "embedded",
    category: "Embedded",
    description: "Hardware microcontrollers, sensor integration, and lighting protocols",
    skills: [
      "Arduino",
      "Microcontrollers (ESP32/AVR)",
      "WS2812B LED Control",
      "Electronics & Circuit Prototyping",
      "DSP Basics",
      "Hardware Debugging",
    ],
  },
  {
    id: "tools",
    category: "Tools",
    description: "Developer workflows, version control, and environments",
    skills: [
      "Git",
      "GitHub",
      "VS Code",
      "Vite",
      "Linux CLI",
      "Postman",
    ],
  },
];
