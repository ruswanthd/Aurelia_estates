import { EnquiryRecord, ProjectGalleryImage, PropertyItem } from '../data/estates';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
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
  return data.projects;
}

export async function fetchProjectById(id: string): Promise<PropertyItem> {
  const data = await requestJson<{ project: PropertyItem }>(
    `api/projects/${encodeURIComponent(id)}`
  );
  return data.project;
}

export async function createProject(formData: FormData): Promise<PropertyItem> {
  const data = await requestJson<{ project: PropertyItem }>('api/projects', {
    method: 'POST',
    body: formData,
  });
  return data.project;
}

export async function updateProject(
  id: string,
  formData: FormData
): Promise<PropertyItem> {
  const data = await requestJson<{ project: PropertyItem }>(
    `api/projects/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      body: formData,
    }
  );
  return data.project;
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
  return data.images;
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
  return data.images;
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
  return data.images;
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
