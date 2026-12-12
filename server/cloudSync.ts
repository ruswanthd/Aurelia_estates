import { db } from './db.js';

interface RemoteEnquiry {
  referenceCode?: unknown;
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  propertyInterestedIn?: unknown;
  viewingMode?: unknown;
  message?: unknown;
  createdAt?: unknown;
}

const IS_CLOUD_ENV = Boolean(
  process.env.RAILWAY_ENVIRONMENT ||
    process.env.RAILWAY_PROJECT_ID ||
    process.env.STORAGE_DIR
);
const SYNC_DISABLED = process.env.CLOUD_SYNC_ENABLED === 'false';
const CLOUD_API_BASE = (
  process.env.CLOUD_API_BASE || 'https://aurelia-web-production.up.railway.app'
).replace(/\/+$/, '');

let inFlightSync: Promise<{ inserted: number; totalRemote: number }> | null = null;
let lastSyncErrorMessage = '';

export function isCloudSyncActive(): boolean {
  return !IS_CLOUD_ENV && !SYNC_DISABLED;
}

/**
 * Pulls new enquiries from the Railway cloud API into the local SQLite
 * `enquiries` table and checkpoints the WAL file so local DB tools see rows immediately.
 */
export async function syncCloudEnquiriesOnce(): Promise<{
  inserted: number;
  totalRemote: number;
}> {
  if (!isCloudSyncActive()) {
    return { inserted: 0, totalRemote: 0 };
  }
  if (inFlightSync) {
    return inFlightSync;
  }

  inFlightSync = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    try {
      const res = await fetch(`${CLOUD_API_BASE}/api/enquiries`, {
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`Cloud sync HTTP ${res.status}`);
      }

      const payload = (await res.json()) as { enquiries?: RemoteEnquiry[] };
      const remoteList = Array.isArray(payload.enquiries) ? payload.enquiries : [];

      const findByRef = db.prepare(
        'SELECT id FROM enquiries WHERE reference_code = ? LIMIT 1'
      );
      const findByKey = db.prepare(
        `SELECT id FROM enquiries
         WHERE LOWER(TRIM(email)) = LOWER(?)
           AND LOWER(TRIM(property_interested_in)) = LOWER(?)
           AND LOWER(TRIM(message)) = LOWER(?)
         LIMIT 1`
      );
      const insertStmt = db.prepare(
        `INSERT INTO enquiries (
          reference_code, name, email, phone, property_interested_in,
          viewing_mode, message, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );

      let inserted = 0;
      const chronological = [...remoteList].reverse();

      db.exec('BEGIN');
      try {
        for (const item of chronological) {
          const referenceCode = String(item.referenceCode ?? '').trim();
          const name = String(item.name ?? '').trim();
          const email = String(item.email ?? '').trim();
          const phone = String(item.phone ?? '').trim();
          const propertyInterestedIn = String(item.propertyInterestedIn ?? '').trim();
          const viewingMode =
            item.viewingMode === 'virtual-3d' ? 'virtual-3d' : 'in-person';
          const message = String(item.message ?? '').trim();
          const createdAt =
            String(item.createdAt ?? '').trim() || new Date().toISOString();

          if (!referenceCode || !name || !email || !propertyInterestedIn) {
            continue;
          }

          const existingRef = findByRef.get(referenceCode);
          if (existingRef) continue;

          const existingKey = findByKey.get(email, propertyInterestedIn, message);
          if (existingKey) continue;

          insertStmt.run(
            referenceCode,
            name,
            email,
            phone,
            propertyInterestedIn,
            viewingMode,
            message,
            createdAt
          );
          inserted += 1;
        }
        db.exec('COMMIT');
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }

      if (inserted > 0) {
        try {
          db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
        } catch {
          // Ignore checkpoint contention if another reader holds a brief lock
        }
        console.log(
          `[Cloud Sync] Stored ${inserted} new enquiry record(s) into local SQLite table.`
        );
      }

      lastSyncErrorMessage = '';
      return { inserted, totalRemote: remoteList.length };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg !== lastSyncErrorMessage) {
        lastSyncErrorMessage = msg;
        console.warn(`[Cloud Sync] Deferred (${msg})`);
      }
      return { inserted: 0, totalRemote: 0 };
    } finally {
      clearTimeout(timeout);
      inFlightSync = null;
    }
  })();

  return inFlightSync;
}

export function startCloudEnquirySync(intervalMs = 10_000): () => void {
  if (!isCloudSyncActive()) {
    return () => {};
  }

  void syncCloudEnquiriesOnce();
  const timer = setInterval(() => {
    void syncCloudEnquiriesOnce();
  }, intervalMs);

  return () => clearInterval(timer);
}
