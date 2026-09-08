# Sudhir Sharma — AI & Software Developer Portfolio

A high-performance, dark-mode developer portfolio and interactive showcase built with **React**, **TypeScript**, **Tailwind CSS**, and **Supabase**.

Features a full-fledged authenticated **CMS Admin Dashboard** (`#/admin`) allowing live updates to all portfolio data, case studies, technologies, career history, images, and resume documents without touching source code.

---

## 🚀 Quick Start (Local Development)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Local Development Server
```bash
npm run dev
```

The application will start on `http://localhost:5173`.

---

## ⚡ Supabase Setup & Database Configuration

Follow these steps to connect your portfolio to a free-tier Supabase PostgreSQL backend:

### Step 1: Create a Supabase Project
1. Go to [https://supabase.com](https://supabase.com) and create a free account.
2. Click **New Project** and name it (e.g. `sudhir-portfolio`).
3. Select your preferred database region and set a strong database password.

### Step 2: Run Database Schema Migrations
1. In the Supabase Dashboard, navigate to the **SQL Editor** tab from the left sidebar.
2. Click **New Query**.
3. Copy the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) and paste it into the editor.
4. Click **Run** (or `Ctrl + Enter`).
   * This creates all tables (`profiles`, `projects`, `project_sections`, `skills`, `experiences`, `education`, `social_links`).
   * Enables **Row Level Security (RLS)** with public read and authenticated-only write permissions.
   * Creates the `portfolio-assets` storage bucket and security policies.

### Step 3: Seed Initial Portfolio Content
1. In the **SQL Editor**, open a new query.
2. Copy the entire contents of [`supabase/seed.sql`](./supabase/seed.sql) and paste it.
3. Click **Run**.
   * Pre-populates your database with the initial Phase 1 portfolio projects, case study specifications, skills, experience, and bio.

### Step 4: Create Admin User Account
1. In the Supabase Dashboard, navigate to **Authentication** -> **Users**.
2. Click **Add User** -> **Create User**.
3. Enter your admin email (e.g. `your-email@example.com`) and a secure password.
4. Check **Auto Confirm User?** to immediately activate the login.

### Step 5: Configure Environment Variables
1. In the Supabase Dashboard, navigate to **Project Settings** -> **API**.
2. Copy the **Project URL** and **anon (public)** key.
3. Create a `.env` file in the root of the project by copying `.env.example`:
   ```bash
   cp .env.example .env
   ```
4. Fill in your Supabase credentials in `.env`:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
5. Restart your development server (`npm run dev`).

---

## 🛠️ Accessing the CMS Admin Dashboard

1. Open your browser and navigate to:
   ```text
   http://localhost:5173/#/admin
   ```
   *(or click the **CMS** link in the public website footer)*.
2. Enter your Supabase admin credentials created in Step 4.
   *(If Supabase credentials have not been configured yet, you can test the dashboard in demo mode with `admin@sudhirsharma.dev` / `admin123`)*.

### Available Admin Sections:
* **Dashboard Overview**: Metrics overview, recent updates, quick shortcuts, and live DB status indicator.
* **Profile Editor**: Live editing for Name, Headline, Bio, Location, Availability, Avatar image upload, and Resume PDF upload.
* **Projects & Case Studies**:
  * Create, edit, reorder, delete, and feature showcase projects.
  * Upload cover images with automatic file validation.
  * Manage deep case study specifications (Overview, Problem, Approach, Engineering Highlights, Key Outcomes, and Custom Sections).
* **Skills Management**: Organize skills by category (AI/ML, Development, Embedded, Tools, or custom categories) with interactive chip editors.
* **Work Experience**: Add, modify, and delete career milestones with bullet points and technology tags.
* **Education**: Manage academic qualifications, coursework, and honors.
* **Social Links**: Configure external channels, GitHub, LinkedIn, and email reachout targets.

---

## 🌐 Deploying to Vercel

1. Push your repository to GitHub:
   ```bash
   git add .
   git commit -m "Phase 2: Add CMS Admin Panel and Supabase Integration"
   git push origin main
   ```
2. Log into [Vercel](https://vercel.com) and click **Add New...** -> **Project**.
3. Select your GitHub repository.
4. In the **Environment Variables** section, add:
   * `VITE_SUPABASE_URL` = `https://your-project-id.supabase.co`
   * `VITE_SUPABASE_ANON_KEY` = `your-anon-public-key`
5. Click **Deploy**.

---

## 📂 Project Structure

```text
├── supabase/
│   ├── schema.sql              # Database schema, RLS policies, and storage setup
│   └── seed.sql                # Initial dataset seed script
├── src/
│   ├── admin/                  # CMS Admin Dashboard components
│   │   ├── AdminApp.tsx        # Top-level Admin state controller
│   │   ├── AdminLayout.tsx     # Responsive admin shell & navigation drawer
│   │   ├── Login.tsx           # Authenticated admin login
│   │   ├── DashboardOverview.tsx # Metrics, quick actions & overview
│   │   ├── ProfileEditor.tsx   # Bio, avatar & resume PDF manager
│   │   ├── ProjectsManager.tsx # Project list, reordering & deletion
│   │   ├── ProjectEditor.tsx   # Case study & architecture editor
│   │   ├── SkillsManager.tsx   # Categorized skills manager
│   │   ├── ExperienceManager.tsx # Work experience CRUD
│   │   ├── EducationManager.tsx  # Academic history CRUD
│   │   └── SocialLinksManager.tsx# External links CRUD
│   ├── services/               # Data & Storage Services
│   │   ├── supabase.ts         # Supabase client & auth helpers
│   │   ├── portfolioService.ts # Unified aggregator service
│   │   ├── profileService.ts   # Profile DB service
│   │   ├── projectService.ts   # Projects & sections DB service
│   │   ├── skillService.ts     # Skills DB service
│   │   ├── experienceService.ts# Experience DB service
│   │   ├── educationService.ts # Education DB service
│   │   ├── socialLinkService.ts# Social links DB service
│   │   └── storageService.ts   # File uploads (avatar, cover, resume)
│   ├── components/             # Public UI components (Phase 1 preserved)
│   ├── pages/                  # Public Home & ProjectDetail pages
│   ├── types/                  # TypeScript interface contracts
│   └── data/                   # Fallback initial datasets
├── .env.example                # Environment variables template
└── package.json
```

---

## 🔒 Security & Architecture

* **Zero Service-Role Keys Exposed**: Frontend exclusively uses Supabase anon key with strict Row Level Security.
* **Row Level Security (RLS)**: Public visitors have read-only (`SELECT`) access; only authenticated admins can `INSERT`, `UPDATE`, or `DELETE`.
* **Zero Downtime Fallback**: If Supabase credentials are missing or offline during local dev, the app gracefully falls back to mock datasets without crashing.
