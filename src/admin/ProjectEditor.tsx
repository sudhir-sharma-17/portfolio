import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Upload,
  FolderGit2,
  Layers,
  ChevronUp,
  ChevronDown,
  Eye,
  Check,
  Image as ImageIcon
} from 'lucide-react';
import { Project, ProjectSection, ProjectStatus } from '../types/portfolio';
import { projectService } from '../services/projectService';
import { storageService } from '../services/storageService';
import { validateProjectForm } from '../services/validation';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useToast } from '../components/common/Toast';
import { ProjectPreview } from './ProjectPreview';

interface ProjectEditorProps {
  initialProject?: Project | null;
  onBack: () => void;
  onSaved: () => void;
}

export const ProjectEditor: React.FC<ProjectEditorProps> = ({
  initialProject,
  onBack,
  onSaved,
}) => {
  const toast = useToast();
  const isEditing = !!initialProject;

  const defaultProjectState: Project = initialProject || {
    id: `project-${Date.now()}`,
    slug: '',
    title: '',
    category: 'AI / Software',
    shortDescription: '',
    technologies: ['React', 'TypeScript', 'Python'],
    featured: false,
    displayOrder: 99,
    status: 'published' as ProjectStatus,
    type: 'generic',
    accentColor: '#6366F1',
    overview: '',
    problem: '',
    approach: '',
    implementation: ['Engineered scalable microservices architecture.'],
    keyOutcomes: ['Sub-200ms response time under high load.'],
    githubUrl: '',
    demoUrl: '',
  };

  const [project, setProject] = useState<Project>(defaultProjectState);
  const [initialSnapshot] = useState<string>(JSON.stringify(defaultProjectState));
  const [isDirty, setIsDirty] = useState(false);
  const [showUnsavedModal, setShowUnsavedModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [techInput, setTechInput] = useState('');
  const [implInput, setImplInput] = useState('');
  const [outcomeInput, setOutcomeInput] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [galleryUrlInput, setGalleryUrlInput] = useState('');
  const [availableCategories, setAvailableCategories] = useState<string[]>(() =>
    projectService.getProjectCategories(initialProject ? [initialProject] : [])
  );
  const [newCategoryInput, setNewCategoryInput] = useState('');
  
  // 3-state save button: 'idle' | 'saving' | 'saved'
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [fieldErrors, setFieldErrors] = useState<{ [field: string]: string }>({});

  // Check dirty state on changes
  useEffect(() => {
    setIsDirty(JSON.stringify(project) !== initialSnapshot);
  }, [project, initialSnapshot]);

  const slugify = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleTitleChange = (newTitle: string) => {
    setProject((prev) => {
      const autoSlug = !isEditing && (!prev.slug || prev.slug === slugify(prev.title))
        ? slugify(newTitle)
        : prev.slug;
      return {
        ...prev,
        title: newTitle,
        slug: autoSlug,
        id: isEditing ? prev.id : (autoSlug || prev.id),
      };
    });
    if (fieldErrors.title) {
      setFieldErrors((prev) => ({ ...prev, title: '' }));
    }
  };

  const handleFieldChange = (field: keyof Project, value: any) => {
    setProject((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  // Technologies Handlers
  const handleAddTech = () => {
    const trimmed = techInput.trim();
    if (trimmed && !project.technologies.includes(trimmed)) {
      setProject((prev) => ({
        ...prev,
        technologies: [...prev.technologies, trimmed],
      }));
      setTechInput('');
    }
  };

  const handleRemoveTech = (tech: string) => {
    setProject((prev) => ({
      ...prev,
      technologies: prev.technologies.filter((t) => t !== tech),
    }));
  };

  // Implementation Highlights Handlers
  const handleAddImplementation = () => {
    const trimmed = implInput.trim();
    if (trimmed) {
      setProject((prev) => ({
        ...prev,
        implementation: [...prev.implementation, trimmed],
      }));
      setImplInput('');
    }
  };

  const handleRemoveImplementation = (index: number) => {
    setProject((prev) => ({
      ...prev,
      implementation: prev.implementation.filter((_, i) => i !== index),
    }));
  };

  // Key Outcomes Handlers
  const handleAddOutcome = () => {
    const trimmed = outcomeInput.trim();
    if (trimmed) {
      setProject((prev) => ({
        ...prev,
        keyOutcomes: [...prev.keyOutcomes, trimmed],
      }));
      setOutcomeInput('');
    }
  };

  const handleRemoveOutcome = (index: number) => {
    setProject((prev) => ({
      ...prev,
      keyOutcomes: prev.keyOutcomes.filter((_, i) => i !== index),
    }));
  };

  // Custom Sections Handlers
  const handleAddSection = () => {
    const newSection: ProjectSection = {
      id: `section-${Date.now()}`,
      projectId: project.id,
      sectionType: 'custom',
      title: 'New Section',
      content: '',
      displayOrder: (project.sections?.length || 0) + 1,
    };
    setProject((prev) => ({
      ...prev,
      sections: [...(prev.sections || []), newSection],
    }));
  };

  const handleSectionChange = (index: number, field: keyof ProjectSection, value: any) => {
    setProject((prev) => {
      const updated = [...(prev.sections || [])];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, sections: updated };
    });
  };

  const handleRemoveSection = (index: number) => {
    setProject((prev) => ({
      ...prev,
      sections: prev.sections?.filter((_, i) => i !== index),
    }));
  };

  const handleMoveSection = (index: number, direction: 'up' | 'down') => {
    const sections = project.sections || [];
    if (
      (direction === 'up' && index === 0) ||
      (direction === 'down' && index === sections.length - 1)
    ) return;

    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const updated = [...sections];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;

    setProject((prev) => ({ ...prev, sections: updated }));
  };

  // Cover Image Handlers
  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingCover(true);

    const { url, error } = await storageService.uploadFile(file, {
      folder: 'projects',
      maxSizeMB: 5,
      allowedTypes: ['jpg', 'jpeg', 'png', 'webp'],
    });

    setUploadingCover(false);

    if (error || !url) {
      toast.error(error || 'Failed to upload cover image.');
    } else {
      handleFieldChange('coverImageUrl', url);
      toast.success('Cover image uploaded successfully!');
    }
  };

  const handleRemoveCover = () => {
    handleFieldChange('coverImageUrl', '');
    toast.info('Cover image removed.');
  };

  const handleAddCategory = () => {
    const trimmed = newCategoryInput.trim();
    if (!trimmed) return;
    const updated = projectService.addProjectCategory(trimmed);
    setAvailableCategories(updated);
    handleFieldChange('category', trimmed);
    setNewCategoryInput('');
    toast.success(`Category "${trimmed}" added!`);
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingGallery(true);
    const uploadedUrls: string[] = [];

    for (const file of files) {
      const { url, error } = await storageService.uploadFile(file, {
        folder: 'projects',
        maxSizeMB: 5,
        allowedTypes: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
      });
      if (url) {
        uploadedUrls.push(url);
      } else {
        toast.error(error || `Failed to upload ${file.name}`);
      }
    }

    setUploadingGallery(false);
    e.target.value = '';

    if (uploadedUrls.length > 0) {
      setProject((prev) => ({
        ...prev,
        galleryUrls: [...(prev.galleryUrls || []), ...uploadedUrls],
      }));
      toast.success(`Added ${uploadedUrls.length} snapshot${uploadedUrls.length > 1 ? 's' : ''} to gallery!`);
    }
  };

  const handleAddGalleryUrl = () => {
    const url = galleryUrlInput.trim();
    if (!url) return;
    setProject((prev) => ({
      ...prev,
      galleryUrls: [...(prev.galleryUrls || []), url],
    }));
    setGalleryUrlInput('');
  };

  const handleRemoveGalleryImage = (index: number) => {
    setProject((prev) => ({
      ...prev,
      galleryUrls: (prev.galleryUrls || []).filter((_, i) => i !== index),
    }));
  };

  // Form Submit Handler
  const handleSaveSubmit = async (targetStatus?: ProjectStatus) => {
    const projectToSave: Project = {
      ...project,
      status: targetStatus || project.status || 'published',
    };

    // Run field validations
    const validation = validateProjectForm(projectToSave);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      toast.error('Please fix the validation errors before saving.');
      return;
    }

    setSaveState('saving');

    try {
      const res = await projectService.saveProject(projectToSave);
      if (res.success) {
        setSaveState('saved');
        setIsDirty(false);
        toast.success(
          isEditing
            ? `Project "${projectToSave.title}" saved successfully!`
            : `Project "${projectToSave.title}" created successfully!`
        );

        setTimeout(() => {
          setSaveState('idle');
          onSaved();
        }, 800);
      } else {
        setSaveState('idle');
        toast.error(res.error || 'Failed to save project.');
      }
    } catch (err: any) {
      setSaveState('idle');
      toast.error(err.message || 'An error occurred while saving.');
    }
  };

  const handleBackAttempt = () => {
    if (isDirty) {
      setShowUnsavedModal(true);
    } else {
      onBack();
    }
  };

  // If in Preview Mode, render ProjectPreview
  if (showPreview) {
    return (
      <ProjectPreview
        project={project}
        onBackToEditor={() => setShowPreview(false)}
        onPublishAndSave={async () => {
          await handleSaveSubmit('published');
          setShowPreview(false);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBackAttempt}
            className="p-2 rounded bg-surface border border-border hover:border-primary-dim text-primary-muted hover:text-primary transition-colors"
            title="Back to projects list"
            aria-label="Back to projects list"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-extrabold text-primary tracking-tight uppercase">
                {isEditing ? `Edit "${project.title}"` : 'Create New Project'}
              </h2>
              {isDirty && (
                <span className="w-2 h-2 rounded-full bg-accent animate-pulse" title="Unsaved changes" />
              )}
            </div>
            <span className="text-xs font-mono text-primary-dim uppercase">
              {isEditing ? `ID: ${project.id}` : 'Draft Specification'}
            </span>
          </div>
        </div>

        {/* Action Bar */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface hover:bg-surface-elevated border border-border text-xs font-mono font-semibold text-primary hover:text-primary transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-accent-light" />
            <span>PREVIEW</span>
          </button>

          <button
            type="button"
            onClick={handleBackAttempt}
            className="px-3.5 py-2 rounded-lg bg-surface border border-border text-xs font-mono text-primary-muted hover:text-primary transition-colors"
          >
            CANCEL
          </button>

          <button
            type="button"
            onClick={() => handleSaveSubmit()}
            disabled={saveState === 'saving'}
            className={`min-w-[130px] px-5 py-2.5 rounded-lg font-semibold text-xs font-mono tracking-wider uppercase transition-all shadow-lg flex items-center justify-center gap-2 ${
              saveState === 'saved'
                ? 'bg-emerald-600 text-white shadow-emerald-900/30'
                : 'bg-accent hover:bg-accent-hover text-white shadow-accent/20'
            }`}
          >
            {saveState === 'saving' && (
              <>
                <div className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>SAVING...</span>
              </>
            )}
            {saveState === 'saved' && (
              <>
                <Check className="w-4 h-4" />
                <span>SAVED ✓</span>
              </>
            )}
            {saveState === 'idle' && (
              <span>SAVE PROJECT</span>
            )}
          </button>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSaveSubmit();
        }}
        className="space-y-6"
      >
        {/* 1. Publishing Status & Basic Metadata */}
        <div className="card-silver-beam bg-surface border border-border rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <h3 className="text-xs font-mono font-semibold tracking-widest text-accent-light uppercase flex items-center gap-2">
              <FolderGit2 className="w-3.5 h-3.5" />
              <span>01 / GENERAL SPECIFICATION &amp; PUBLISHING</span>
            </h3>

            {/* Status Switch */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-primary-dim uppercase">Status:</span>
              <select
                value={project.status || 'published'}
                onChange={(e) => handleFieldChange('status', e.target.value as ProjectStatus)}
                className={`px-3 py-1 rounded text-xs font-mono font-semibold uppercase border transition-colors ${
                  project.status === 'draft'
                    ? 'bg-amber-950/50 border-amber-800/50 text-amber-300'
                    : 'bg-emerald-950/50 border-emerald-800/50 text-emerald-300'
                }`}
              >
                <option value="published">● Published (Live)</option>
                <option value="draft">○ Draft (Hidden)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={project.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Multilingual AI Chatbot"
                className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-sm transition-colors ${
                  fieldErrors.title ? 'border-red-500 focus:border-red-400' : 'border-border focus:border-accent'
                }`}
              />
              {fieldErrors.title && (
                <span className="text-[11px] text-red-400 font-mono mt-1 block">
                  {fieldErrors.title}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                URL Slug * (Unique Identifier)
              </label>
              <input
                type="text"
                required
                value={project.slug}
                onChange={(e) => handleFieldChange('slug', slugify(e.target.value))}
                placeholder="e.g. multilingual-ai-chatbot"
                className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-sm font-mono transition-colors ${
                  fieldErrors.slug ? 'border-red-500 focus:border-red-400' : 'border-border focus:border-accent'
                }`}
              />
              {fieldErrors.slug && (
                <span className="text-[11px] text-red-400 font-mono mt-1 block">
                  {fieldErrors.slug}
                </span>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase">
                Category *
              </label>
              <select
                value={project.category}
                onChange={(e) => handleFieldChange('category', e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-sm ${
                  fieldErrors.category ? 'border-red-500' : 'border-border focus:border-accent'
                }`}
              >
                {!availableCategories.includes(project.category) && project.category && (
                  <option value={project.category}>{project.category}</option>
                )}
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newCategoryInput}
                  onChange={(e) => setNewCategoryInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCategory();
                    }
                  }}
                  placeholder="Add new category (e.g. Robotics, SaaS)..."
                  className="flex-1 px-3 py-1.5 rounded-lg bg-[#0D0D0F] border border-border text-xs font-mono text-primary placeholder:text-primary-dim"
                />
                <button
                  type="button"
                  onClick={handleAddCategory}
                  className="px-3 py-1.5 rounded-lg bg-surface-elevated hover:bg-border border border-border text-[11px] font-mono font-semibold text-primary uppercase"
                >
                  + Add
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Interactive Visual Mockup Type
              </label>
              <select
                value={project.type}
                onChange={(e) => handleFieldChange('type', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-primary text-sm font-mono"
              >
                <option value="ai-chatbot">AI Chatbot Mockup</option>
                <option value="police-intelligence">Police Intelligence Map/Terminal</option>
                <option value="music-led">Music Audio Reactive LED Canvas</option>
                <option value="generic">Generic Interactive Mockup</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Short Description (Cards &amp; Previews) *
              </label>
              <textarea
                required
                rows={2}
                value={project.shortDescription}
                onChange={(e) => handleFieldChange('shortDescription', e.target.value)}
                placeholder="A concise summary of the system architecture..."
                className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-sm leading-relaxed ${
                  fieldErrors.shortDescription ? 'border-red-500' : 'border-border focus:border-accent'
                }`}
              />
            </div>

            {/* Display Order, Featured & Accent */}
            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-1 uppercase">
                Display Order
              </label>
              <span className="text-[11px] font-mono text-primary-dim block mb-2">
                Lower numbers appear first.
              </span>
              <input
                type="number"
                min="1"
                value={project.displayOrder ?? 1}
                onChange={(e) => handleFieldChange('displayOrder', parseInt(e.target.value) || 1)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-primary text-sm font-mono"
              />
            </div>

            <div className="flex flex-col justify-end">
              <label className="flex items-center gap-2.5 cursor-pointer py-3">
                <input
                  type="checkbox"
                  checked={project.featured}
                  onChange={(e) => handleFieldChange('featured', e.target.checked)}
                  className="w-4 h-4 rounded border-border text-accent focus:ring-accent"
                />
                <span className="text-xs font-mono font-semibold text-primary uppercase">
                  Featured on Homepage
                </span>
              </label>
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Accent Theme Color
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={project.accentColor || '#6366F1'}
                  onChange={(e) => handleFieldChange('accentColor', e.target.value)}
                  className="w-10 h-10 rounded border border-border bg-transparent cursor-pointer"
                />
                <input
                  type="text"
                  value={project.accentColor || '#6366F1'}
                  onChange={(e) => handleFieldChange('accentColor', e.target.value)}
                  className="flex-1 px-3.5 py-2 rounded-lg bg-surface-elevated border border-border text-xs font-mono text-primary"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 2. Technologies Tag Builder */}
        <div className="card-silver-beam bg-surface border border-border rounded-xl p-6 space-y-4">
          <h3 className="text-xs font-mono font-semibold tracking-widest text-accent-light uppercase">
            02 / TECH STACK CHIPS
          </h3>

          <div className="flex flex-wrap gap-2">
            {project.technologies.map((tech) => (
              <span
                key={tech}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-surface-elevated text-xs font-mono text-primary border border-border"
              >
                <span>{tech}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTech(tech)}
                  className="text-primary-dim hover:text-red-400"
                  aria-label={`Remove ${tech}`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2 max-w-md">
            <input
              type="text"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTech();
                }
              }}
              placeholder="Add technology (e.g. FastAPI, Vector DB)..."
              className="flex-1 px-3.5 py-2 rounded-lg bg-surface-elevated border border-border focus:border-accent text-primary text-xs font-mono"
            />
            <button
              type="button"
              onClick={handleAddTech}
              className="px-4 py-2 rounded-lg bg-surface-elevated hover:bg-border text-xs font-mono font-semibold text-primary border border-border uppercase"
            >
              + ADD
            </button>
          </div>
        </div>

        {/* 3. Media & URLs */}
        <div className="card-silver-beam bg-surface border border-border rounded-xl p-6 space-y-6">
          <h3 className="text-xs font-mono font-semibold tracking-widest text-accent-light uppercase">
            03 / COVER IMAGE &amp; REPOSITORY LINKS
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                GitHub Repository URL
              </label>
              <input
                type="url"
                value={project.githubUrl || ''}
                onChange={(e) => handleFieldChange('githubUrl', e.target.value)}
                placeholder="https://github.com/..."
                className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-xs font-mono ${
                  fieldErrors.githubUrl ? 'border-red-500' : 'border-border focus:border-accent'
                }`}
              />
              {fieldErrors.githubUrl && (
                <span className="text-[11px] text-red-400 font-mono mt-1 block">
                  {fieldErrors.githubUrl}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-mono font-medium text-primary-muted mb-2 uppercase">
                Live Demo / Deployment URL
              </label>
              <input
                type="url"
                value={project.demoUrl || ''}
                onChange={(e) => handleFieldChange('demoUrl', e.target.value)}
                placeholder="https://demo.example.com"
                className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-xs font-mono ${
                  fieldErrors.demoUrl ? 'border-red-500' : 'border-border focus:border-accent'
                }`}
              />
              {fieldErrors.demoUrl && (
                <span className="text-[11px] text-red-400 font-mono mt-1 block">
                  {fieldErrors.demoUrl}
                </span>
              )}
            </div>

            {/* Cover Image Manager with Preview and Remove */}
            <div className="md:col-span-2 space-y-3">
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase">
                Project Cover / Banner Image
              </label>

              {project.coverImageUrl ? (
                <div className="p-4 rounded-xl bg-surface-elevated border border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={project.coverImageUrl}
                      alt="Cover Preview"
                      className="w-16 h-12 rounded object-cover border border-border"
                    />
                    <div className="truncate max-w-sm">
                      <span className="text-xs font-mono text-primary block truncate">
                        {project.coverImageUrl}
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400">
                        Cover Image Active
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="relative px-3 py-2 sm:py-1.5 rounded bg-surface hover:bg-surface/80 border border-border text-xs font-mono text-primary hover:text-primary cursor-pointer touch-manipulation select-none transition-colors">
                      <span>{uploadingCover ? 'Uploading...' : 'Replace Image'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingCover}
                        onChange={handleCoverUpload}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={handleRemoveCover}
                      className="px-3 py-1.5 rounded bg-red-950/50 hover:bg-red-950/50 border border-red-800/50 text-red-400 text-xs font-mono transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <label className="relative inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 border border-border text-xs font-mono text-primary hover:text-primary cursor-pointer touch-manipulation select-none transition-colors">
                    <Upload className="w-3.5 h-3.5 text-accent-light" />
                    <span>{uploadingCover ? 'Uploading...' : 'Upload Cover Image (Max 5MB)'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingCover}
                      onChange={handleCoverUpload}
                      className="sr-only"
                    />
                  </label>
                  <input
                    type="url"
                    value={project.coverImageUrl || ''}
                    onChange={(e) => handleFieldChange('coverImageUrl', e.target.value)}
                    placeholder="Or paste direct image URL"
                    className="flex-1 w-full px-3.5 py-2 rounded-lg bg-surface-elevated border border-border text-xs font-mono text-primary-muted"
                  />
                </div>
              )}
            </div>

            {/* Project Snapshots Gallery (Multiple Images) */}
            <div className="md:col-span-2 space-y-3 pt-4 border-t border-border/70">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <label className="block text-xs font-mono font-medium text-primary-muted uppercase flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-accent-light" />
                    <span>Project Snapshots Gallery (Multiple Images)</span>
                  </label>
                  <p className="text-[11px] text-primary-dim font-mono mt-0.5">
                    Upload multiple UI screenshots or snapshots displayed inside the full project detail page.
                  </p>
                </div>
                <span className="text-[11px] font-mono text-primary-dim">
                  {(project.galleryUrls || []).length} snapshot{(project.galleryUrls || []).length === 1 ? '' : 's'}
                </span>
              </div>

              {(project.galleryUrls || []).length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {(project.galleryUrls || []).map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="group/snap relative aspect-[16/10] rounded-lg overflow-hidden border border-border bg-[#0D0D0F]"
                    >
                      <img
                        src={url}
                        alt={`Snapshot ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveGalleryImage(idx)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/80 border border-border text-zinc-300 hover:text-red-400 flex items-center justify-center text-xs font-bold"
                        title="Remove snapshot"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <label className="relative inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-surface-elevated hover:bg-border border border-border text-xs font-mono text-primary cursor-pointer touch-manipulation select-none transition-colors">
                  <Upload className="w-3.5 h-3.5 text-accent-light" />
                  <span>{uploadingGallery ? 'Uploading...' : 'Upload Multiple Snapshots'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploadingGallery}
                    onChange={handleGalleryUpload}
                    className="sr-only"
                  />
                </label>
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="url"
                    value={galleryUrlInput}
                    onChange={(e) => setGalleryUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddGalleryUrl();
                      }
                    }}
                    placeholder="Or paste snapshot image URL..."
                    className="flex-1 px-3.5 py-2 rounded-lg bg-surface-elevated border border-border text-xs font-mono text-primary-muted"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    className="px-3.5 py-2 rounded-lg bg-surface-elevated hover:bg-border border border-border text-xs font-mono font-semibold text-primary uppercase"
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Deep Case Study Sections */}
        <div className="card-silver-beam bg-surface border border-border rounded-xl p-6 space-y-6">
          <h3 className="text-xs font-mono font-semibold tracking-widest text-accent-light uppercase flex items-center gap-2">
            <Layers className="w-3.5 h-3.5" />
            <span>04 / CASE STUDY ARCHITECTURE &amp; DEEP-DIVE</span>
          </h3>

          <div className="space-y-6">
            <div>
              <label className="block text-xs font-mono font-medium text-accent-light mb-2 uppercase">
                01. Project Summary / Overview *
              </label>
              <textarea
                required
                rows={3}
                value={project.overview}
                onChange={(e) => handleFieldChange('overview', e.target.value)}
                className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-sm leading-relaxed font-sans ${
                  fieldErrors.overview ? 'border-red-500' : 'border-border focus:border-accent'
                }`}
              />
              {fieldErrors.overview && (
                <span className="text-[11px] text-red-400 font-mono mt-1 block">
                  {fieldErrors.overview}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-mono font-medium text-red-400 mb-2 uppercase">
                  02. The Problem / Challenge *
                </label>
                <textarea
                  required
                  rows={4}
                  value={project.problem}
                  onChange={(e) => handleFieldChange('problem', e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-sm leading-relaxed font-sans ${
                    fieldErrors.problem ? 'border-red-500' : 'border-border focus:border-accent'
                  }`}
                />
                {fieldErrors.problem && (
                  <span className="text-[11px] text-red-400 font-mono mt-1 block">
                    {fieldErrors.problem}
                  </span>
                )}
              </div>

              <div>
                <label className="block text-xs font-mono font-medium text-emerald-400 mb-2 uppercase">
                  03. The Approach / Methodology *
                </label>
                <textarea
                  required
                  rows={4}
                  value={project.approach}
                  onChange={(e) => handleFieldChange('approach', e.target.value)}
                  className={`w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border text-primary text-sm leading-relaxed font-sans ${
                    fieldErrors.approach ? 'border-red-500' : 'border-border focus:border-accent'
                  }`}
                />
                {fieldErrors.approach && (
                  <span className="text-[11px] text-red-400 font-mono mt-1 block">
                    {fieldErrors.approach}
                  </span>
                )}
              </div>
            </div>

            {/* Implementation Highlights */}
            <div className="space-y-3 pt-2">
              <label className="block text-xs font-mono font-medium text-primary-muted uppercase">
                04. Engineering &amp; Implementation Highlights
              </label>
              <div className="space-y-2">
                {project.implementation.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-accent/20 text-accent-light text-[10px] font-mono flex items-center justify-center flex-shrink-0">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => {
                        const updated = [...project.implementation];
                        updated[idx] = e.target.value;
                        handleFieldChange('implementation', updated);
                      }}
                      className="flex-1 px-3 py-1.5 rounded bg-surface-elevated border border-border text-xs text-primary"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImplementation(idx)}
                      className="p-1.5 text-primary-dim hover:text-red-400"
                      aria-label="Remove point"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={implInput}
                  onChange={(e) => setImplInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddImplementation();
                    }
                  }}
                  placeholder="Add engineering highlight..."
                  className="flex-1 px-3.5 py-2 rounded-lg bg-surface-elevated border border-border text-xs text-primary"
                />
                <button
                  type="button"
                  onClick={handleAddImplementation}
                  className="px-3.5 py-2 rounded-lg bg-surface-elevated hover:bg-border text-xs font-mono font-semibold text-primary border border-border uppercase"
                >
                  + Add Point
                </button>
              </div>
            </div>

            {/* Key Results / Outcomes */}
            <div className="space-y-3 pt-2">
              <label className="block text-xs font-mono font-medium text-emerald-400 uppercase">
                05. Key Results &amp; Verified Impact
              </label>
              <div className="space-y-2">
                {project.keyOutcomes.map((outcome, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded bg-emerald-950/50 text-emerald-400 text-[10px] font-mono flex items-center justify-center flex-shrink-0 border border-emerald-800/50">
                      ✓
                    </span>
                    <input
                      type="text"
                      value={outcome}
                      onChange={(e) => {
                        const updated = [...project.keyOutcomes];
                        updated[idx] = e.target.value;
                        handleFieldChange('keyOutcomes', updated);
                      }}
                      className="flex-1 px-3 py-1.5 rounded bg-surface-elevated border border-border text-xs text-primary"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveOutcome(idx)}
                      className="p-1.5 text-primary-dim hover:text-red-400"
                      aria-label="Remove outcome"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={outcomeInput}
                  onChange={(e) => setOutcomeInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddOutcome();
                    }
                  }}
                  placeholder="Add outcome / benchmark..."
                  className="flex-1 px-3.5 py-2 rounded-lg bg-surface-elevated border border-border text-xs text-primary"
                />
                <button
                  type="button"
                  onClick={handleAddOutcome}
                  className="px-3.5 py-2 rounded-lg bg-surface-elevated hover:bg-border text-xs font-mono font-semibold text-primary border border-border uppercase"
                >
                  + Add Outcome
                </button>
              </div>
            </div>

            {/* Custom Case Study Sections */}
            <div className="pt-4 border-t border-border space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-mono font-semibold text-primary-muted uppercase">
                    Custom Case Study Blocks
                  </h4>
                  <p className="text-[11px] font-mono text-primary-dim">
                    Add flexible sections (e.g. Architecture Deep Dive, Security, Benchmarks)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddSection}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-surface-elevated hover:bg-border text-xs font-mono text-primary border border-border"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ ADD SECTION</span>
                </button>
              </div>

              {project.sections && project.sections.length > 0 && (
                <div className="space-y-4 pt-2">
                  {project.sections.map((section, idx) => (
                    <div
                      key={section.id || idx}
                      className="p-4 rounded-xl bg-surface-elevated border border-border space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-1">
                          <input
                            type="text"
                            value={section.title}
                            onChange={(e) => handleSectionChange(idx, 'title', e.target.value)}
                            placeholder="Section Title"
                            className="px-3 py-1 rounded bg-surface border border-border text-xs font-bold text-primary flex-1"
                          />
                          <select
                            value={section.sectionType}
                            onChange={(e) => handleSectionChange(idx, 'sectionType', e.target.value)}
                            className="px-2 py-1 rounded bg-surface border border-border text-[11px] font-mono text-primary-muted"
                          >
                            <option value="overview">Overview</option>
                            <option value="problem">Problem</option>
                            <option value="approach">Approach</option>
                            <option value="architecture">Architecture</option>
                            <option value="implementation">Implementation</option>
                            <option value="technology">Technology</option>
                            <option value="result">Result</option>
                            <option value="custom">Custom</option>
                          </select>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleMoveSection(idx, 'up')}
                            disabled={idx === 0}
                            className="p-1 text-primary-dim hover:text-primary disabled:opacity-20"
                            aria-label="Move section up"
                          >
                            <ChevronUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMoveSection(idx, 'down')}
                            disabled={idx === project.sections!.length - 1}
                            className="p-1 text-primary-dim hover:text-primary disabled:opacity-20"
                            aria-label="Move section down"
                          >
                            <ChevronDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveSection(idx)}
                            className="p-1 text-primary-dim hover:text-red-400 ml-1"
                            aria-label="Remove section"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <textarea
                        rows={3}
                        value={section.content}
                        onChange={(e) => handleSectionChange(idx, 'content', e.target.value)}
                        placeholder="Section narrative / content..."
                        className="w-full px-3 py-2 rounded bg-surface border border-border text-xs text-primary"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-4 pt-4 border-t border-border">
          <button
            type="button"
            onClick={handleBackAttempt}
            className="px-4 py-2.5 rounded-lg bg-surface border border-border text-xs font-mono text-primary-muted hover:text-primary"
          >
            CANCEL
          </button>
          <button
            type="button"
            onClick={() => setShowPreview(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-surface hover:bg-surface-elevated border border-border text-xs font-mono font-semibold text-primary hover:text-primary transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-accent-light" />
            <span>PREVIEW</span>
          </button>
          <button
            type="submit"
            disabled={saveState === 'saving'}
            className={`min-w-[140px] px-8 py-3 rounded-lg font-semibold text-xs sm:text-sm font-mono tracking-wider uppercase transition-all shadow-lg flex items-center justify-center gap-2 ${
              saveState === 'saved'
                ? 'bg-emerald-600 text-white shadow-emerald-900/30'
                : 'bg-accent hover:bg-accent-hover text-white shadow-accent/20'
            }`}
          >
            {saveState === 'saving' && (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>SAVING...</span>
              </>
            )}
            {saveState === 'saved' && (
              <>
                <Check className="w-4 h-4" />
                <span>SAVED ✓</span>
              </>
            )}
            {saveState === 'idle' && (
              <span>SAVE PROJECT</span>
            )}
          </button>
        </div>
      </form>

      {/* Unsaved Changes Confirmation Modal */}
      <ConfirmModal
        isOpen={showUnsavedModal}
        title="Unsaved Changes"
        message="You have unsaved changes to this project. If you leave now, your recent changes will be lost."
        confirmLabel="LEAVE WITHOUT SAVING"
        cancelLabel="STAY AND EDIT"
        variant="warning"
        onConfirm={() => {
          setShowUnsavedModal(false);
          setIsDirty(false);
          onBack();
        }}
        onCancel={() => setShowUnsavedModal(false)}
      />
    </div>
  );
};
