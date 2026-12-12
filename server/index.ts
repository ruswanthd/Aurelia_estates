import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import multer from 'multer';
import { db, EnquiryRow, GalleryRow, ProjectRow, UPLOADS_DIR } from './db.js';
import {
  isCloudSyncActive,
  startCloudEnquirySync,
  syncCloudEnquiriesOnce,
} from './cloudSync.js';

const PORT = Number(process.env.PORT || 4000);
const DIST_DIR = path.resolve(process.cwd(), 'dist');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(UPLOADS_DIR));

// Multer configuration for cover & gallery image uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safeBase = path
      .basename(file.originalname, ext)
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .slice(0, 40);
    cb(null, `${Date.now()}-${safeBase || 'estate'}-${crypto.randomBytes(3).toString('hex')}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPG, PNG, WebP, or AVIF image files are allowed.'));
    }
  },
});

function parseHighlights(jsonStr: string): string[] {
  try {
    const parsed = JSON.parse(jsonStr);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function parsePriceNumeric(priceStr: string): number {
  const num = parseFloat(priceStr.replace(/[^0-9.]/g, ''));
  if (!Number.isFinite(num)) return 0;
  if (/cr/i.test(priceStr)) return Math.round(num * 10_000_000);
  if (/lakh/i.test(priceStr)) return Math.round(num * 100_000);
  return Math.round(num);
}

function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
  return `${base || 'project'}-${crypto.randomBytes(2).toString('hex')}`;
}

function formatProject(row: ProjectRow, gallery: GalleryRow[]) {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    category: row.category,
    location: row.location,
    country: row.country,
    price: row.price,
    priceNumeric: row.price_numeric,
    status: row.status,
    beds: row.beds,
    baths: row.baths,
    areaSqFt: row.area_sq_ft,
    architect: row.architect,
    year: row.year,
    image: row.cover_image,
    coverImage: row.cover_image,
    description: row.description,
    highlights: parseHighlights(row.highlights_json),
    gallery: gallery.map((g) => ({
      id: g.id,
      projectId: g.project_id,
      imageUrl: g.image_url,
      caption: g.caption,
      createdAt: g.created_at,
    })),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatEnquiry(row: EnquiryRow) {
  return {
    id: row.id,
    referenceCode: row.reference_code,
    name: row.name,
    email: row.email,
    phone: row.phone,
    propertyInterestedIn: row.property_interested_in,
    viewingMode: row.viewing_mode,
    message: row.message,
    createdAt: row.created_at,
  };
}

function removeUploadedFileIfLocal(urlPath: string) {
  if (!urlPath.startsWith('uploads/') && !urlPath.startsWith('/uploads/')) return;
  const filename = path.basename(urlPath);
  const fullPath = path.join(UPLOADS_DIR, filename);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}

/* =========================================================
   HEALTH CHECK
   ========================================================= */
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, database: 'sqlite', timestamp: new Date().toISOString() });
});

/* =========================================================
   A. ENQUIRY MANAGEMENT ROUTES
   ========================================================= */
app.get('/api/enquiries', async (_req, res) => {
  if (isCloudSyncActive()) {
    await syncCloudEnquiriesOnce();
  }
  const rows = db
    .prepare('SELECT * FROM enquiries ORDER BY id DESC')
    .all() as unknown as EnquiryRow[];
  res.json({ enquiries: rows.map(formatEnquiry) });
});

app.post('/api/enquiries/sync', async (_req, res) => {
  if (!isCloudSyncActive()) {
    res.json({ ok: true, mode: 'cloud-primary', inserted: 0, totalRemote: 0 });
    return;
  }
  const result = await syncCloudEnquiriesOnce();
  res.json({ ok: true, mode: 'local-mirror', ...result });
});

app.get('/api/enquiries/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid enquiry ID.' });
    return;
  }
  const row = db
    .prepare('SELECT * FROM enquiries WHERE id = ?')
    .get(id) as unknown as EnquiryRow | undefined;

  if (!row) {
    res.status(404).json({ error: 'Enquiry not found.' });
    return;
  }
  res.json({ enquiry: formatEnquiry(row) });
});

app.post('/api/enquiries', (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const email = String(req.body?.email ?? '').trim();
  const phone = String(req.body?.phone ?? '').trim();
  const propertyInterestedIn = String(
    req.body?.propertyInterestedIn ?? req.body?.interest ?? ''
  ).trim();
  const viewingMode =
    req.body?.viewingMode === 'virtual-3d' ? 'virtual-3d' : 'in-person';
  const message = String(req.body?.message ?? '').trim();

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = 'Full name must be at least 2 characters.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }
  if (!propertyInterestedIn) {
    errors.propertyInterestedIn = 'Please select a property of interest.';
  }
  if (phone && phone.replace(/[^0-9+]/g, '').length < 7) {
    errors.phone = 'Telephone number appears too short.';
  }

  if (Object.keys(errors).length > 0) {
    res.status(400).json({
      error: Object.values(errors)[0],
      fields: errors,
    });
    return;
  }

  // Prevent duplicate enquiry submissions with identical email, property, and message
  const duplicateEnquiry = db
    .prepare(
      `SELECT id FROM enquiries
       WHERE LOWER(TRIM(email)) = LOWER(?)
         AND LOWER(TRIM(property_interested_in)) = LOWER(?)
         AND LOWER(TRIM(message)) = LOWER(?)
       LIMIT 1`
    )
    .get(email, propertyInterestedIn, message) as { id: number } | undefined;

  if (duplicateEnquiry) {
    res.status(409).json({
      error: 'An enquiry for this residence with the same details is already recorded.',
    });
    return;
  }

  const referenceCode = `AUR-${Math.floor(100000 + Math.random() * 900000)}`;
  const now = new Date().toISOString();

  const result = db
    .prepare(
      `INSERT INTO enquiries (
        reference_code, name, email, phone, property_interested_in,
        viewing_mode, message, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      referenceCode,
      name,
      email,
      phone,
      propertyInterestedIn,
      viewingMode,
      message,
      now
    );

  const created = db
    .prepare('SELECT * FROM enquiries WHERE id = ?')
    .get(result.lastInsertRowid) as unknown as EnquiryRow;

  res.status(201).json({
    message: 'Enquiry submitted and stored successfully.',
    enquiry: formatEnquiry(created),
  });
});

/* =========================================================
   B. COMPLETED PROJECTS MANAGEMENT ROUTES
   ========================================================= */
app.get('/api/projects', (_req, res) => {
  const projects = db
    .prepare('SELECT * FROM projects ORDER BY created_at DESC')
    .all() as unknown as ProjectRow[];
  const galleryRows = db
    .prepare('SELECT * FROM project_gallery ORDER BY id ASC')
    .all() as unknown as GalleryRow[];

  const galleryByProject = new Map<string, GalleryRow[]>();
  for (const g of galleryRows) {
    const list = galleryByProject.get(g.project_id) ?? [];
    list.push(g);
    galleryByProject.set(g.project_id, list);
  }

  res.json({
    projects: projects.map((p) =>
      formatProject(p, galleryByProject.get(p.id) ?? [])
    ),
  });
});

app.get('/api/projects/:id', (req, res) => {
  const project = db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(req.params.id) as unknown as ProjectRow | undefined;

  if (!project) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }

  const gallery = db
    .prepare('SELECT * FROM project_gallery WHERE project_id = ? ORDER BY id ASC')
    .all(project.id) as unknown as GalleryRow[];

  res.json({ project: formatProject(project, gallery) });
});

app.post('/api/projects', upload.single('coverFile'), (req, res) => {
  const title = String(req.body?.title ?? '').trim();
  const subtitle = String(req.body?.subtitle ?? '').trim();
  const category = String(req.body?.category ?? 'Coastal Villa').trim();
  const location = String(req.body?.location ?? 'India').trim();
  const country = String(req.body?.country ?? 'India').trim() || 'India';
  const price = String(req.body?.price ?? '').trim();
  const status = String(req.body?.status ?? 'Available').trim() || 'Available';
  const beds = Number(req.body?.beds ?? 0);
  const baths = Number(req.body?.baths ?? 0);
  const areaSqFt = String(req.body?.areaSqFt ?? '').trim();
  const architect =
    String(req.body?.architect ?? 'Aurelia Design Studio').trim() ||
    'Aurelia Design Studio';
  const year = String(req.body?.year ?? '2026').trim();
  const description = String(req.body?.description ?? '').trim();
  const coverImage = req.file
    ? `uploads/${req.file.filename}`
    : String(req.body?.coverImage ?? req.body?.image ?? '').trim();

  let highlights: string[] = [];
  if (Array.isArray(req.body?.highlights)) {
    highlights = req.body.highlights.map((h: unknown) => String(h).trim()).filter(Boolean);
  } else if (typeof req.body?.highlights === 'string') {
    const raw = req.body.highlights.trim();
    if (raw.startsWith('[')) {
      highlights = parseHighlights(raw);
    } else {
      highlights = raw
        .split('\n')
        .map((s: string) => s.trim())
        .filter(Boolean);
    }
  }

  const errors: Record<string, string> = {};
  if (title.length < 2) errors.title = 'Project title is required.';
  if (subtitle.length < 2) errors.subtitle = 'Project subtitle is required.';
  if (!price) errors.price = 'Price is required (e.g. ₹54 Cr).';
  if (!/^\d{4}$/.test(year)) errors.year = 'Completion year must be 4 digits.';
  if (!Number.isFinite(beds) || beds < 1) errors.beds = 'Bedrooms must be at least 1.';
  if (!Number.isFinite(baths) || baths < 1) errors.baths = 'Bathrooms must be at least 1.';
  if (!areaSqFt) errors.areaSqFt = 'Property area (Sq.Ft.) is required.';
  if (description.length < 10) {
    errors.description = 'Description must be at least 10 characters.';
  }
  if (!coverImage) {
    errors.coverImage = 'Please upload a cover image or provide an image URL.';
  }

  if (Object.keys(errors).length > 0) {
    if (req.file) removeUploadedFileIfLocal(`uploads/${req.file.filename}`);
    res.status(400).json({ error: Object.values(errors)[0], fields: errors });
    return;
  }

  const id = slugifyTitle(title);
  const now = new Date().toISOString();
  const priceNumeric = parsePriceNumeric(price);

  db.prepare(
    `INSERT INTO projects (
      id, title, subtitle, category, location, country, price, price_numeric,
      status, beds, baths, area_sq_ft, architect, year, cover_image,
      description, highlights_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    title,
    subtitle,
    category,
    location,
    country,
    price,
    priceNumeric,
    status,
    Math.round(beds),
    Math.round(baths),
    areaSqFt,
    architect,
    year,
    coverImage,
    description,
    JSON.stringify(highlights),
    now,
    now
  );

  // Also seed the cover image as the initial gallery entry for this project
  db.prepare(
    `INSERT INTO project_gallery (project_id, image_url, caption, created_at)
     VALUES (?, ?, ?, ?)`
  ).run(id, coverImage, `${title} — Primary Residence View`, now);

  const created = db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(id) as unknown as ProjectRow;
  const gallery = db
    .prepare('SELECT * FROM project_gallery WHERE project_id = ? ORDER BY id ASC')
    .all(id) as unknown as GalleryRow[];

  res.status(201).json({
    message: 'Completed project added successfully.',
    project: formatProject(created, gallery),
  });
});

app.put('/api/projects/:id', upload.single('coverFile'), (req, res) => {
  const existing = db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(req.params.id) as unknown as ProjectRow | undefined;

  if (!existing) {
    if (req.file) removeUploadedFileIfLocal(`uploads/${req.file.filename}`);
    res.status(404).json({ error: 'Project not found.' });
    return;
  }

  const title = String(req.body?.title ?? existing.title).trim();
  const subtitle = String(req.body?.subtitle ?? existing.subtitle).trim();
  const category = String(req.body?.category ?? existing.category).trim();
  const location = String(req.body?.location ?? existing.location).trim();
  const country = String(req.body?.country ?? existing.country).trim();
  const price = String(req.body?.price ?? existing.price).trim();
  const status = String(req.body?.status ?? existing.status).trim();
  const beds = Number(req.body?.beds ?? existing.beds);
  const baths = Number(req.body?.baths ?? existing.baths);
  const areaSqFt = String(req.body?.areaSqFt ?? existing.area_sq_ft).trim();
  const architect = String(req.body?.architect ?? existing.architect).trim();
  const year = String(req.body?.year ?? existing.year).trim();
  const description = String(req.body?.description ?? existing.description).trim();
  const coverImage = req.file
    ? `uploads/${req.file.filename}`
    : String(req.body?.coverImage ?? req.body?.image ?? existing.cover_image).trim();

  let highlights = parseHighlights(existing.highlights_json);
  if (Array.isArray(req.body?.highlights)) {
    highlights = req.body.highlights.map((h: unknown) => String(h).trim()).filter(Boolean);
  } else if (typeof req.body?.highlights === 'string') {
    const raw = req.body.highlights.trim();
    highlights = raw.startsWith('[')
      ? parseHighlights(raw)
      : raw.split('\n').map((s: string) => s.trim()).filter(Boolean);
  }

  if (title.length < 2 || subtitle.length < 2 || !price || !areaSqFt || description.length < 10) {
    if (req.file) removeUploadedFileIfLocal(`uploads/${req.file.filename}`);
    res.status(400).json({ error: 'All project fields must be valid.' });
    return;
  }

  const now = new Date().toISOString();
  const priceNumeric = parsePriceNumeric(price);

  db.prepare(
    `UPDATE projects SET
      title = ?, subtitle = ?, category = ?, location = ?, country = ?,
      price = ?, price_numeric = ?, status = ?, beds = ?, baths = ?,
      area_sq_ft = ?, architect = ?, year = ?, cover_image = ?,
      description = ?, highlights_json = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    title,
    subtitle,
    category,
    location,
    country,
    price,
    priceNumeric,
    status,
    Math.round(beds),
    Math.round(baths),
    areaSqFt,
    architect,
    year,
    coverImage,
    description,
    JSON.stringify(highlights),
    now,
    existing.id
  );

  const updated = db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(existing.id) as unknown as ProjectRow;
  const gallery = db
    .prepare('SELECT * FROM project_gallery WHERE project_id = ? ORDER BY id ASC')
    .all(existing.id) as unknown as GalleryRow[];

  res.json({
    message: 'Project updated successfully.',
    project: formatProject(updated, gallery),
  });
});

app.delete('/api/projects/:id', (req, res) => {
  const existing = db
    .prepare('SELECT * FROM projects WHERE id = ?')
    .get(req.params.id) as unknown as ProjectRow | undefined;

  if (!existing) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }

  const gallery = db
    .prepare('SELECT * FROM project_gallery WHERE project_id = ?')
    .all(existing.id) as unknown as GalleryRow[];

  // Cascade deletes gallery rows automatically via FOREIGN KEY ON DELETE CASCADE
  db.prepare('DELETE FROM projects WHERE id = ?').run(existing.id);

  removeUploadedFileIfLocal(existing.cover_image);
  for (const g of gallery) {
    removeUploadedFileIfLocal(g.image_url);
  }

  res.json({ ok: true, deletedId: existing.id });
});

/* =========================================================
   C. PROJECT GALLERY MANAGEMENT ROUTES
   ========================================================= */
app.get('/api/projects/:id/gallery', (req, res) => {
  const project = db
    .prepare('SELECT id, title FROM projects WHERE id = ?')
    .get(req.params.id) as unknown as { id: string; title: string } | undefined;

  if (!project) {
    res.status(404).json({ error: 'Project not found.' });
    return;
  }

  const rows = db
    .prepare('SELECT * FROM project_gallery WHERE project_id = ? ORDER BY id ASC')
    .all(project.id) as unknown as GalleryRow[];

  res.json({
    projectId: project.id,
    projectTitle: project.title,
    images: rows.map((g) => ({
      id: g.id,
      projectId: g.project_id,
      imageUrl: g.image_url,
      caption: g.caption,
      createdAt: g.created_at,
    })),
  });
});

app.post('/api/projects/:id/gallery', upload.array('images', 10), (req, res) => {
  const project = db
    .prepare('SELECT id FROM projects WHERE id = ?')
    .get(req.params.id) as unknown as { id: string } | undefined;

  if (!project) {
    const files = (req.files as Express.Multer.File[] | undefined) ?? [];
    files.forEach((f) => removeUploadedFileIfLocal(`uploads/${f.filename}`));
    res.status(404).json({ error: 'Target project does not exist.' });
    return;
  }

  const files = (req.files as Express.Multer.File[] | undefined) ?? [];
  const caption = String(req.body?.caption ?? '').trim();
  const imageUrl = String(req.body?.imageUrl ?? '').trim();
  const now = new Date().toISOString();

  if (files.length === 0 && !imageUrl) {
    res.status(400).json({
      error: 'Please upload at least one image file or provide an image URL.',
    });
    return;
  }

  const insertStmt = db.prepare(
    `INSERT INTO project_gallery (project_id, image_url, caption, created_at)
     VALUES (?, ?, ?, ?)`
  );

  const insertedIds: number[] = [];
  if (files.length > 0) {
    for (const f of files) {
      const result = insertStmt.run(
        project.id,
        `uploads/${f.filename}`,
        caption || path.basename(f.originalname, path.extname(f.originalname)),
        now
      );
      insertedIds.push(Number(result.lastInsertRowid));
    }
  } else if (imageUrl) {
    const existingImg = db
      .prepare(
        'SELECT id FROM project_gallery WHERE project_id = ? AND image_url = ? LIMIT 1'
      )
      .get(project.id, imageUrl) as { id: number } | undefined;
    if (existingImg) {
      res.status(409).json({ error: 'This image is already in the selected project gallery.' });
      return;
    }
    const result = insertStmt.run(project.id, imageUrl, caption || 'Gallery View', now);
    insertedIds.push(Number(result.lastInsertRowid));
  }

  const created = insertedIds.map((id) => {
    const g = db
      .prepare('SELECT * FROM project_gallery WHERE id = ?')
      .get(id) as unknown as GalleryRow;
    return {
      id: g.id,
      projectId: g.project_id,
      imageUrl: g.image_url,
      caption: g.caption,
      createdAt: g.created_at,
    };
  });

  res.status(201).json({
    message: 'Gallery image(s) added to project.',
    images: created,
  });
});

app.delete('/api/gallery/:imageId', (req, res) => {
  const imageId = Number(req.params.imageId);
  if (!Number.isInteger(imageId) || imageId <= 0) {
    res.status(400).json({ error: 'Invalid gallery image ID.' });
    return;
  }

  const row = db
    .prepare('SELECT * FROM project_gallery WHERE id = ?')
    .get(imageId) as unknown as GalleryRow | undefined;

  if (!row) {
    res.status(404).json({ error: 'Gallery image not found.' });
    return;
  }

  db.prepare('DELETE FROM project_gallery WHERE id = ?').run(imageId);
  removeUploadedFileIfLocal(row.image_url);

  res.json({ ok: true, deletedImageId: imageId });
});

// Production static frontend serving (when built dist/ exists)
if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      next();
      return;
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

// Structured JSON error handler
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  const status = err instanceof multer.MulterError || /allowed/i.test(err.message) ? 400 : 500;
  res.status(status).json({ error: err.message || 'Internal server error.' });
});

const HOST = process.env.HOST || '0.0.0.0';
app.listen(PORT, HOST, () => {
  console.log(`Aurelia Estates API & CMS server listening at http://localhost:${PORT}`);
  if (isCloudSyncActive()) {
    console.log('Cloud-to-local SQLite enquiry sync active (every 10s).');
    startCloudEnquirySync(10_000);
  }
});
