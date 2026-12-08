import fs from "fs/promises";
import os from "os";
import path from "path";
import crypto from "crypto";
import type { LeadRecord, ServiceItem, SiteSettings } from "@/types";

const BUNDLED_DATA_DIR = path.join(process.cwd(), "data");
const SERVERLESS_DATA_DIR = path.join(os.tmpdir(), "master-help-data");

export function isServerlessStorage(): boolean {
  return Boolean(process.env.VERCEL === "1" || process.env.AWS_LAMBDA_FUNCTION_NAME);
}

function getWritableDataDir(): string {
  if (process.env.DATA_DIR?.trim()) {
    return process.env.DATA_DIR.trim();
  }
  return isServerlessStorage() ? SERVERLESS_DATA_DIR : BUNDLED_DATA_DIR;
}

export function getUploadsDir(): string {
  return path.join(getWritableDataDir(), "uploads");
}

function getFilePath(filename: string): string {
  return path.join(getWritableDataDir(), filename);
}

function getBundledPath(filename: string): string {
  return path.join(BUNDLED_DATA_DIR, filename);
}

// Per-file write queue to prevent concurrent read-modify-write race conditions
const writeQueues = new Map<string, Promise<void>>();
// In-memory fallback cache if the underlying runtime filesystem is completely read-only
const memoryCache = new Map<string, unknown>();

async function enqueueWrite<T>(key: string, task: () => Promise<T>): Promise<T> {
  const prev = writeQueues.get(key) ?? Promise.resolve();
  let release!: () => void;
  const next = new Promise<void>((resolve) => {
    release = resolve;
  });
  writeQueues.set(key, prev.then(() => next));

  await prev;
  try {
    return await task();
  } finally {
    release();
  }
}

function getErrorCode(err: unknown): string | undefined {
  if (typeof err === "object" && err !== null && "code" in err) {
    return (err as { code?: string }).code;
  }
  return undefined;
}

async function readJsonStrict<T>(
  filename: string,
  options?: { allowMissing?: boolean; defaultValue?: T }
): Promise<T> {
  const targetPath = getFilePath(filename);

  try {
    const raw = await fs.readFile(targetPath, "utf-8");
    const parsed = JSON.parse(raw) as T;
    memoryCache.set(filename, parsed);
    return parsed;
  } catch (err) {
    const code = getErrorCode(err);

    // On serverless (/tmp), seed from bundled read-only data/ on cold start
    if (code === "ENOENT" && targetPath !== getBundledPath(filename)) {
      try {
        const bundledRaw = await fs.readFile(getBundledPath(filename), "utf-8");
        const parsed = JSON.parse(bundledRaw) as T;
        memoryCache.set(filename, parsed);
        return parsed;
      } catch (bundledErr) {
        if (options?.allowMissing && getErrorCode(bundledErr) === "ENOENT") {
          return options.defaultValue as T;
        }
        console.error(`[storage] Failed to read bundled ${filename}:`, bundledErr);
        throw new Error(`Storage read error for ${filename}`);
      }
    }

    if (code === "ENOENT" && options?.allowMissing) {
      return (memoryCache.get(filename) as T | undefined) ?? (options.defaultValue as T);
    }

    if (memoryCache.has(filename)) {
      return memoryCache.get(filename) as T;
    }

    console.error(`[storage] Failed to read or parse ${targetPath}:`, err);
    throw new Error(`Storage read error for ${filename}`);
  }
}

async function writeJsonAtomic<T>(filename: string, data: T): Promise<void> {
  memoryCache.set(filename, data);
  const dir = getWritableDataDir();
  const targetPath = getFilePath(filename);
  const serialized = JSON.stringify(data, null, 2);

  try {
    await fs.mkdir(dir, { recursive: true });
    const tmpPath = `${targetPath}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`;
    const backupPath = `${targetPath}.bak`;

    if (!isServerlessStorage()) {
      try {
        await fs.copyFile(targetPath, backupPath);
      } catch (err) {
        if (getErrorCode(err) !== "ENOENT") {
          console.warn(`[storage] Could not refresh backup ${backupPath}:`, err);
        }
      }
    }

    try {
      await fs.writeFile(tmpPath, serialized, "utf-8");
      await fs.rename(tmpPath, targetPath);
    } catch (writeErr) {
      await fs.unlink(tmpPath).catch(() => {});
      throw writeErr;
    }
  } catch (err) {
    const code = getErrorCode(err);
    // Graceful fallback on strictly read-only serverless containers
    if (code === "EROFS" || code === "EACCES" || code === "EPERM") {
      console.warn(
        `[storage] Filesystem is read-only (${code}); kept ${filename} in memory for this runtime.`
      );
      return;
    }
    throw err;
  }
}

export async function saveLeadPhoto(
  leadId: string,
  mimeType: string,
  buffer: ArrayBuffer
): Promise<string | undefined> {
  const ext =
    mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
  const filename = `${leadId}.${ext}`;
  const uploadsDir = getUploadsDir();

  try {
    await fs.mkdir(uploadsDir, { recursive: true });
    await fs.writeFile(path.join(uploadsDir, filename), Buffer.from(buffer));
    return filename;
  } catch (err) {
    console.warn(`[storage] Could not persist photo ${filename}:`, err);
    return undefined;
  }
}

export async function readLeadPhoto(
  filename: string
): Promise<{ blob: Blob; filename: string } | undefined> {
  const safeName = path.basename(filename);
  const filePath = path.join(getUploadsDir(), safeName);
  try {
    const buf = await fs.readFile(filePath);
    const mime = safeName.endsWith(".png")
      ? "image/png"
      : safeName.endsWith(".webp")
      ? "image/webp"
      : "image/jpeg";
    return { blob: new Blob([buf], { type: mime }), filename: safeName };
  } catch {
    return undefined;
  }
}

export async function deleteLeadPhoto(filename: string | undefined): Promise<void> {
  if (!filename) return;
  const safeName = path.basename(filename);
  try {
    await fs.unlink(path.join(getUploadsDir(), safeName));
  } catch {
    // Ignore missing file on cleanup
  }
}

export async function getServices(): Promise<ServiceItem[]> {
  return readJsonStrict<ServiceItem[]>("services.json");
}

export async function saveServices(services: ServiceItem[]): Promise<void> {
  return enqueueWrite("services.json", () => writeJsonAtomic("services.json", services));
}

export async function mutateServices(
  updater: (current: ServiceItem[]) => ServiceItem[]
): Promise<ServiceItem[]> {
  return enqueueWrite("services.json", async () => {
    const current = await readJsonStrict<ServiceItem[]>("services.json");
    const updated = updater(current);
    await writeJsonAtomic("services.json", updated);
    return updated;
  });
}

export async function getSettings(): Promise<SiteSettings> {
  return readJsonStrict<SiteSettings>("settings.json");
}

export async function saveSettings(settings: SiteSettings): Promise<void> {
  return enqueueWrite("settings.json", () => writeJsonAtomic("settings.json", settings));
}

export async function getLeads(): Promise<LeadRecord[]> {
  return readJsonStrict<LeadRecord[]>("leads.json", {
    allowMissing: true,
    defaultValue: [],
  });
}

export async function mutateLeads(
  updater: (current: LeadRecord[]) => LeadRecord[]
): Promise<LeadRecord[]> {
  return enqueueWrite("leads.json", async () => {
    const current = await readJsonStrict<LeadRecord[]>("leads.json", {
      allowMissing: true,
      defaultValue: [],
    });
    const updated = updater(current);
    await writeJsonAtomic("leads.json", updated);
    return updated;
  });
}
