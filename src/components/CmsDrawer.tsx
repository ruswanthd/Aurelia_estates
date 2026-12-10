import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Building2,
  CheckCircle2,
  Database,
  Eye,
  Images,
  Inbox,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  EnquiryRecord,
  ProjectGalleryImage,
  PropertyCategory,
  PropertyItem,
} from '../data/estates';
import {
  addProjectGalleryImageUrl,
  createProject,
  deleteGalleryImage,
  deleteProject,
  fetchEnquiries,
  fetchEnquiryById,
  fetchProjectGallery,
  updateProject,
  uploadProjectGalleryImages,
} from '../services/api';

interface CmsDrawerProps {
  open: boolean;
  onClose: () => void;
  projects: PropertyItem[];
  backendOnline: boolean;
  onProjectsChanged: () => Promise<void>;
  onLockScroll: (locked: boolean) => void;
  enquiryRefreshSignal: number;
}

type CmsTab = 'projects' | 'gallery' | 'enquiries';

const INITIAL_FORM = {
  title: '',
  subtitle: '',
  category: 'Coastal Villa' as Exclude<PropertyCategory, 'All'>,
  location: '',
  price: '',
  status: 'Available' as PropertyItem['status'],
  year: '2026',
  beds: '5',
  baths: '6',
  areaSqFt: '',
  architect: 'Aurelia Design Studio',
  coverImage: 'images/villa-twilight.jpg',
  description: '',
  highlights: '',
};

export function CmsDrawer({
  open,
  onClose,
  projects,
  backendOnline,
  onProjectsChanged,
  onLockScroll,
  enquiryRefreshSignal,
}: CmsDrawerProps) {
  const [tab, setTab] = useState<CmsTab>('projects');
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  // Projects CRUD state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [savingProject, setSavingProject] = useState(false);
  const [projectMsg, setProjectMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Gallery state
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    projects[0]?.id ?? ''
  );
  const [galleryItems, setGalleryItems] = useState<ProjectGalleryImage[]>([]);
  const [loadingGallery, setLoadingGallery] = useState(false);
  const [galleryFiles, setGalleryFiles] = useState<FileList | null>(null);
  const [galleryUrl, setGalleryUrl] = useState('');
  const [galleryCaption, setGalleryCaption] = useState('');
  const [galleryMsg, setGalleryMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  // Enquiries state
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryRecord | null>(null);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    onLockScroll(true);
    requestAnimationFrame(() => closeBtnRef.current?.focus());

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      onLockScroll(false);
    };
  }, [open, onClose, onLockScroll]);

  useEffect(() => {
    if (!selectedProjectId && projects.length > 0) {
      setSelectedProjectId(projects[0].id);
    } else if (
      selectedProjectId &&
      projects.length > 0 &&
      !projects.some((p) => p.id === selectedProjectId)
    ) {
      setSelectedProjectId(projects[0].id);
    }
  }, [projects, selectedProjectId]);

  const loadGallery = useCallback(async (projId: string) => {
    if (!projId) return;
    setLoadingGallery(true);
    setGalleryMsg(null);
    try {
      const imgs = await fetchProjectGallery(projId);
      setGalleryItems(imgs);
    } catch (err) {
      setGalleryMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to fetch gallery.',
      });
    } finally {
      setLoadingGallery(false);
    }
  }, []);

  const loadEnquiries = useCallback(async () => {
    setLoadingEnquiries(true);
    setEnquiryError(null);
    try {
      const list = await fetchEnquiries();
      setEnquiries(list);
    } catch (err) {
      setEnquiryError(
        err instanceof Error ? err.message : 'Unable to load enquiries.'
      );
    } finally {
      setLoadingEnquiries(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    if (tab === 'gallery' && selectedProjectId) {
      loadGallery(selectedProjectId);
    }
    if (tab === 'enquiries') {
      loadEnquiries();
    }
  }, [open, tab, selectedProjectId, loadGallery, loadEnquiries, enquiryRefreshSignal]);

  if (!open) return null;

  const startNewProject = () => {
    setEditingId(null);
    setForm(INITIAL_FORM);
    setCoverFile(null);
    setProjectMsg(null);
    setShowProjectForm(true);
  };

  const startEditProject = (p: PropertyItem) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      subtitle: p.subtitle,
      category: p.category,
      location: p.location,
      price: p.price,
      status: p.status,
      year: p.year,
      beds: String(p.beds),
      baths: String(p.baths),
      areaSqFt: p.areaSqFt,
      architect: p.architect,
      coverImage: p.coverImage || p.image,
      description: p.description,
      highlights: (p.highlights || []).join('\n'),
    });
    setCoverFile(null);
    setProjectMsg(null);
    setShowProjectForm(true);
  };

  const handleSaveProject = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProject(true);
    setProjectMsg(null);
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('subtitle', form.subtitle);
      fd.append('category', form.category);
      fd.append('location', form.location || 'India');
      fd.append('country', 'India');
      fd.append('price', form.price);
      fd.append('status', form.status);
      fd.append('year', form.year);
      fd.append('beds', form.beds);
      fd.append('baths', form.baths);
      fd.append('areaSqFt', form.areaSqFt);
      fd.append('architect', form.architect);
      fd.append('description', form.description);
      fd.append('highlights', form.highlights);
      if (coverFile) {
        fd.append('coverFile', coverFile);
      } else {
        fd.append('coverImage', form.coverImage);
      }

      if (editingId) {
        await updateProject(editingId, fd);
        setProjectMsg({ type: 'ok', text: `Updated "${form.title}" in database.` });
      } else {
        await createProject(fd);
        setProjectMsg({ type: 'ok', text: `Added "${form.title}" to homepage & database.` });
      }
      setShowProjectForm(false);
      await onProjectsChanged();
    } catch (err) {
      setProjectMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to save project.',
      });
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (p: PropertyItem) => {
    if (!window.confirm(`Delete "${p.title}" and its gallery images?`)) return;
    setProjectMsg(null);
    try {
      await deleteProject(p.id);
      setProjectMsg({ type: 'ok', text: `Deleted "${p.title}".` });
      await onProjectsChanged();
    } catch (err) {
      setProjectMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to delete project.',
      });
    }
  };

  const handleUploadGallery = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return;
    setGalleryMsg(null);
    try {
      if (galleryFiles && galleryFiles.length > 0) {
        const fd = new FormData();
        Array.from(galleryFiles).forEach((f) => fd.append('images', f));
        if (galleryCaption.trim()) fd.append('caption', galleryCaption.trim());
        await uploadProjectGalleryImages(selectedProjectId, fd);
      } else if (galleryUrl.trim()) {
        await addProjectGalleryImageUrl(
          selectedProjectId,
          galleryUrl.trim(),
          galleryCaption.trim()
        );
      } else {
        setGalleryMsg({
          type: 'err',
          text: 'Choose image file(s) or enter an image URL.',
        });
        return;
      }
      setGalleryFiles(null);
      setGalleryUrl('');
      setGalleryCaption('');
      setGalleryMsg({ type: 'ok', text: 'Gallery updated for selected project.' });
      await loadGallery(selectedProjectId);
      await onProjectsChanged();
    } catch (err) {
      setGalleryMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to add gallery image.',
      });
    }
  };

  const handleDeleteGalleryImg = async (imageId: number) => {
    setGalleryMsg(null);
    try {
      await deleteGalleryImage(imageId);
      setGalleryMsg({ type: 'ok', text: 'Removed image from project gallery.' });
      await loadGallery(selectedProjectId);
      await onProjectsChanged();
    } catch (err) {
      setGalleryMsg({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to remove gallery image.',
      });
    }
  };

  const handleViewEnquiry = async (id: number) => {
    try {
      const detail = await fetchEnquiryById(id);
      setSelectedEnquiry(detail);
    } catch {
      const fallback = enquiries.find((e) => e.id === id) ?? null;
      setSelectedEnquiry(fallback);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#09090b]/80 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label="Aurelia Estates Backend CMS Studio"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full max-w-4xl flex-col border-l border-white/15 bg-[#0b0b10] shadow-[-24px_0_90px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* CMS Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 bg-[#111116] px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4af37]/40 bg-[#d4af37]/10 text-[#ebd38d]">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif-display text-2xl font-medium text-[#f5f2eb]">
                Aurelia CMS Studio
              </h2>
              <div className="flex items-center gap-2 text-[11px] text-[#a1a1aa]">
                <span
                  className={`inline-block h-2 w-2 rounded-full ${
                    backendOnline ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                <span>
                  {backendOnline
                    ? 'SQLite Database Connected (Live API)'
                    : 'Static Fallback Mode — Run "npm run dev:full" or "npm start" for SQLite API'}
                </span>
              </div>
            </div>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close CMS Studio"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/15 bg-[#09090b] text-[#f5f2eb] transition-colors hover:border-[#d4af37] hover:text-[#d4af37]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-white/10 bg-[#0d0d13] px-5 py-3 sm:px-8">
          <button
            type="button"
            onClick={() => setTab('projects')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all ${
              tab === 'projects'
                ? 'bg-[#d4af37] text-[#09090b]'
                : 'border border-white/10 text-[#c4c4cc] hover:border-white/25'
            }`}
          >
            <Building2 className="h-4 w-4" />
            <span>Projects ({projects.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('gallery')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all ${
              tab === 'gallery'
                ? 'bg-[#d4af37] text-[#09090b]'
                : 'border border-white/10 text-[#c4c4cc] hover:border-white/25'
            }`}
          >
            <Images className="h-4 w-4" />
            <span>Project Gallery</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('enquiries')}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all ${
              tab === 'enquiries'
                ? 'bg-[#d4af37] text-[#09090b]'
                : 'border border-white/10 text-[#c4c4cc] hover:border-white/25'
            }`}
          >
            <Inbox className="h-4 w-4" />
            <span>Enquiries</span>
          </button>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-8">
          {/* =========================================================
              TAB 1: COMPLETED PROJECTS CRUD
              ========================================================= */}
          {tab === 'projects' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif-display text-2xl font-medium text-[#f5f2eb]">
                    Completed Projects Management
                  </h3>
                  <p className="text-xs text-[#a1a1aa]">
                    Add, edit, or delete completed residences displayed dynamically on the
                    homepage.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startNewProject}
                  className="btn-sweep btn-sweep-gold inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#d4af37] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#09090b]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Project</span>
                </button>
              </div>

              {projectMsg && (
                <div
                  className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
                    projectMsg.type === 'ok'
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                      : 'border-red-500/35 bg-red-500/10 text-red-300'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{projectMsg.text}</span>
                </div>
              )}

              {showProjectForm && (
                <form
                  onSubmit={handleSaveProject}
                  className="space-y-4 rounded-2xl border border-[#d4af37]/35 bg-[#111116] p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h4 className="font-serif-display text-xl font-medium text-[#ebd38d]">
                      {editingId ? 'Edit Completed Project' : 'Add New Completed Project'}
                    </h4>
                    <button
                      type="button"
                      onClick={() => setShowProjectForm(false)}
                      className="text-xs text-[#a1a1aa] hover:text-[#f5f2eb]"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                        Project Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.title}
                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                        placeholder="Chalet Monolith"
                        className="w-full rounded-xl border border-white/12 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#f5f2eb] focus:border-[#d4af37] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                        Project Subtitle *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.subtitle}
                        onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                        placeholder="Charred Deodar Cedar & Heated Himalayan Spa"
                        className="w-full rounded-xl border border-white/12 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#f5f2eb] focus:border-[#d4af37] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                        Category
                      </label>
                      <select
                        value={form.category}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            category: e.target.value as Exclude<PropertyCategory, 'All'>,
                          })
                        }
                        className="w-full rounded-xl border border-white/12 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#f5f2eb] focus:border-[#d4af37] focus:outline-none"
                      >
                        <option value="Coastal Villa">Coastal Villa</option>
                        <option value="Penthouse">Penthouse</option>
                        <option value="Himalayan Retreat">Himalayan Retreat</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                        Location *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.location}
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                        placeholder="Mashobra, Shimla"
                        className="w-full rounded-xl border border-white/12 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#f5f2eb] focus:border-[#d4af37] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                        Price *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                        placeholder="₹54 Cr"
                        className="w-full rounded-xl border border-white/12 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#f5f2eb] focus:border-[#d4af37] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                          Year *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.year}
                          onChange={(e) => setForm({ ...form, year: e.target.value })}
                          placeholder="2026"
                          className="w-full rounded-xl border border-white/12 bg-[#09090b] px-3 py-2.5 text-sm text-[#f5f2eb] focus:border-[#d4af37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                          Beds *
                        </label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={form.beds}
                          onChange={(e) => setForm({ ...form, beds: e.target.value })}
                          className="w-full rounded-xl border border-white/12 bg-[#09090b] px-3 py-2.5 text-sm text-[#f5f2eb] focus:border-[#d4af37] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                          Baths *
                        </label>
                        <input
                          type="number"
                          min={1}
                          required
                          value={form.baths}
                          onChange={(e) => setForm({ ...form, baths: e.target.value })}
                          className="w-full rounded-xl border border-white/12 bg-[#09090b] px-3 py-2.5 text-sm text-[#f5f2eb] focus:border-[#d4af37] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                        Property Area (Sq.Ft.) *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.areaSqFt}
                        onChange={(e) => setForm({ ...form, areaSqFt: e.target.value })}
                        placeholder="8,900"
                        className="w-full rounded-xl border border-white/12 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#f5f2eb] focus:border-[#d4af37] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                        Cover Image URL (or upload below)
                      </label>
                      <input
                        type="text"
                        value={form.coverImage}
                        onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                        placeholder="images/alpine-retreat.jpg"
                        className="w-full rounded-xl border border-white/12 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#f5f2eb] focus:border-[#d4af37] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                      Upload Cover Image File (Optional)
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
                      className="w-full rounded-xl border border-dashed border-white/20 bg-[#09090b] px-3.5 py-2.5 text-xs text-[#c4c4cc] file:mr-3 file:rounded-full file:border-0 file:bg-[#d4af37] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-[#09090b]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                      Project Description *
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Architectural description..."
                      className="w-full rounded-xl border border-white/12 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#f5f2eb] focus:border-[#d4af37] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                      Key Highlights (one per line)
                    </label>
                    <textarea
                      rows={2}
                      value={form.highlights}
                      onChange={(e) => setForm({ ...form, highlights: e.target.value })}
                      placeholder="Panoramic Himalayan Views&#10;Geothermal Infinity Hydro-Spa"
                      className="w-full rounded-xl border border-white/12 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#f5f2eb] focus:border-[#d4af37] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingProject}
                    className="btn-sweep btn-sweep-gold inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#d4af37] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#09090b] disabled:opacity-60"
                  >
                    {savingProject ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>{editingId ? 'Save Project Changes' : 'Create Project'}</span>
                    )}
                  </button>
                </form>
              )}

              {/* Project List */}
              <div className="space-y-3">
                {projects.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#111116] p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={p.image}
                        alt={p.title}
                        className="h-16 w-24 shrink-0 rounded-lg object-cover border border-white/10"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-serif-display truncate text-xl font-medium text-[#f5f2eb]">
                            {p.title}
                          </h4>
                          <span className="rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#ebd38d]">
                            {p.price}
                          </span>
                        </div>
                        <p className="truncate text-xs text-[#a1a1aa]">{p.subtitle}</p>
                        <p className="mt-1 text-[11px] text-[#71717a] tabular-nums">
                          {p.location} · {p.beds} Beds · {p.baths} Baths · {p.areaSqFt} Sq.Ft. ·{' '}
                          {p.year} · {p.gallery?.length ?? 0} Gallery Photos
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedProjectId(p.id);
                          setTab('gallery');
                        }}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#c4c4cc] hover:border-[#d4af37]/60 hover:text-[#ebd38d]"
                      >
                        <Images className="h-3.5 w-3.5" />
                        <span>Gallery</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => startEditProject(p)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#ebd38d] hover:border-[#d4af37]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteProject(p)}
                        aria-label={`Delete ${p.title}`}
                        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-red-500/25 bg-red-500/10 text-red-300 hover:bg-red-500/25"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* =========================================================
              TAB 2: PROJECT GALLERY MANAGEMENT
              ========================================================= */}
          {tab === 'gallery' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h3 className="font-serif-display text-2xl font-medium text-[#f5f2eb]">
                    Project Gallery Manager
                  </h3>
                  <p className="text-xs text-[#a1a1aa]">
                    Upload or remove gallery images linked directly to each residence for{' '}
                    <strong>Inspect Residence</strong>.
                  </p>
                </div>

                <div className="w-full sm:w-72">
                  <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#d4af37]">
                    Select Project
                  </label>
                  <select
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#111116] px-3.5 py-2.5 text-sm text-[#f5f2eb] focus:border-[#d4af37] focus:outline-none"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.location})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {galleryMsg && (
                <div
                  className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-medium ${
                    galleryMsg.type === 'ok'
                      ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                      : 'border-red-500/35 bg-red-500/10 text-red-300'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>{galleryMsg.text}</span>
                </div>
              )}

              {/* Upload / Add Form */}
              <form
                onSubmit={handleUploadGallery}
                className="space-y-4 rounded-2xl border border-white/12 bg-[#111116] p-5"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                      Upload Image File(s)
                    </label>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={(e) => setGalleryFiles(e.target.files)}
                      className="w-full rounded-xl border border-dashed border-white/20 bg-[#09090b] px-3.5 py-2.5 text-xs text-[#c4c4cc] file:mr-3 file:rounded-full file:border-0 file:bg-[#d4af37] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-[#09090b]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                      Or Paste Image URL
                    </label>
                    <input
                      type="text"
                      value={galleryUrl}
                      onChange={(e) => setGalleryUrl(e.target.value)}
                      placeholder="images/coastal-pavilion.jpg"
                      className="w-full rounded-xl border border-white/12 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#f5f2eb] focus:border-[#d4af37] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-end gap-4">
                  <div className="flex-1 min-w-[200px]">
                    <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#a1a1aa]">
                      Image Caption (Optional)
                    </label>
                    <input
                      type="text"
                      value={galleryCaption}
                      onChange={(e) => setGalleryCaption(e.target.value)}
                      placeholder="Infinity Terrace Sunset View"
                      className="w-full rounded-xl border border-white/12 bg-[#09090b] px-3.5 py-2.5 text-sm text-[#f5f2eb] focus:border-[#d4af37] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="btn-sweep btn-sweep-gold inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#d4af37] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#09090b]"
                  >
                    <Upload className="h-4 w-4" />
                    <span>Add to Gallery</span>
                  </button>
                </div>
              </form>

              {/* Gallery Grid */}
              {loadingGallery ? (
                <div className="flex items-center justify-center py-12 text-sm text-[#a1a1aa]">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#d4af37]" />
                  <span>Loading project gallery...</span>
                </div>
              ) : galleryItems.length === 0 ? (
                <p className="rounded-xl border border-white/10 bg-[#111116] p-8 text-center text-sm text-[#a1a1aa]">
                  No gallery images linked to this project yet. Upload one above.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {galleryItems.map((img) => (
                    <div
                      key={img.id}
                      className="overflow-hidden rounded-xl border border-white/10 bg-[#111116]"
                    >
                      <div className="relative aspect-[16/10] bg-[#09090b]">
                        <img
                          src={img.imageUrl}
                          alt={img.caption}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleDeleteGalleryImg(img.id)}
                          aria-label={`Remove ${img.caption}`}
                          className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full border border-red-500/40 bg-[#09090b]/85 text-red-300 backdrop-blur-md hover:bg-red-500 hover:text-white"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="p-3">
                        <p className="truncate text-xs font-medium text-[#f5f2eb]">
                          {img.caption || 'Gallery Image'}
                        </p>
                        <p className="mt-0.5 truncate text-[10px] text-[#71717a]">
                          ID #{img.id} · {img.imageUrl}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* =========================================================
              TAB 3: ENQUIRY MANAGEMENT INBOX
              ========================================================= */}
          {tab === 'enquiries' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif-display text-2xl font-medium text-[#f5f2eb]">
                    Submitted Enquiries
                  </h3>
                  <p className="text-xs text-[#a1a1aa]">
                    All enquiries saved in SQLite from the homepage contact form.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadEnquiries}
                  className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-[#ebd38d] hover:border-[#d4af37]"
                >
                  Refresh
                </button>
              </div>

              {enquiryError && (
                <p className="rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-xs text-red-300">
                  {enquiryError}
                </p>
              )}

              {selectedEnquiry && (
                <div className="rounded-2xl border border-[#d4af37]/45 bg-[#111116] p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-3">
                    <div>
                      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d4af37]">
                        Individual Enquiry Detail · {selectedEnquiry.referenceCode}
                      </span>
                      <h4 className="font-serif-display mt-1 text-2xl font-medium text-[#f5f2eb]">
                        {selectedEnquiry.name}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedEnquiry(null)}
                      className="text-xs text-[#a1a1aa] hover:text-[#f5f2eb]"
                    >
                      Close Detail
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-[#71717a]">
                        Email Address
                      </span>
                      <span className="text-[#f5f2eb]">{selectedEnquiry.email}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-[#71717a]">
                        Phone Number
                      </span>
                      <span className="text-[#f5f2eb]">
                        {selectedEnquiry.phone || 'Not provided'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-[#71717a]">
                        Property Interested In
                      </span>
                      <span className="text-[#ebd38d]">
                        {selectedEnquiry.propertyInterestedIn}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-[#71717a]">
                        Preferred Viewing Mode
                      </span>
                      <span className="text-[#f5f2eb]">
                        {selectedEnquiry.viewingMode === 'virtual-3d'
                          ? 'Guided 3D Virtual Walkthrough'
                          : 'In-Person Private Estate Tour'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl border border-white/8 bg-[#09090b] p-4">
                    <span className="block text-[10px] uppercase tracking-wider text-[#71717a]">
                      Message
                    </span>
                    <p className="mt-1 text-sm text-[#e4e4e7]">
                      {selectedEnquiry.message || 'No additional notes provided.'}
                    </p>
                  </div>
                </div>
              )}

              {loadingEnquiries ? (
                <div className="flex items-center justify-center py-12 text-sm text-[#a1a1aa]">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#d4af37]" />
                  <span>Loading enquiries...</span>
                </div>
              ) : enquiries.length === 0 ? (
                <p className="rounded-xl border border-white/10 bg-[#111116] p-8 text-center text-sm text-[#a1a1aa]">
                  No enquiries submitted yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {enquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#111116] p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#ebd38d] tabular-nums">
                            {enq.referenceCode}
                          </span>
                          <h4 className="font-medium text-[#f5f2eb]">{enq.name}</h4>
                          <span className="text-xs text-[#71717a]">({enq.email})</span>
                        </div>
                        <p className="mt-1 text-xs text-[#a1a1aa]">
                          Property:{' '}
                          <span className="text-[#e4e4e7]">{enq.propertyInterestedIn}</span> ·{' '}
                          {new Date(enq.createdAt).toLocaleString('en-IN')}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleViewEnquiry(enq.id)}
                        className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-[#ebd38d] hover:border-[#d4af37]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View Details</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
