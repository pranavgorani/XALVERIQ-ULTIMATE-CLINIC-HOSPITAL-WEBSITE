import fs from "fs";
import path from "path";
import crypto from "crypto";
import { createSeedDatabase } from "./seed-data";
import { normalizeDoctorVerification } from "./doctor-verification";
import type { AuditLog, DatabaseSchema, UserRole } from "./types";

const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "xalveriq-db.json");

let memoryFallback: DatabaseSchema | null = null;
let writeQueue: Promise<void> = Promise.resolve();

function loadDatabaseSync(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, "utf8");
      const parsed = JSON.parse(raw) as DatabaseSchema;
      if (parsed && parsed.settings && Array.isArray(parsed.departments)) {
        if (Array.isArray(parsed.doctors)) {
          parsed.doctors = parsed.doctors.map(normalizeDoctorVerification);
        }
        memoryFallback = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall through to seed creation if file is unreadable/corrupt
  }

  if (memoryFallback) return memoryFallback;

  const seeded = createSeedDatabase();
  memoryFallback = seeded;
  try {
    fs.mkdirSync(DB_DIR, { recursive: true });
    const tmp = `${DB_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(seeded, null, 2), "utf8");
    fs.renameSync(tmp, DB_FILE);
  } catch {
    // Read-only filesystem (e.g., serverless preview without Supabase connected)
  }
  return seeded;
}

export async function readDb(): Promise<DatabaseSchema> {
  return loadDatabaseSync();
}

export async function mutateDb<T>(
  mutator: (db: DatabaseSchema) => T | Promise<T>
): Promise<T> {
  let result!: T;
  let caughtError: unknown;

  const task = writeQueue.then(async () => {
    try {
      const db = loadDatabaseSync();
      const next = structuredClone(db);
      result = await mutator(next);
      memoryFallback = next;
      try {
        fs.mkdirSync(DB_DIR, { recursive: true });
        const tmp = `${DB_FILE}.${crypto.randomBytes(4).toString("hex")}.tmp`;
        fs.writeFileSync(tmp, JSON.stringify(next, null, 2), "utf8");
        fs.renameSync(tmp, DB_FILE);
      } catch {
        // Keep in-memory state if hosting environment is read-only
      }
    } catch (err) {
      caughtError = err;
    }
  });

  writeQueue = task;
  await task;

  if (caughtError) throw caughtError;
  return result;
}

export function appendAuditLog(
  db: DatabaseSchema,
  entry: {
    actorEmail: string;
    actorRole: UserRole;
    action: string;
    entityType: string;
    entityId: string;
    summary: string;
  }
): void {
  const log: AuditLog = {
    id: `aud-${crypto.randomUUID().slice(0, 8)}`,
    actorEmail: entry.actorEmail,
    actorRole: entry.actorRole,
    action: entry.action,
    entityType: entry.entityType,
    entityId: entry.entityId,
    summary: entry.summary,
    createdAt: new Date().toISOString(),
  };
  db.auditLogs.unshift(log);
  if (db.auditLogs.length > 500) {
    db.auditLogs = db.auditLogs.slice(0, 500);
  }
}

export function getPublicData(db: DatabaseSchema) {
  return {
    settings: db.settings,
    branches: db.branches.filter((b) => b.isActive),
    departments: [...db.departments]
      .filter((d) => d.isPublished)
      .sort((a, b) => a.sortOrder - b.sortOrder),
    doctors: db.doctors.filter((d) => d.isPublished),
    facilities: [...db.facilities]
      .filter((f) => f.isPublished)
      .sort((a, b) => a.sortOrder - b.sortOrder),
    medicines: db.medicines,
    serviceRates: db.serviceRates.filter((r) => r.status === "approved"),
    faqs: [...db.faqs]
      .filter((f) => f.isApproved)
      .sort((a, b) => a.sortOrder - b.sortOrder),
  };
}
