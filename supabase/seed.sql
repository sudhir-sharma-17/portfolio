-- ==============================================================================
-- SUDHIR SHARMA PORTFOLIO - SEED DATA SCRIPT
-- Populates database with Phase 1 initial portfolio content
-- ==============================================================================

-- 1. Insert Profile
INSERT INTO public.profiles (
    id, name, headline, supporting_text, bio, location, email, github_url, linkedin_url, status
) VALUES (
    'primary-profile',
    'SUDHIR SHARMA',
    'AI & SOFTWARE DEVELOPER',
    'Building intelligent software and practical technology solutions that solve real problems.',
    'I enjoy turning ideas into working systems—from AI-powered applications and intelligent interfaces to embedded and electronics projects. Focused on high-performance architectures, intuitive UX, and robust engineering.',
    'India',
    'sudhir.sharma.dev@example.com',
    'https://github.com',
    'https://linkedin.com',
    'Available for high-impact roles & collaborations'
) ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    headline = EXCLUDED.headline,
    supporting_text = EXCLUDED.supporting_text,
    bio = EXCLUDED.bio,
    location = EXCLUDED.location,
    email = EXCLUDED.email,
    github_url = EXCLUDED.github_url,
    linkedin_url = EXCLUDED.linkedin_url,
    status = EXCLUDED.status;

-- 2. Insert Projects
INSERT INTO public.projects (
    id, slug, title, category, short_description, technologies, featured, display_order, status, type, accent_color,
    overview, problem, approach, implementation, key_outcomes, architecture_flow, github_url, demo_url
) VALUES 
(
    'ksp-crime-bot',
    'ksp-crime-bot',
    'KSP Crime Bot',
    'AI / NLP / Civic Technology',
    'A multilingual AI-powered civic intelligence and grievance assistance system built to facilitate accessible citizen-to-police communication.',
    '["AI/ML", "NLP", "Python", "RAG", "Semantic Search", "FastAPI", "React", "Vector DB"]'::jsonb,
    true,
    1,
    'published',
    'ai-chatbot',
    '#5E6AD2',
    'KSP Crime Bot is a specialized multilingual AI assistant engineered to streamline civic query handling, incident reporting guidance, and public safety information access. By integrating advanced natural language processing (NLP), semantic embeddings, and verified knowledge bases, it enables citizens to communicate across regional languages while ensuring verified, hallucination-free guidance.',
    'Citizens frequently face friction navigating legal terminology, jurisdiction classifications, and municipal grievance procedures, particularly when language barriers exist. Standard administrative portals often fail to support mixed-script queries (e.g. conversational regional dialects), causing delays in citizen support.',
    'Engineered a robust AI pipeline incorporating multilingual language identification, sub-word tokenization, intent recognition, and retrieval-augmented generation (RAG) mapped to official law enforcement procedural guidelines. The frontend was developed using an agile vibe-coding / AI-assisted approach, prioritizing high accessibility and immediate conversational responsiveness.',
    '["Built multilingual NLP pipeline with sub-word tokenization capable of parsing mixed-script and regional vernacular inputs.", "Integrated vector search embeddings for retrieval-augmented generation (RAG) anchored strictly in verified procedural data.", "Implemented policy filtering and grounding validation to prevent hallucinated legal advice and enforce factual accuracy.", "Employed AI-assisted vibe-coding methodologies for rapid frontend interface creation and real-time streaming interaction."]'::jsonb,
    '["Seamless conversational navigation across multiple regional language inputs.", "Deterministic grounding in verified administrative knowledge bases.", "Low-latency streaming response delivery for real-time mobile and web access."]'::jsonb,
    '[
      {"id": 1, "label": "01. INGESTION", "title": "Citizen Query", "description": "Natural language text query submitted in regional language or transliterated script via web interface.", "tag": "Client Layer", "iconType": "user"},
      {"id": 2, "label": "02. DETECTION", "title": "Language & Script ID", "description": "Detects language, script variants, and transliteration (e.g., mixed regional scripts) for optimal tokenization.", "tag": "Inference Engine", "iconType": "language"},
      {"id": 3, "label": "03. PARSING", "title": "NLP Intent Engine", "description": "Semantic parsing, sub-word tokenization, entity extraction, and grievance categorization.", "tag": "NLP Pipeline", "iconType": "nlp"},
      {"id": 4, "label": "04. GROUNDING", "title": "RAG & Vector Search", "description": "Context-grounded retrieval from verified civic, legal, and procedural knowledge bases.", "tag": "LLM Orchestration", "iconType": "ai"},
      {"id": 5, "label": "05. VALIDATION", "title": "Policy & Safety Layer", "description": "Rule-based policy validation and grounded verification to prevent hallucinations and unverified advice.", "tag": "Backend & Data", "iconType": "database"},
      {"id": 6, "label": "06. RESPONSE", "title": "Localized Response", "description": "Streams synthesized, actionable procedural steps in the citizen''s selected language with verified contact info.", "tag": "Output Stream", "iconType": "response"}
    ]'::jsonb,
    'https://github.com/sudhir-sharma-17',
    NULL
),
(
    'ragavision',
    'ragavision',
    'RagaVision',
    'AI / Deep Learning / Audio DSP',
    'Explainable Indian classical raga classification and music therapy recommendation research prototype combining audio DSP, deep learning, and neuro-symbolic AI.',
    '["Python", "PyTorch", "Audio DSP", "Librosa", "Neuro-Symbolic AI", "XAI", "RAG", "React"]'::jsonb,
    true,
    2,
    'published',
    'music-led',
    '#8B5CF6',
    'RagaVision is an explainable AI and Music Information Retrieval (MIR) research prototype that classifies Indian classical ragas from audio recordings and provides structured therapeutic music recommendations. The system bridges raw acoustic feature extraction with rule-based musicological reasoning to deliver transparent, human-interpretable predictions and conversational insights.',
    'Indian classical music classification is deeply nuanced due to continuous pitch glides (meend), microtonal variations (shrutis), and performance-specific ornamentations. Traditional black-box neural networks often lack transparency and fail to provide musicological explanations or actionable therapeutic mappings to listeners.',
    'Constructed a dual Scholar/Listener neuro-symbolic pipeline. Raw audio undergoes tonic detection and pitch contour extraction, which feed simultaneously into neural acoustic representations and rule-based swara/aroha-avaroha grammar engines. Predictions are synthesized with explainable rationale, calmness/energy scores, exportable PDF reports, and an integrated RAG chatbot. The frontend was developed using an AI-assisted vibe-coding approach.',
    '["Engineered acoustic DSP pipeline extracting F0 contours, chromagrams, MFCCs, and spectral centroids using Librosa and custom filters.", "Built tonic detection and pitch normalization modules to map microtonal acoustic signals into discrete Indian classical swaras.", "Developed dual-pathway neuro-symbolic reasoning engine fusing neural representations with Aroha/Avaroha, Pakad, and Vadi/Samvadi rules.", "Implemented music therapy analysis generating qualitative calmness, focus, and energy ratings.", "Integrated interactive RAG-based chatbot and automated PDF reporting engine for transparent case breakdowns.", "Frontend interface developed with AI-assisted vibe-coding for responsive acoustic visualizations and chart rendering."]'::jsonb,
    '["Dual-pathway neuro-symbolic reasoning providing musicological transparency over black-box outputs.", "Comprehensive pitch contour and swara distribution visualizations in real-time.", "Interactive therapy scoring and automated exportable documentation."]'::jsonb,
    '[
      {"id": 1, "label": "01. UPLOAD", "title": "Audio Ingestion", "description": "User uploads acoustic audio file (WAV/MP3) for spectral decomposition.", "tag": "Audio Stage", "iconType": "sensor"},
      {"id": 2, "label": "02. EXTRACTION", "title": "Acoustic DSP", "description": "F0 pitch tracking, chromagram, MFCC, spectral centroid, and zero-crossing rate extraction.", "tag": "DSP Core", "iconType": "hardware"},
      {"id": 3, "label": "03. NORMALIZATION", "title": "Tonic & Swara Detection", "description": "Pitch normalization, tonic alignment, and note (swara) distribution mapping.", "tag": "Musicology Tier", "iconType": "nlp"},
      {"id": 4, "label": "04. DUAL PATHWAY", "title": "Scholar & Listener Engine", "description": "Parallel processing through grammar rules (Pakad, Vadi/Samvadi) and deep audio representations.", "tag": "Hybrid Pipeline", "iconType": "ai"},
      {"id": 5, "label": "05. REASONING", "title": "Neuro-Symbolic Fusion", "description": "Combines neural classification with rule-based symbolic reasoning for explainable predictions.", "tag": "Reasoning Layer", "iconType": "database"},
      {"id": 6, "label": "06. SYNTHESIS", "title": "Therapy & RAG Report", "description": "Generates calmness/energy scores, therapy recommendations, PDF dossier, and interactive RAG chat.", "tag": "Presentation Layer", "iconType": "response"}
    ]'::jsonb,
    'https://github.com/sudhir-sharma-17/Raga_classification.git',
    'https://drive.google.com/file/d/1gHjVmAoXudF1W4KauDAnqHD5pXPDOKQb/view?usp=sharing'
),
(
    'nyaya-sarthi',
    'nyaya-sarthi',
    'Nyaya-Sarthi',
    'AI / NLP / Legal Tech',
    'AI-assisted judicial case prioritization and brief generation platform developed for Mini Smart India Hackathon 2026.',
    '["Python", "Flask", "Scikit-learn", "BERT", "LLMs", "NLTK", "XAI", "React"]'::jsonb,
    false,
    3,
    'published',
    'police-intelligence',
    '#3B82F6',
    'Nyaya-Sarthi (''Your AI Partner for Smarter Justice'') is an AI-assisted judicial case prioritization and analysis prototype created for the Mini Smart India Hackathon 2026 (Problem Statement MSIH25036) by Team Justice Junction. The platform addresses judicial backlog by analyzing legal case filings, computing multi-factor urgency scores, clustering similar precedents, and generating concise case briefs under a strict ''AI assists — judges decide'' human-in-the-loop paradigm.',
    'Judicial systems face substantial case backlogs where urgent matters (such as imminent fundamental rights violations or senior citizen relief) can get buried in unprioritized filing queues. Manual docket screening consumes significant administrative hours.',
    'As the Backend & AI/ML Developer on Team Justice Junction, built the core NLP and intelligence pipeline: extracting structured legal attributes from unstructured petitions using BERT and NLTK, calculating multi-factor urgency vectors, clustering similar precedent cases, and delivering explainable decision rationale. The frontend user interface was developed and styled by team collaborators.',
    '["Engineered backend Flask API architecture and data ingestion pipelines for legal documents.", "Built NLP feature extraction models utilizing BERT embeddings and NLTK for legal document parsing.", "Developed multi-factor urgency scoring algorithm considering statutory urgency, time sensitivity, and party demographics.", "Implemented unsupervised clustering to identify semantically related historical cases and precedent links.", "Integrated explainable AI (XAI) feature attribution so judges can inspect the factors driving urgency scores."]'::jsonb,
    '["Automated extraction of key legal entities and domain classifications from unstructured case filings.", "Transparent, explainable multi-factor urgency index to assist docket scheduling.", "Strict adherence to human-in-the-loop governance (''AI assists — judges decide'')."]'::jsonb,
    '[
      {"id": 1, "label": "01. INTAKE", "title": "Case Petition Ingest", "description": "Unstructured case petition and affidavit documents uploaded into the system.", "tag": "Document Stage", "iconType": "user"},
      {"id": 2, "label": "02. NLP EXTRACTION", "title": "BERT & NLTK Parser", "description": "Extracts case domain, statutory sections, petitioner demographics, and relief sought.", "tag": "NLP Parser", "iconType": "nlp"},
      {"id": 3, "label": "03. SCORING", "title": "Urgency Vector Engine", "description": "Computes multi-factor urgency index based on statutory criteria, detainee status, and time sensitivity.", "tag": "Scoring Engine", "iconType": "ai"},
      {"id": 4, "label": "04. CLUSTERING", "title": "Precedent Linker", "description": "Clusters semantically similar past cases to suggest legal precedents and related dockets.", "tag": "Clustering Core", "iconType": "database"},
      {"id": 5, "label": "05. BRIEFING", "title": "Smart Brief Generator", "description": "Synthesizes structured one-page case summaries with highlighted key issues for judicial review.", "tag": "Briefing Tier", "iconType": "response"},
      {"id": 6, "label": "06. HUMAN REVIEW", "title": "Judicial Decision Loop", "description": "Presents explainable scoring and docket recommendations to judicial officers for final ruling.", "tag": "Human in Loop", "iconType": "user"}
    ]'::jsonb,
    'https://github.com/sudhir-sharma-17',
    NULL
),
(
    'auto-zoho',
    'auto-zoho',
    'Auto-Zoho',
    'Full-Stack / Automation / FinTech',
    'Automated Zoho expense processing platform with batch validation, OAuth synchronization, and error recovery.',
    '["FastAPI", "Python", "React", "Vite", "SQLAlchemy", "PostgreSQL", "Zoho APIs", "OAuth 2.0", "Render", "Brevo"]'::jsonb,
    false,
    4,
    'published',
    'generic',
    '#10B981',
    'Auto-Zoho is a full-stack business process automation platform built independently to eliminate repetitive manual entry in corporate expense management. It automates the parsing, master-data mapping, validation, and batch creation of expense records inside Zoho Expense via OAuth 2.0 REST APIs, with comprehensive failure tracking, retry mechanisms, and historical audit logs.',
    'Organizations processing large batches of monthly employee expense spreadsheets spend dozens of hours manually keying data, matching expense categories, reconciling GST rates, and fixing validation errors inside Zoho Expense, leading to human error and accounting delays.',
    'Designed and developed an end-to-end full-stack platform as sole developer. Users upload multi-row Excel sheets which are parsed, normalized against cached Zoho master data (merchants, categories, currencies), and validated for GST compliance. A pre-creation dry-run review allows human verification before executing bulk creation with rate-limit and duplicate handling. Crucially, the platform creates individual expense entries but leaves final report submission to human approval.',
    '["Architected backend using FastAPI, Python, SQLAlchemy, and PostgreSQL with robust OAuth 2.0 token management.", "Built Excel parsing engine with automated GST/NON-GST detection and category master-data fuzzy mapping.", "Engineered dry-run preview flow ensuring zero unverified writes to corporate accounting ledgers.", "Implemented resilient batch dispatching with rate-limit handling, duplicate prevention, and retry/resume support.", "Tested systematically across batch volumes of 5, 20, and ~200 records to confirm transaction integrity.", "Constructed automated failure reporting with downloadable error spreadsheets and email notifications via Brevo."]'::jsonb,
    '["Replaced manual row-by-row expense entry with automated multi-record batch processing.", "Zero unauthorized auto-submissions: final expense report submission remains strictly under user control.", "Complete audit trail with upload history and instant failed-row remediation."]'::jsonb,
    '[
      {"id": 1, "label": "01. UPLOAD", "title": "Excel File Ingestion", "description": "User uploads multi-record expense spreadsheet via React web interface.", "tag": "Ingest Layer", "iconType": "user"},
      {"id": 2, "label": "02. PARSING", "title": "Normalization & Validation", "description": "FastAPI backend parses rows, verifies dates, amounts, and GST/Non-GST tax compliance.", "tag": "Validation Core", "iconType": "nlp"},
      {"id": 3, "label": "03. MAPPING", "title": "Master Data Reconciliation", "description": "Matches merchant names, expense categories, and employee IDs against cached Zoho master data.", "tag": "Mapping Tier", "iconType": "database"},
      {"id": 4, "label": "04. DRY RUN", "title": "Interactive Preview", "description": "Presents validation warnings and preview table for human verification before commitment.", "tag": "Verification Stage", "iconType": "ai"},
      {"id": 5, "label": "05. DISPATCH", "title": "Rate-Limited Zoho Sync", "description": "Executes batched OAuth REST API calls to Zoho Expense with backoff and duplicate checks.", "tag": "API Sync", "iconType": "hardware"},
      {"id": 6, "label": "06. AUDIT", "title": "Log & Error Recovery", "description": "Logs upload history, error details, and provides one-click failed-record Excel download.", "tag": "Audit Logging", "iconType": "response"}
    ]'::jsonb,
    'https://github.com/sudhir-sharma-17/Auto-Zoho.git',
    NULL
)
ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title,
    category = EXCLUDED.category,
    short_description = EXCLUDED.short_description,
    technologies = EXCLUDED.technologies,
    featured = EXCLUDED.featured,
    display_order = EXCLUDED.display_order,
    status = EXCLUDED.status,
    type = EXCLUDED.type,
    accent_color = EXCLUDED.accent_color,
    overview = EXCLUDED.overview,
    problem = EXCLUDED.problem,
    approach = EXCLUDED.approach,
    implementation = EXCLUDED.implementation,
    key_outcomes = EXCLUDED.key_outcomes,
    architecture_flow = EXCLUDED.architecture_flow,
    github_url = EXCLUDED.github_url,
    demo_url = EXCLUDED.demo_url;

-- 3. Insert Skills
INSERT INTO public.skills (id, category, name, icon, description, display_order) VALUES
('skill-1', 'AI / ML', 'NLP', 'Brain', 'Intelligent systems and language processing', 1),
('skill-2', 'AI / ML', 'Generative AI', 'Sparkles', 'LLMs and synthetic generation', 2),
('skill-3', 'AI / ML', 'LLM Applications', 'Cpu', 'Practical agentic workflows', 3),
('skill-4', 'AI / ML', 'Prompt Engineering', 'Terminal', 'System prompt architecture', 4),
('skill-5', 'AI / ML', 'Vector Search & Embeddings', 'Database', 'Semantic vector space retrieval', 5),
('skill-6', 'AI / ML', 'RAG Systems', 'Layers', 'Retrieval-augmented knowledge systems', 6),

('skill-7', 'Development', 'Python', 'Code', 'Modern Python backend & AI pipelines', 1),
('skill-8', 'Development', 'JavaScript (ES6+)', 'Code2', 'Modern frontend JavaScript', 2),
('skill-9', 'Development', 'TypeScript', 'FileCode', 'Type-safe full-stack application development', 3),
('skill-10', 'Development', 'React', 'Layout', 'Component-driven reactive user interfaces', 4),
('skill-11', 'Development', 'SQL', 'Database', 'Relational database architecture & optimization', 5),
('skill-12', 'Development', 'FastAPI', 'Zap', 'High-throughput async Python APIs', 6),
('skill-13', 'Development', 'HTML5 / CSS3', 'Eye', 'Modern responsive layouts & styling', 7),
('skill-14', 'Development', 'RESTful APIs', 'Network', 'API contract design and integrations', 8),

('skill-15', 'Embedded', 'Arduino', 'Cpu', 'Microcontroller prototyping & firmware', 1),
('skill-16', 'Embedded', 'Microcontrollers (ESP32/AVR)', 'HardDrive', 'Embedded system architectures', 2),
('skill-17', 'Embedded', 'WS2812B LED Control', 'Sun', 'Addressable lighting protocols & timing', 3),
('skill-18', 'Embedded', 'Electronics & Circuit Prototyping', 'Activity', 'Breadboarding and circuit design', 4),
('skill-19', 'Embedded', 'DSP Basics', 'Radio', 'Signal filtering & Fast Fourier Transforms', 5),
('skill-20', 'Embedded', 'Hardware Debugging', 'Wrench', 'Oscilloscope and logic analyzer testing', 6),

('skill-21', 'Tools', 'Git', 'GitBranch', 'Version control & branch workflows', 1),
('skill-22', 'Tools', 'GitHub', 'Github', 'Collaboration & CI/CD workflows', 2),
('skill-23', 'Tools', 'VS Code', 'Monitor', 'Development environment customization', 3),
('skill-24', 'Tools', 'Vite', 'Zap', 'Next-generation frontend tooling', 4),
('skill-25', 'Tools', 'Linux CLI', 'Terminal', 'Shell scripting & server management', 5),
('skill-26', 'Tools', 'Postman', 'Send', 'API testing & automated contract validation', 6)
ON CONFLICT (id) DO UPDATE SET
    category = EXCLUDED.category,
    name = EXCLUDED.name,
    icon = EXCLUDED.icon,
    description = EXCLUDED.description,
    display_order = EXCLUDED.display_order;

-- 4. Insert Experiences
INSERT INTO public.experiences (
    id, organization, role, period, start_date, end_date, description, achievements, technologies, display_order
) VALUES
(
    'exp-1',
    'AI & Software Solutions Lab',
    'AI & Software Developer',
    '2023 — Present',
    '2023',
    'Present',
    'Developing intelligent web applications, natural language processing pipelines, and data-driven systems. Translating ambiguous technical requirements into modular, reliable production code.',
    '["Architected conversational NLP assistants reducing manual query triage overhead.", "Engineered responsive React web clients with state-of-the-art UX and performance.", "Collaborated on data models, SQL optimization, and backend API integration."]'::jsonb,
    '["React", "TypeScript", "Python", "NLP", "FastAPI", "SQL", "Tailwind CSS"]'::jsonb,
    1
),
(
    'exp-2',
    'Hardware & IoT Innovation',
    'Embedded Systems & Electronics Project Lead',
    '2022 — 2023',
    '2022',
    '2023',
    'Led the design, prototyping, and firmware implementation of real-time microcontroller-driven smart lighting and audio-reactive systems.',
    '["Implemented fast digital signal processing (FFT) algorithms for music-reactive lighting.", "Designed clean power distribution circuits preventing voltage drop across long LED arrays.", "Authored modular C++/Arduino libraries for simplified hardware re-use."]'::jsonb,
    '["Arduino", "C++", "WS2812B", "DSP", "Electronics", "Circuit Design"]'::jsonb,
    2
)
ON CONFLICT (id) DO UPDATE SET
    organization = EXCLUDED.organization,
    role = EXCLUDED.role,
    period = EXCLUDED.period,
    start_date = EXCLUDED.start_date,
    end_date = EXCLUDED.end_date,
    description = EXCLUDED.description,
    achievements = EXCLUDED.achievements,
    technologies = EXCLUDED.technologies,
    display_order = EXCLUDED.display_order;

-- 5. Insert Education
INSERT INTO public.education (
    id, institution, degree, period, start_date, end_date, description, highlights, display_order
) VALUES
(
    'edu-1',
    'Bachelor of Technology in Computer Science & Engineering',
    'Computer Science & Engineering',
    '2020 — 2024',
    '2020',
    '2024',
    'Rigorous foundation in computer science principles, data structures, algorithms, artificial intelligence, operating systems, and computer networks.',
    '["Specialized coursework in Artificial Intelligence & Natural Language Processing", "Capstone projects in AI systems and embedded microcontroller interfaces", "Active participant in technical symposiums and software hackathons"]'::jsonb,
    1
)
ON CONFLICT (id) DO UPDATE SET
    institution = EXCLUDED.institution,
    degree = EXCLUDED.degree,
    period = EXCLUDED.period,
    start_date = EXCLUDED.start_date,
    end_date = EXCLUDED.end_date,
    description = EXCLUDED.description,
    highlights = EXCLUDED.highlights,
    display_order = EXCLUDED.display_order;

-- 6. Insert Social Links
INSERT INTO public.social_links (id, platform, label, url, icon, display_order) VALUES
('github', 'GitHub', '@sudhir-sharma', 'https://github.com', 'github', 1),
('linkedin', 'LinkedIn', 'Sudhir Sharma', 'https://linkedin.com', 'linkedin', 2),
('email', 'Email', 'sudhir.sharma.dev@example.com', 'mailto:sudhir.sharma.dev@example.com', 'email', 3)
ON CONFLICT (id) DO UPDATE SET
    platform = EXCLUDED.platform,
    label = EXCLUDED.label,
    url = EXCLUDED.url,
    icon = EXCLUDED.icon,
    display_order = EXCLUDED.display_order;

-- 7. Insert Certifications
INSERT INTO public.certifications (
    id, name, issuer, issue_date, credential_id, credential_url, certificate_image_url, description, skills, display_order, featured
) VALUES
(
    'cert-1',
    'Deep Learning Specialization',
    'DeepLearning.AI / Coursera',
    '2023',
    'DL-AI-88392',
    'https://coursera.org/verify/specialization',
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=800&auto=format&fit=crop',
    'Comprehensive mastery of neural networks, deep convolutional models, sequence architectures (RNN/LSTM), and transformer attention mechanisms.',
    '["Deep Learning", "Neural Networks", "NLP", "Python", "TensorFlow"]'::jsonb,
    1,
    true
),
(
    'cert-2',
    'Generative AI with Large Language Models',
    'AWS & DeepLearning.AI',
    '2023',
    'GENAI-AWS-4921',
    'https://coursera.org/verify',
    'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?q=80&w=800&auto=format&fit=crop',
    'Foundational LLM lifecycle, fine-tuning techniques (LoRA/PEFT), RLHF alignment, and efficient inference deployment.',
    '["LLMs", "Generative AI", "Prompt Engineering", "Fine-Tuning", "RAG"]'::jsonb,
    2,
    true
),
(
    'cert-3',
    'Embedded Systems & Microcontroller Programming',
    'ARM University Program',
    '2022',
    'EMB-ARM-1104',
    'https://arm.com/education',
    'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=800&auto=format&fit=crop',
    'Low-level hardware interfacing, GPIO timers, ADC sampling, interrupt management, and direct register manipulation in C/C++.',
    '["C++", "Microcontrollers", "Embedded C", "Circuit Prototyping", "DSP"]'::jsonb,
    3,
    true
)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    issuer = EXCLUDED.issuer,
    issue_date = EXCLUDED.issue_date,
    credential_id = EXCLUDED.credential_id,
    credential_url = EXCLUDED.credential_url,
    certificate_image_url = EXCLUDED.certificate_image_url,
    description = EXCLUDED.description,
    skills = EXCLUDED.skills,
    display_order = EXCLUDED.display_order,
    featured = EXCLUDED.featured;
