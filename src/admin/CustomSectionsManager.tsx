import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Pencil,
  Eye,
  EyeOff,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  X,
  ArrowUp,
  ArrowDown,
  Tag,
} from 'lucide-react';
import { CustomSection, CustomSectionItem } from '../types/portfolio';
import { customSectionService } from '../services/customSectionService';
import { useToast } from '../components/common/Toast';

interface CustomSectionsManagerProps {
  initialSections: CustomSection[];
  onSectionsUpdated: (sections: CustomSection[]) => void;
}

export const CustomSectionsManager: React.FC<CustomSectionsManagerProps> = ({
  initialSections,
  onSectionsUpdated,
}) => {
  const toast = useToast();
  const [sections, setSections] = useState<CustomSection[]>(initialSections);
  const [saving, setSaving] = useState(false);

  // Section modal state
  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [secEyebrow, setSecEyebrow] = useState('');
  const [secTitle, setSecTitle] = useState('');
  const [secSubtitle, setSecSubtitle] = useState('');
  const [secVisible, setSecVisible] = useState(true);

  // Item modal state
  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [targetSectionId, setTargetSectionId] = useState<string | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [itemTitle, setItemTitle] = useState('');
  const [itemCategory, setItemCategory] = useState('');
  const [itemDate, setItemDate] = useState('');
  const [itemDescription, setItemDescription] = useState('');
  const [itemImageUrl, setItemImageUrl] = useState('');
  const [itemLinkUrl, setItemLinkUrl] = useState('');
  const [itemLinkLabel, setItemLinkLabel] = useState('');
  const [itemOpenInNewTab, setItemOpenInNewTab] = useState(true);
  const [itemSkillsText, setItemSkillsText] = useState('');

  const persistSections = async (next: CustomSection[], successMsg: string) => {
    setSaving(true);
    setSections(next);
    onSectionsUpdated(next);
    const res = await customSectionService.saveAllCustomSections(next);
    setSaving(false);
    if (res.success) {
      toast.success(successMsg);
    } else {
      toast.error(res.error || 'Failed to save custom sections');
    }
  };

  // Section CRUD
  const openNewSectionModal = () => {
    setEditingSectionId(null);
    setSecEyebrow('RESEARCH & PUBLICATIONS');
    setSecTitle('');
    setSecSubtitle('');
    setSecVisible(true);
    setSectionModalOpen(true);
  };

  const openEditSectionModal = (sec: CustomSection) => {
    setEditingSectionId(sec.id);
    setSecEyebrow(sec.eyebrow);
    setSecTitle(sec.title);
    setSecSubtitle(sec.subtitle || '');
    setSecVisible(sec.visible !== false);
    setSectionModalOpen(true);
  };

  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!secTitle.trim()) return;

    let next: CustomSection[];
    if (editingSectionId) {
      next = sections.map((s) =>
        s.id === editingSectionId
          ? {
              ...s,
              eyebrow: secEyebrow.trim().toUpperCase(),
              title: secTitle.trim().toUpperCase(),
              subtitle: secSubtitle.trim(),
              visible: secVisible,
            }
          : s
      );
      await persistSections(next, 'Section updated on Home screen');
    } else {
      const newSec: CustomSection = {
        id: `sec-${Date.now()}`,
        eyebrow: secEyebrow.trim().toUpperCase() || 'CUSTOM SECTION',
        title: secTitle.trim().toUpperCase(),
        subtitle: secSubtitle.trim(),
        visible: secVisible,
        displayOrder: sections.length,
        items: [],
      };
      next = [...sections, newSec];
      await persistSections(next, 'New section created! Add items to display it on Home.');
    }
    setSectionModalOpen(false);
  };

  const handleDeleteSection = async (id: string) => {
    const next = sections.filter((s) => s.id !== id).map((s, idx) => ({ ...s, displayOrder: idx }));
    await customSectionService.deleteCustomSection(id);
    await persistSections(next, 'Section deleted');
  };

  const handleToggleVisible = async (sec: CustomSection) => {
    const next = sections.map((s) => (s.id === sec.id ? { ...s, visible: !s.visible } : s));
    await persistSections(next, sec.visible ? 'Section hidden from Home' : 'Section visible on Home');
  };

  const handleMoveSection = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    const reordered = copy.map((s, idx) => ({ ...s, displayOrder: idx }));
    await persistSections(reordered, 'Section order updated');
  };

  // Item CRUD
  const openNewItemModal = (sectionId: string) => {
    setTargetSectionId(sectionId);
    setEditingItemId(null);
    setItemTitle('');
    setItemCategory('');
    setItemDate('');
    setItemDescription('');
    setItemImageUrl('');
    setItemLinkUrl('');
    setItemLinkLabel('VIEW DETAILS');
    setItemOpenInNewTab(true);
    setItemSkillsText('');
    setItemModalOpen(true);
  };

  const openEditItemModal = (sectionId: string, item: CustomSectionItem) => {
    setTargetSectionId(sectionId);
    setEditingItemId(item.id);
    setItemTitle(item.title);
    setItemCategory(item.category || '');
    setItemDate(item.date || '');
    setItemDescription(item.description || '');
    setItemImageUrl(item.imageUrl || '');
    setItemLinkUrl(item.linkUrl || '');
    setItemLinkLabel(item.linkLabel || 'VIEW DETAILS');
    setItemOpenInNewTab(item.openInNewTab !== false);
    setItemSkillsText((item.skills || []).join(', '));
    setItemModalOpen(true);
  };

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetSectionId || !itemTitle.trim()) return;

    const parsedSkills = itemSkillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const rawLink = itemLinkUrl.trim();
    const normalizedLink =
      rawLink && !/^https?:\/\//i.test(rawLink) && !rawLink.startsWith('/') && !rawLink.startsWith('#')
        ? `https://${rawLink}`
        : rawLink;

    const next = sections.map((sec) => {
      if (sec.id !== targetSectionId) return sec;
      const itemData: CustomSectionItem = {
        id: editingItemId || `item-${Date.now()}`,
        title: itemTitle.trim(),
        category: itemCategory.trim(),
        date: itemDate.trim(),
        description: itemDescription.trim(),
        imageUrl: itemImageUrl.trim(),
        linkUrl: normalizedLink,
        linkLabel: itemLinkLabel.trim() || 'VIEW DETAILS',
        openInNewTab: itemOpenInNewTab,
        skills: parsedSkills,
        displayOrder: editingItemId
          ? sec.items.find((i) => i.id === editingItemId)?.displayOrder ?? sec.items.length
          : sec.items.length,
      };

      const updatedItems = editingItemId
        ? sec.items.map((i) => (i.id === editingItemId ? itemData : i))
        : [...sec.items, itemData];

      return { ...sec, items: updatedItems };
    });

    await persistSections(next, editingItemId ? 'Item updated' : 'Item added to section');
    setItemModalOpen(false);
  };

  const handleDeleteItem = async (sectionId: string, itemId: string) => {
    const next = sections.map((sec) =>
      sec.id === sectionId
        ? { ...sec, items: sec.items.filter((i) => i.id !== itemId) }
        : sec
    );
    await persistSections(next, 'Item removed');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-silver-beam bg-surface border border-border rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-primary uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-5 h-5 text-accent-light" />
            <span>Home Screen Custom Sections</span>
          </h2>
          <p className="text-xs text-primary-muted mt-1">
            Add new sections to your public Home screen (e.g., Research Papers, Publications, Hackathons, Open Source) with images, links, and skill tags.
          </p>
        </div>

        <button
          type="button"
          onClick={openNewSectionModal}
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold text-xs tracking-wider uppercase transition-colors flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Section</span>
        </button>
      </div>

      {/* Sections List */}
      {sections.length === 0 ? (
        <div className="bg-surface border border-dashed border-border rounded-xl p-12 text-center space-y-3">
          <Layers className="w-9 h-9 text-primary-dim mx-auto" />
          <h3 className="text-base font-bold text-primary uppercase tracking-wider">
            No Custom Sections Yet
          </h3>
          <p className="text-xs text-primary-muted max-w-md mx-auto leading-relaxed">
            Create a section like <span className="text-primary font-semibold">Research Papers</span> or{' '}
            <span className="text-primary font-semibold">Publications</span>, then add cards with images, external links, and skill tags. It will appear directly on your Home screen.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={openNewSectionModal}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold text-xs tracking-wider uppercase transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Section</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {sections.map((section, idx) => (
            <div
              key={section.id}
              className="card-silver-beam bg-surface border border-border rounded-xl p-6 space-y-5"
            >
              {/* Section Header Bar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-accent-light uppercase tracking-widest">
                      {section.eyebrow}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-mono rounded border uppercase ${
                        section.visible !== false
                          ? 'bg-emerald-950/50 border-emerald-800/50 text-emerald-300'
                          : 'bg-surface-elevated border-border text-primary-dim'
                      }`}
                    >
                      {section.visible !== false ? 'Visible on Home' : 'Hidden'}
                    </span>
                  </div>
                  <h3 className="text-xl font-extrabold text-primary uppercase tracking-tight">
                    {section.title}
                  </h3>
                  {section.subtitle && (
                    <p className="text-xs text-primary-muted">{section.subtitle}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleMoveSection(idx, -1)}
                    disabled={idx === 0}
                    title="Move up"
                    className="p-2 rounded-lg bg-surface-elevated border border-border text-primary-muted hover:text-primary disabled:opacity-30 transition-colors"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveSection(idx, 1)}
                    disabled={idx === sections.length - 1}
                    title="Move down"
                    className="p-2 rounded-lg bg-surface-elevated border border-border text-primary-muted hover:text-primary disabled:opacity-30 transition-colors"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleVisible(section)}
                    title={section.visible !== false ? 'Hide section' : 'Show section'}
                    className="p-2 rounded-lg bg-surface-elevated border border-border text-primary-muted hover:text-primary transition-colors"
                  >
                    {section.visible !== false ? (
                      <Eye className="w-4 h-4" />
                    ) : (
                      <EyeOff className="w-4 h-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditSectionModal(section)}
                    title="Edit section"
                    className="p-2 rounded-lg bg-surface-elevated border border-border text-primary-muted hover:text-primary transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSection(section.id)}
                    title="Delete section"
                    className="p-2 rounded-lg bg-surface-elevated border border-border text-primary-muted hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openNewItemModal(section.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                  </button>
                </div>
              </div>

              {/* Items inside Section */}
              {section.items.length === 0 ? (
                <div className="p-6 rounded-lg border border-dashed border-border bg-surface-elevated/40 text-center text-xs text-primary-dim font-mono">
                  No items in this section yet. Click &ldquo;Add Item&rdquo; to add a card (with optional image, link, and skills) so it renders on the Home screen.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {section.items.map((item) => (
                    <div
                      key={item.id}
                      className="bg-surface-elevated border border-border rounded-lg p-4 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            {(item.category || item.date) && (
                              <div className="text-[10px] font-mono text-accent-light uppercase tracking-wider">
                                {[item.category, item.date].filter(Boolean).join(' • ')}
                              </div>
                            )}
                            <h4 className="text-sm font-bold text-primary">{item.title}</h4>
                          </div>
                          <div className="flex items-center gap-1 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditItemModal(section.id, item)}
                              className="p-1.5 rounded bg-surface border border-border text-primary-dim hover:text-primary transition-colors"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteItem(section.id, item.id)}
                              className="p-1.5 rounded bg-surface border border-border text-primary-dim hover:text-rose-400 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {item.imageUrl && (
                          <div className="h-28 w-full rounded overflow-hidden border border-border bg-surface">
                            <img
                              src={item.imageUrl}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}

                        {item.description && (
                          <p className="text-xs text-primary-muted line-clamp-2">
                            {item.description}
                          </p>
                        )}

                        {item.skills && item.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {item.skills.map((skill) => (
                              <span
                                key={skill}
                                className="px-2 py-0.5 text-[10px] font-mono bg-surface text-primary-dim rounded border border-border"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {item.linkUrl && (
                        <div className="pt-1 border-t border-border/60 flex items-center justify-between text-[11px] font-mono text-accent-light">
                          <span className="truncate">{item.linkLabel || 'VIEW DETAILS'}</span>
                          <ExternalLink className="w-3.5 h-3.5 flex-shrink-0" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Section Create/Edit Modal */}
      {sectionModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSectionModalOpen(false)}
        >
          <div
            className="bg-surface border border-border rounded-2xl w-full max-w-md p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-primary uppercase tracking-wider">
                {editingSectionId ? 'Edit Home Section' : 'New Home Section'}
              </h3>
              <button
                type="button"
                onClick={() => setSectionModalOpen(false)}
                className="p-1.5 rounded-lg bg-surface-elevated border border-border text-primary-muted hover:text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSection} className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono text-primary-dim uppercase tracking-wider mb-1.5">
                  Eyebrow Label
                </label>
                <input
                  type="text"
                  value={secEyebrow}
                  onChange={(e) => setSecEyebrow(e.target.value)}
                  placeholder="e.g. 02 / RESEARCH & PUBLICATIONS"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-sm text-primary placeholder:text-primary-dim outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-primary-dim uppercase tracking-wider mb-1.5">
                  Section Title *
                </label>
                <input
                  type="text"
                  required
                  value={secTitle}
                  onChange={(e) => setSecTitle(e.target.value)}
                  placeholder="e.g. RESEARCH PAPERS"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-sm text-primary placeholder:text-primary-dim outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-primary-dim uppercase tracking-wider mb-1.5">
                  Subtitle / Description
                </label>
                <textarea
                  rows={2}
                  value={secSubtitle}
                  onChange={(e) => setSecSubtitle(e.target.value)}
                  placeholder="Brief description shown under the section heading..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-sm text-primary placeholder:text-primary-dim outline-none resize-none"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-primary-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={secVisible}
                  onChange={(e) => setSecVisible(e.target.checked)}
                  className="rounded border-border bg-surface-elevated text-accent focus:ring-accent"
                />
                <span>Show this section on the public Home screen</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSectionModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-surface-elevated border border-border text-xs font-semibold text-primary-muted hover:text-primary uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-xs font-semibold text-white uppercase tracking-wider"
                >
                  {editingSectionId ? 'Save Section' : 'Create Section'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Item Create/Edit Modal */}
      {itemModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setItemModalOpen(false)}
        >
          <div
            className="bg-surface border border-border rounded-2xl w-full max-w-lg p-6 space-y-5 shadow-2xl my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-primary uppercase tracking-wider">
                {editingItemId ? 'Edit Section Item' : 'Add Item to Section'}
              </h3>
              <button
                type="button"
                onClick={() => setItemModalOpen(false)}
                className="p-1.5 rounded-lg bg-surface-elevated border border-border text-primary-muted hover:text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono text-primary-dim uppercase tracking-wider mb-1.5">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  placeholder="e.g. Explainable Raga Classification Using Neuro-Symbolic AI"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-sm text-primary placeholder:text-primary-dim outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono text-primary-dim uppercase tracking-wider mb-1.5">
                    Category / Venue
                  </label>
                  <input
                    type="text"
                    value={itemCategory}
                    onChange={(e) => setItemCategory(e.target.value)}
                    placeholder="e.g. IEEE / AI RESEARCH"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-sm text-primary placeholder:text-primary-dim outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-primary-dim uppercase tracking-wider mb-1.5">
                    Date / Year
                  </label>
                  <input
                    type="text"
                    value={itemDate}
                    onChange={(e) => setItemDate(e.target.value)}
                    placeholder="e.g. 2026"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-sm text-primary placeholder:text-primary-dim outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-primary-dim uppercase tracking-wider mb-1.5">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={itemDescription}
                  onChange={(e) => setItemDescription(e.target.value)}
                  placeholder="Abstract, summary, or key highlights..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-sm text-primary placeholder:text-primary-dim outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-primary-dim uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Image URL (Optional)</span>
                </label>
                <input
                  type="url"
                  value={itemImageUrl}
                  onChange={(e) => setItemImageUrl(e.target.value)}
                  placeholder="https://example.com/paper-cover.png"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-sm text-primary placeholder:text-primary-dim outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-[11px] font-mono text-primary-dim uppercase tracking-wider mb-1.5">
                    Redirect / External Link URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={itemLinkUrl}
                    onChange={(e) => setItemLinkUrl(e.target.value)}
                    placeholder="https://arxiv.org/abs/... or /#work"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-sm text-primary placeholder:text-primary-dim outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-primary-dim uppercase tracking-wider mb-1.5">
                    Link Label
                  </label>
                  <input
                    type="text"
                    value={itemLinkLabel}
                    onChange={(e) => setItemLinkLabel(e.target.value)}
                    placeholder="READ PAPER"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-sm text-primary placeholder:text-primary-dim outline-none"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-primary-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={itemOpenInNewTab}
                  onChange={(e) => setItemOpenInNewTab(e.target.checked)}
                  className="rounded border-border bg-surface-elevated text-accent focus:ring-accent"
                />
                <span>Open redirect link in a new tab (uncheck to redirect in same tab)</span>
              </label>

              <div>
                <label className="block text-[11px] font-mono text-primary-dim uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Skills / Tags (comma-separated)</span>
                </label>
                <input
                  type="text"
                  value={itemSkillsText}
                  onChange={(e) => setItemSkillsText(e.target.value)}
                  placeholder="e.g. PyTorch, Audio DSP, NLP, Research"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-surface-elevated border border-border focus:border-accent text-sm text-primary placeholder:text-primary-dim outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setItemModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-surface-elevated border border-border text-xs font-semibold text-primary-muted hover:text-primary uppercase tracking-wider"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-xs font-semibold text-white uppercase tracking-wider"
                >
                  {editingItemId ? 'Save Item' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
