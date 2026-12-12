import { EnquiryRecord, ProjectGalleryImage, PropertyItem } from '../data/estates';

const DEFAULT_CLOUD_API_BASE = 'https://aurelia-web-production.up.railway.app';

function resolveApiBase(): string {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
  const configured = env?.VITE_API_BASE_URL?.trim();
  if (configured) {
    return configured === '/' ? '' : configured.replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('.railway.app')) {
    return '';
  }
  return DEFAULT_CLOUD_API_BASE;
}

export const API_BASE = resolveApiBase();

function buildApiUrl(endpoint: string): string {
  const clean = endpoint.replace(/^\/+/, '');
  return API_BASE ? `${API_BASE}/${clean}` : clean;
}

function resolveMediaUrl(url: string): string {
  if (!url || !API_BASE) return url;
  if (url.startsWith('uploads/') || url.startsWith('/uploads/')) {
    return `${API_BASE}/${url.replace(/^\/+/, '')}`;
  }
  return url;
}

function normalizeProject(project: PropertyItem): PropertyItem {
  return {
    ...project,
    image: resolveMediaUrl(project.image),
    coverImage: project.coverImage ? resolveMediaUrl(project.coverImage) : project.coverImage,
    gallery: project.gallery?.map((g) => ({
      ...g,
      imageUrl: resolveMediaUrl(g.imageUrl),
    })),
  };
}

function sanitizeCoverImageField(formData: FormData): void {
  const coverImage = formData.get('coverImage');
  if (typeof coverImage === 'string' && API_BASE && coverImage.startsWith(`${API_BASE}/uploads/`)) {
    formData.set('coverImage', coverImage.slice(API_BASE.length + 1));
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(buildApiUrl(url), init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

/* =========================================================
   COMPLETED PROJECTS API
   ========================================================= */
export async function fetchProjects(): Promise<PropertyItem[]> {
  const data = await requestJson<{ projects: PropertyItem[] }>('api/projects');
  return data.projects.map(normalizeProject);
}

export async function fetchProjectById(id: string): Promise<PropertyItem> {
  const data = await requestJson<{ project: PropertyItem }>(
    `api/projects/${encodeURIComponent(id)}`
  );
  return normalizeProject(data.project);
}

export async function createProject(formData: FormData): Promise<PropertyItem> {
  sanitizeCoverImageField(formData);
  const data = await requestJson<{ project: PropertyItem }>('api/projects', {
    method: 'POST',
    body: formData,
  });
  return normalizeProject(data.project);
}

export async function updateProject(
  id: string,
  formData: FormData
): Promise<PropertyItem> {
  sanitizeCoverImageField(formData);
  const data = await requestJson<{ project: PropertyItem }>(
    `api/projects/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: formData,
    }
  );
  return normalizeProject(data.project);
}

export async function deleteProject(id: string): Promise<void> {
  await requestJson<{ ok: boolean }>(`api/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

/* =========================================================
   PROJECT GALLERY API
   ========================================================= */
export async function fetchProjectGallery(
  projectId: string
): Promise<ProjectGalleryImage[]> {
  const data = await requestJson<{ images: ProjectGalleryImage[] }>(
    `api/projects/${encodeURIComponent(projectId)}/gallery`
  );
  return data.images.map((img) => ({
    ...img,
    imageUrl: resolveMediaUrl(img.imageUrl),
  }));
}

export async function uploadProjectGalleryImages(
  projectId: string,
  formData: FormData
): Promise<ProjectGalleryImage[]> {
  const data = await requestJson<{ images: ProjectGalleryImage[] }>(
    `api/projects/${encodeURIComponent(projectId)}/gallery`,
    {
      method: 'POST',
      body: formData,
    }
  );
  return data.images.map((img) => ({
    ...img,
    imageUrl: resolveMediaUrl(img.imageUrl),
  }));
}

export async function addProjectGalleryImageUrl(
  projectId: string,
  imageUrl: string,
  caption: string
): Promise<ProjectGalleryImage[]> {
  const data = await requestJson<{ images: ProjectGalleryImage[] }>(
    `api/projects/${encodeURIComponent(projectId)}/gallery`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageUrl, caption }),
    }
  );
  return data.images.map((img) => ({
    ...img,
    imageUrl: resolveMediaUrl(img.imageUrl),
  }));
}

export async function deleteGalleryImage(imageId: number): Promise<void> {
  await requestJson<{ ok: boolean }>(`api/gallery/${imageId}`, {
    method: 'DELETE',
  });
}

/* =========================================================
   ENQUIRY MANAGEMENT API
   ========================================================= */
export interface SubmitEnquiryPayload {
  name: string;
  email: string;
  phone: string;
  propertyInterestedIn: string;
  viewingMode: 'in-person' | 'virtual-3d';
  message: string;
}

export async function submitEnquiry(
  payload: SubmitEnquiryPayload
): Promise<EnquiryRecord> {
  const data = await requestJson<{ enquiry: EnquiryRecord }>('api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return data.enquiry;
}

export async function fetchEnquiries(): Promise<EnquiryRecord[]> {
  const data = await requestJson<{ enquiries: EnquiryRecord[] }>('api/enquiries');
  return data.enquiries;
}

export async function fetchEnquiryById(id: number): Promise<EnquiryRecord> {
  const data = await requestJson<{ enquiry: EnquiryRecord }>(`api/enquiries/${id}`);
  return data.enquiry;
}
