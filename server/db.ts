import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const STORAGE_ROOT = process.env.STORAGE_DIR
  ? path.resolve(process.env.STORAGE_DIR)
  : path.resolve(process.cwd(), 'server');
const DATA_DIR = path.join(STORAGE_ROOT, 'data');
export const UPLOADS_DIR = path.join(STORAGE_ROOT, 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, 'aurelia.db');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    category TEXT NOT NULL,
    location TEXT NOT NULL,
    country TEXT NOT NULL DEFAULT 'India',
    price TEXT NOT NULL,
    price_numeric INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Available',
    beds INTEGER NOT NULL,
    baths INTEGER NOT NULL,
    area_sq_ft TEXT NOT NULL,
    architect TEXT NOT NULL,
    year TEXT NOT NULL,
    cover_image TEXT NOT NULL,
    description TEXT NOT NULL,
    highlights_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS project_gallery (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    project_id TEXT NOT NULL,
    image_url TEXT NOT NULL,
    caption TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS enquiries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference_code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL DEFAULT '',
    property_interested_in TEXT NOT NULL,
    viewing_mode TEXT NOT NULL DEFAULT 'in-person',
    message TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS schema_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

export interface ProjectRow {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  location: string;
  country: string;
  price: string;
  price_numeric: number;
  status: string;
  beds: number;
  baths: number;
  area_sq_ft: string;
  architect: string;
  year: string;
  cover_image: string;
  description: string;
  highlights_json: string;
  created_at: string;
  updated_at: string;
}

export interface GalleryRow {
  id: number;
  project_id: string;
  image_url: string;
  caption: string;
  created_at: string;
}

export interface EnquiryRow {
  id: number;
  reference_code: string;
  name: string;
  email: string;
  phone: string;
  property_interested_in: string;
  viewing_mode: string;
  message: string;
  created_at: string;
}

const UNIQUE_GALLERY_BY_PROJECT: Record<
  string,
  { url: string; caption: string }[]
> = {
  'villa-solaris': [
    {
      url: 'images/villa-twilight.jpg',
      caption: 'Twilight Cliffside Elevation & Infinity Pool',
    },
    {
      url: 'images/solaris-sea-terrace.jpg',
      caption: 'Arabian Sea Sunset Pergola & Pool Deck',
    },
    {
      url: 'images/solaris-master-suite.jpg',
      caption: 'Oceanfront Travertine Master Bedroom Suite',
    },
  ],
  'obsidian-crown-penthouse': [
    {
      url: 'images/penthouse-living.jpg',
      caption: 'Double-Height Great Salon & Marble Hearth',
    },
    {
      url: 'images/obsidian-sky-deck.jpg',
      caption: 'Rooftop Heated Plunge Pool & Sea Link Skyline',
    },
    {
      url: 'images/obsidian-dining-bar.jpg',
      caption: 'Backlit Onyx Private Bar & Skyline Dining Room',
    },
  ],
  'pavilion-aura': [
    {
      url: 'images/coastal-pavilion.jpg',
      caption: 'Oceanfront Reflection Deck at Golden Hour',
    },
    {
      url: 'images/aura-courtyard.jpg',
      caption: 'Teak Colonnade & Basalt Water-Lily Courtyard',
    },
    {
      url: 'images/aura-kitchen-atelier.jpg',
      caption: 'Sculptural Stone Chef’s Kitchen & Teak Atelier',
    },
  ],
  'chalet-monolith': [
    {
      url: 'images/alpine-retreat.jpg',
      caption: 'Blue-Hour Charred Cedar Chalet & Mountain Ridge',
    },
    {
      url: 'images/monolith-hearth-lounge.jpg',
      caption: 'Double-Height Deodar Cedar & Slate Fireplace Salon',
    },
    {
      url: 'images/monolith-cedar-spa.jpg',
      caption: 'Steaming Outdoor Basalt Hydro-Spa Deck',
    },
  ],
  'atrium-residence-ix': [
    {
      url: 'images/sculptural-atrium.jpg',
      caption: 'Zenithal Skylight & Helical Travertine Stair',
    },
    {
      url: 'images/atrium-library-study.jpg',
      caption: 'Modernist Walnut Library & Art Plinth Gallery',
    },
    {
      url: 'images/atrium-garden-loggia.jpg',
      caption: 'Lutyens Sandstone Veranda & Reflection Channel',
    },
  ],
  'basalt-wellness-estate': [
    {
      url: 'images/wellness-sanctuary.jpg',
      caption: '25m Carved Basalt Indoor Thermal Lap Pool',
    },
    {
      url: 'images/basalt-mountain-facade.jpg',
      caption: 'Misty Himalayan Ridge Glass & Basalt Facade',
    },
    {
      url: 'images/basalt-ayurvedic-suite.jpg',
      caption: 'Private Stone Soaking Tub & Fern Rain Courtyard',
    },
  ],
};

function seedInitialData() {
  const countRow = db.prepare('SELECT COUNT(*) AS count FROM projects').get() as {
    count: number;
  };
  const now = new Date().toISOString();

  if (countRow.count === 0) {
    const sampleProjects = [
      {
        id: 'villa-solaris',
        title: 'Villa Solaris Cliffside',
        subtitle: 'Cantilevered Laterite & Arabian Sea Horizon',
        category: 'Coastal Villa',
        location: 'Vagator Ridge, Goa',
        country: 'India',
        price: '₹95 Cr',
        price_numeric: 950000000,
        status: 'Architectural Trophy',
        beds: 7,
        baths: 9,
        area_sq_ft: '12,400',
        architect: 'Atelier Deshmukh & Partners',
        year: '2026',
        cover_image: 'images/villa-twilight.jpg',
        description:
          'Anchored into coastal basalt cliffs overlooking the Arabian Sea in North Goa, Villa Solaris pairs cantilevered travertine planes with double-height low-iron glass walls and a 32-meter horizon pool.',
        highlights: [
          '32m Cantilevered Saltwater Infinity Pool',
          'Private Sea Cove & Yacht Tender Access',
          'Subterranean 8-Car Climate-Controlled Vault',
          'Lutron HomeWorks Monsoon-Sealed Automation',
        ],
      },
      {
        id: 'obsidian-crown-penthouse',
        title: 'The Obsidian Crown',
        subtitle: 'Triplex Sky Residence Overlooking Sea Link',
        category: 'Penthouse',
        location: 'Worli Sea Face, Mumbai',
        country: 'India',
        price: '₹165 Cr',
        price_numeric: 1650000000,
        status: 'Private Listing',
        beds: 5,
        baths: 6,
        area_sq_ft: '9,850',
        architect: 'Mehta & Sterling Studio',
        year: '2026',
        cover_image: 'images/penthouse-living.jpg',
        description:
          'Spanning the top three levels above Worli Sea Face with unobstructed Bandra–Worli Sea Link panoramas, The Obsidian Crown showcases bookmatched dark marble, warm bronze coves, and a private sky loggia.',
        highlights: [
          '22-Foot Double-Height Great Salon',
          'Private Biometric Express Lift Lobby',
          '2,400 sq.ft. Heated Sky Deck & Fire Lounge',
          'Acoustic Triple-Laminated Monsoon Glazing',
        ],
      },
      {
        id: 'pavilion-aura',
        title: 'Pavilion Aura Sanctuary',
        subtitle: 'Burmese Teak Soffits & Mandwa Reflection Deck',
        category: 'Coastal Villa',
        location: 'Alibaug, Maharashtra',
        country: 'India',
        price: '₹78 Cr',
        price_numeric: 780000000,
        status: 'Available',
        beds: 6,
        baths: 8,
        area_sq_ft: '11,200',
        architect: 'Studio Kapadia',
        year: '2025',
        cover_image: 'images/coastal-pavilion.jpg',
        description:
          'Just 20 minutes by private speedboat from Gateway of India, Pavilion Aura blends brushed brass mullions, Malabar teak soffits, and a sunken travertine fire court along Alibaug’s quiet coast.',
        highlights: [
          'Private Helipad & Mandwa Jetty Transfer',
          'Sunken Travertine Water-Court Lounge',
          'Bespoke Chef’s Atelier & Wine Cellar',
          'Integrated Solar-Reflective Brise-Soleil',
        ],
      },
      {
        id: 'chalet-monolith',
        title: 'Chalet Monolith',
        subtitle: 'Charred Deodar Cedar & Heated Himalayan Spa',
        category: 'Himalayan Retreat',
        location: 'Mashobra, Shimla',
        country: 'India',
        price: '₹54 Cr',
        price_numeric: 540000000,
        status: 'Available',
        beds: 6,
        baths: 7,
        area_sq_ft: '8,900',
        architect: 'Bhatia & Oberoi Architects',
        year: '2026',
        cover_image: 'images/alpine-retreat.jpg',
        description:
          'Elevated amid ancient deodar forests at 2,200 meters in Mashobra, Chalet Monolith blends charred Himalayan cedar, Himachal slate, and an outdoor steaming basalt hydro-spa facing snow peaks.',
        highlights: [
          'Panoramic Dhauladhar & Greater Himalaya Views',
          'Outdoor Geothermal Infinity Hydro-Spa',
          'Private Screening Room & Library Lounge',
          'Radiant Hydronic Stone Flooring Throughout',
        ],
      },
      {
        id: 'atrium-residence-ix',
        title: 'Atrium Residence IX',
        subtitle: 'Sculptural Travertine Spiral & Skylight Estate',
        category: 'Penthouse',
        location: 'Lutyens’ Zone, New Delhi',
        country: 'India',
        price: '₹120 Cr',
        price_numeric: 1200000000,
        status: 'Private Listing',
        beds: 4,
        baths: 5,
        area_sq_ft: '7,600',
        architect: 'Rao & Khanna Collective',
        year: '2025',
        cover_image: 'images/sculptural-atrium.jpg',
        description:
          'An architectural jewel box in New Delhi’s heritage green enclave centered around a hand-carved helical travertine staircase bathed in natural zenithal skylight and warm bronze illumination.',
        highlights: [
          'Hand-Carved Helical Travertine Stair',
          'Retractable Acoustic Glass Skylight',
          'Museum-Grade HEPA Air & Art Security',
          '24-Hour White-Glove Estate Concierge',
        ],
      },
      {
        id: 'basalt-wellness-estate',
        title: 'The Basalt Sanctuary',
        subtitle: 'Subterranean Thermal Spa & Ridge Compound',
        category: 'Himalayan Retreat',
        location: 'Mussoorie Ridge, Uttarakhand',
        country: 'India',
        price: '₹88 Cr',
        price_numeric: 880000000,
        status: 'Architectural Trophy',
        beds: 7,
        baths: 9,
        area_sq_ft: '13,800',
        architect: 'Studio Garhwal',
        year: '2026',
        cover_image: 'images/wellness-sanctuary.jpg',
        description:
          'Set above the Doon Valley mist line, this private mountain sanctuary features a carved dark basalt thermal wellness pavilion, 25-meter heated indoor lap pool, cedar sauna, and private orchard.',
        highlights: [
          'Carved Basalt 25m Indoor Thermal Pool',
          'Private Mountain Helipad & Tea Pavilion',
          'Ayurvedic Hammam & Sound Bath Suite',
          'Terraced Pine Reserve & Guest Villa',
        ],
      },
    ];

    const insertProject = db.prepare(`
      INSERT INTO projects (
        id, title, subtitle, category, location, country, price, price_numeric,
        status, beds, baths, area_sq_ft, architect, year, cover_image,
        description, highlights_json, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertGallery = db.prepare(`
      INSERT INTO project_gallery (project_id, image_url, caption, created_at)
      VALUES (?, ?, ?, ?)
    `);

    db.exec('BEGIN');
    try {
      for (const p of sampleProjects) {
        insertProject.run(
          p.id,
          p.title,
          p.subtitle,
          p.category,
          p.location,
          p.country,
          p.price,
          p.price_numeric,
          p.status,
          p.beds,
          p.baths,
          p.area_sq_ft,
          p.architect,
          p.year,
          p.cover_image,
          p.description,
          JSON.stringify(p.highlights),
          now,
          now
        );

        for (const g of UNIQUE_GALLERY_BY_PROJECT[p.id] ?? []) {
          insertGallery.run(p.id, g.url, g.caption, now);
        }
      }

      db.prepare(
        `INSERT OR REPLACE INTO schema_meta (key, value) VALUES ('gallery_unique_v2', '1')`
      ).run();
      db.prepare(
        `INSERT OR REPLACE INTO schema_meta (key, value) VALUES ('clean_enquiries_v1', '1')`
      ).run();
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
    return;
  }

  // Upgrade existing databases (local & Railway /data volume) once to unique non-repeating gallery images
  const migrated = db
    .prepare(`SELECT value FROM schema_meta WHERE key = 'gallery_unique_v2'`)
    .get() as { value: string } | undefined;

  if (!migrated) {
    const deleteOldSeededGallery = db.prepare(
      `DELETE FROM project_gallery WHERE project_id = ? AND image_url LIKE 'images/%'`
    );
    const insertGallery = db.prepare(
      `INSERT INTO project_gallery (project_id, image_url, caption, created_at) VALUES (?, ?, ?, ?)`
    );

    db.exec('BEGIN');
    try {
      for (const [projId, entries] of Object.entries(UNIQUE_GALLERY_BY_PROJECT)) {
        const exists = db
          .prepare('SELECT id FROM projects WHERE id = ?')
          .get(projId);
        if (!exists) continue;
        deleteOldSeededGallery.run(projId);
        for (const g of entries) {
          insertGallery.run(projId, g.url, g.caption, now);
        }
      }
      db.prepare(
        `INSERT OR REPLACE INTO schema_meta (key, value) VALUES ('gallery_unique_v2', '1')`
      ).run();
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  // Remove fake/test enquiry rows and deduplicate enquiries & gallery rows once
  const cleanedEnquiries = db
    .prepare(`SELECT value FROM schema_meta WHERE key = 'clean_enquiries_v1'`)
    .get() as { value: string } | undefined;

  if (!cleanedEnquiries) {
    db.exec('BEGIN');
    try {
      db.prepare(
        `DELETE FROM enquiries WHERE reference_code IN ('AUR-482910', 'AUR-519042', 'AUR-290419')`
      ).run();
      db.prepare(
        `DELETE FROM enquiries
         WHERE id NOT IN (
           SELECT MAX(id)
           FROM enquiries
           GROUP BY LOWER(TRIM(email)), LOWER(TRIM(property_interested_in)), LOWER(TRIM(message))
         )`
      ).run();
      db.prepare(
        `DELETE FROM project_gallery
         WHERE id NOT IN (
           SELECT MIN(id)
           FROM project_gallery
           GROUP BY project_id, image_url
         )`
      ).run();
      db.prepare(
        `INSERT OR REPLACE INTO schema_meta (key, value) VALUES ('clean_enquiries_v1', '1')`
      ).run();
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }
}

seedInitialData();
