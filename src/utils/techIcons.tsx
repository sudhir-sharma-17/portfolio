import React, { useState, useEffect } from 'react';
import { Sparkles, Cpu, Database, Globe, Terminal, Wrench } from 'lucide-react';

const CUSTOM_TECH_LOGOS_KEY = 'portfolio_custom_tech_logos';

const DEVICON_BASE = 'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons';
const SIMPLEICONS_BASE = 'https://cdn.simpleicons.org';

/**
 * Automatic tech name -> SVG logo URL map.
 * Uses Devicon for core developer tools & languages and SimpleIcons for modern AI/cloud tools.
 */
const AUTO_TECH_LOGO_RULES: Array<{ keywords: string[]; url: string }> = [
  { keywords: ['python'], url: `${DEVICON_BASE}/python/python-original.svg` },
  { keywords: ['typescript', 'ts'], url: `${DEVICON_BASE}/typescript/typescript-original.svg` },
  { keywords: ['javascript', 'js'], url: `${DEVICON_BASE}/javascript/javascript-original.svg` },
  { keywords: ['react'], url: `${DEVICON_BASE}/react/react-original.svg` },
  { keywords: ['next.js', 'nextjs', 'next js'], url: `${SIMPLEICONS_BASE}/nextdotjs/ffffff` },
  { keywords: ['node.js', 'nodejs', 'node js'], url: `${DEVICON_BASE}/nodejs/nodejs-original.svg` },
  { keywords: ['fastapi'], url: `${DEVICON_BASE}/fastapi/fastapi-original.svg` },
  { keywords: ['flask'], url: `${SIMPLEICONS_BASE}/flask/ffffff` },
  { keywords: ['django'], url: `${SIMPLEICONS_BASE}/django/44B78B` },
  { keywords: ['html5', 'html'], url: `${DEVICON_BASE}/html5/html5-original.svg` },
  { keywords: ['css3', 'css'], url: `${DEVICON_BASE}/css3/css3-original.svg` },
  { keywords: ['tailwind'], url: `${DEVICON_BASE}/tailwindcss/tailwindcss-original.svg` },
  { keywords: ['vite'], url: `${DEVICON_BASE}/vitejs/vitejs-original.svg` },
  { keywords: ['postgresql', 'postgres'], url: `${DEVICON_BASE}/postgresql/postgresql-original.svg` },
  { keywords: ['mysql'], url: `${DEVICON_BASE}/mysql/mysql-original.svg` },
  { keywords: ['mongodb', 'mongo'], url: `${DEVICON_BASE}/mongodb/mongodb-original.svg` },
  { keywords: ['redis'], url: `${DEVICON_BASE}/redis/redis-original.svg` },
  { keywords: ['sqlite'], url: `${DEVICON_BASE}/sqlite/sqlite-original.svg` },
  { keywords: ['supabase'], url: `${SIMPLEICONS_BASE}/supabase/3ECF8E` },
  { keywords: ['firebase'], url: `${DEVICON_BASE}/firebase/firebase-plain.svg` },
  { keywords: ['git'], url: `${DEVICON_BASE}/git/git-original.svg` },
  { keywords: ['github'], url: `${SIMPLEICONS_BASE}/github/ffffff` },
  { keywords: ['vs code', 'vscode', 'visual studio code'], url: `${DEVICON_BASE}/vscode/vscode-original.svg` },
  { keywords: ['postman'], url: `${DEVICON_BASE}/postman/postman-original.svg` },
  { keywords: ['docker'], url: `${DEVICON_BASE}/docker/docker-original.svg` },
  { keywords: ['kubernetes', 'k8s'], url: `${DEVICON_BASE}/kubernetes/kubernetes-plain.svg` },
  { keywords: ['aws', 'amazon web services'], url: `${DEVICON_BASE}/amazonwebservices/amazonwebservices-plain-wordmark.svg` },
  { keywords: ['gcp', 'google cloud'], url: `${DEVICON_BASE}/googlecloud/googlecloud-original.svg` },
  { keywords: ['azure'], url: `${DEVICON_BASE}/azure/azure-original.svg` },
  { keywords: ['vercel'], url: `${SIMPLEICONS_BASE}/vercel/ffffff` },
  { keywords: ['cloudflare'], url: `${SIMPLEICONS_BASE}/cloudflare/F38020` },
  { keywords: ['linux'], url: `${DEVICON_BASE}/linux/linux-original.svg` },
  { keywords: ['arduino'], url: `${DEVICON_BASE}/arduino/arduino-original.svg` },
  { keywords: ['esp32', 'espressif'], url: `${SIMPLEICONS_BASE}/espressif/E7352C` },
  { keywords: ['raspberry pi'], url: `${DEVICON_BASE}/raspberrypi/raspberrypi-original.svg` },
  { keywords: ['c++', 'cpp'], url: `${DEVICON_BASE}/cplusplus/cplusplus-original.svg` },
  { keywords: ['java'], url: `${DEVICON_BASE}/java/java-original.svg` },
  { keywords: ['golang', 'go '], url: `${DEVICON_BASE}/go/go-original.svg` },
  { keywords: ['rust'], url: `${SIMPLEICONS_BASE}/rust/ffffff` },
  { keywords: ['pytorch', 'torch'], url: `${DEVICON_BASE}/pytorch/pytorch-original.svg` },
  { keywords: ['tensorflow'], url: `${DEVICON_BASE}/tensorflow/tensorflow-original.svg` },
  { keywords: ['scikit-learn', 'sklearn'], url: `${DEVICON_BASE}/scikitlearn/scikitlearn-original.svg` },
  { keywords: ['pandas'], url: `${DEVICON_BASE}/pandas/pandas-original.svg` },
  { keywords: ['numpy'], url: `${DEVICON_BASE}/numpy/numpy-original.svg` },
  { keywords: ['opencv'], url: `${DEVICON_BASE}/opencv/opencv-original.svg` },
  { keywords: ['langchain'], url: `${SIMPLEICONS_BASE}/langchain/1C3C3C` },
  { keywords: ['hugging face', 'huggingface'], url: `${SIMPLEICONS_BASE}/huggingface/FFD21E` },
  { keywords: ['openai', 'chatgpt'], url: `${SIMPLEICONS_BASE}/openai/ffffff` },
  { keywords: ['anthropic', 'claude'], url: `${SIMPLEICONS_BASE}/anthropic/ffffff` },
  { keywords: ['gemini'], url: `${SIMPLEICONS_BASE}/googlegemini/8E75B2` },
  { keywords: ['figma'], url: `${DEVICON_BASE}/figma/figma-original.svg` },
  { keywords: ['graphql'], url: `${DEVICON_BASE}/graphql/graphql-plain.svg` },
  { keywords: ['prisma'], url: `${SIMPLEICONS_BASE}/prisma/ffffff` },
  { keywords: ['antigravity'], url: `${SIMPLEICONS_BASE}/google/ffffff` },
];

export const getCustomTechLogos = (): Record<string, string> => {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(CUSTOM_TECH_LOGOS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {}
  return {};
};

export const saveCustomTechLogo = (techName: string, logoUrl: string) => {
  if (typeof window === 'undefined') return;
  try {
    const key = techName.trim().toLowerCase();
    if (!key) return;
    const current = getCustomTechLogos();
    if (logoUrl.trim()) {
      current[key] = logoUrl.trim();
    } else {
      delete current[key];
    }
    localStorage.setItem(CUSTOM_TECH_LOGOS_KEY, JSON.stringify(current));
    window.dispatchEvent(new CustomEvent('portfolio-tech-logos-changed', { detail: current }));
  } catch {}
};

export const resolveTechLogoUrl = (
  techName: string,
  customMap?: Record<string, string>
): string | null => {
  const normalized = techName.trim().toLowerCase();
  if (!normalized) return null;

  const map = customMap ?? getCustomTechLogos();
  if (map[normalized]) {
    return map[normalized];
  }

  for (const rule of AUTO_TECH_LOGO_RULES) {
    for (const kw of rule.keywords) {
      if (kw === 'git' && normalized.includes('github')) continue;
      if (kw === 'java' && normalized.includes('javascript')) continue;
      if (normalized === kw || normalized.includes(kw)) {
        return rule.url;
      }
    }
  }

  return null;
};

const FallbackTechSymbol: React.FC<{ name: string; className?: string }> = ({
  name,
  className = 'w-3.5 h-3.5',
}) => {
  const lower = name.toLowerCase();
  if (
    lower.includes('ai') ||
    lower.includes('nlp') ||
    lower.includes('llm') ||
    lower.includes('rag') ||
    lower.includes('prompt') ||
    lower.includes('generative') ||
    lower.includes('ml')
  ) {
    return <Sparkles className={`${className} text-accent-light`} />;
  }
  if (
    lower.includes('sql') ||
    lower.includes('vector') ||
    lower.includes('data') ||
    lower.includes('db')
  ) {
    return <Database className={`${className} text-cyan-400`} />;
  }
  if (
    lower.includes('embedded') ||
    lower.includes('avr') ||
    lower.includes('mcu') ||
    lower.includes('circuit') ||
    lower.includes('hardware')
  ) {
    return <Cpu className={`${className} text-purple-400`} />;
  }
  if (lower.includes('api') || lower.includes('rest') || lower.includes('web')) {
    return <Globe className={`${className} text-emerald-400`} />;
  }
  if (lower.includes('debug') || lower.includes('tool')) {
    return <Wrench className={`${className} text-amber-400`} />;
  }
  return <Terminal className={`${className} text-zinc-400`} />;
};

export const TechBadgeIcon: React.FC<{
  name: string;
  customLogos?: Record<string, string>;
  className?: string;
}> = ({ name, customLogos, className = 'w-3.5 h-3.5' }) => {
  const [customMap, setCustomMap] = useState<Record<string, string>>(
    () => customLogos ?? getCustomTechLogos()
  );
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (customLogos) {
      setCustomMap(customLogos);
      setImgFailed(false);
    }
  }, [customLogos]);

  useEffect(() => {
    const sync = () => {
      setCustomMap(getCustomTechLogos());
      setImgFailed(false);
    };
    window.addEventListener('portfolio-tech-logos-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('portfolio-tech-logos-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const logoUrl = resolveTechLogoUrl(name, customMap);

  if (!logoUrl || imgFailed) {
    return <FallbackTechSymbol name={name} className={className} />;
  }

  return (
    <img
      src={logoUrl}
      alt=""
      aria-hidden="true"
      loading="lazy"
      onError={() => setImgFailed(true)}
      className={`${className} object-contain flex-shrink-0`}
    />
  );
};
