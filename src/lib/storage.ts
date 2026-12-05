import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import type { LeadRecord, ServiceItem, SiteSettings } from "@/types";

const DATA_DIR = path.join(process.cwd(), "data");
const SERVICES_PATH = path.join(DATA_DIR, "services.json");
const SETTINGS_PATH = path.join(DATA_DIR, "settings.json");
const LEADS_PATH = path.join(DATA_DIR, "leads.json");

// Per-file write queue to prevent concurrent read-modify-write race conditions on a single VPS
const writeQueues = new Map<string, Promise<void>>();

async function enqueueWrite<T>(filePath: string, task: () => Promise<T>): Promise<T> {
  const prev = writeQueues.get(filePath) ?? Promise.resolve();
  let release!: () => void;
  const next = new Promise<void>((resolve) => {
    release = resolve;
  });
  writeQueues.set(filePath, prev.then(() => next));

  await prev;
  try {
    return await task();
  } finally {
    release();
  }
}

function isEnoentError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === "ENOENT"
  );
}

async function readJsonStrict<T>(
  filePath: string,
  options?: { allowMissing?: boolean; defaultValue?: T }
): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch (err) {
    if (options?.allowMissing && isEnoentError(err)) {
      return options.defaultValue as T;
    }
    console.error(`[storage] Failed to read or parse ${filePath}:`, err);
    throw new Error(`Storage read error for ${path.basename(filePath)}`);
  }
}

async function writeJsonAtomic<T>(filePath: string, data: T): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const serialized = JSON.stringify(data, null, 2);
  const tmpPath = `${filePath}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  const backupPath = `${filePath}.bak`;

  // Create a backup of the previous valid file before replacing it
  try {
    await fs.copyFile(filePath, backupPath);
  } catch (err) {
    if (!isEnoentError(err)) {
      console.warn(`[storage] Could not refresh backup ${backupPath}:`, err);
    }
  }

  await fs.writeFile(tmpPath, serialized, "utf-8");
  await fs.rename(tmpPath, filePath);
}

export async function getServices(): Promise<ServiceItem[]> {
  return readJsonStrict<ServiceItem[]>(SERVICES_PATH);
}

export async function saveServices(services: ServiceItem[]): Promise<void> {
  return enqueueWrite(SERVICES_PATH, () => writeJsonAtomic(SERVICES_PATH, services));
}

export async function mutateServices(
  updater: (current: ServiceItem[]) => ServiceItem[]
): Promise<ServiceItem[]> {
  return enqueueWrite(SERVICES_PATH, async () => {
    const current = await readJsonStrict<ServiceItem[]>(SERVICES_PATH);
    const updated = updater(current);
    await writeJsonAtomic(SERVICES_PATH, updated);
    return updated;
  });
}

export async function getSettings(): Promise<SiteSettings> {
  return readJsonStrict<SiteSettings>(SETTINGS_PATH);
}

export async function saveSettings(settings: SiteSettings): Promise<void> {
  return enqueueWrite(SETTINGS_PATH, () => writeJsonAtomic(SETTINGS_PATH, settings));
}

export async function getLeads(): Promise<LeadRecord[]> {
  return readJsonStrict<LeadRecord[]>(LEADS_PATH, {
    allowMissing: true,
    defaultValue: [],
  });
}

export async function mutateLeads(
  updater: (current: LeadRecord[]) => LeadRecord[]
): Promise<LeadRecord[]> {
  return enqueueWrite(LEADS_PATH, async () => {
    const current = await readJsonStrict<LeadRecord[]>(LEADS_PATH, {
      allowMissing: true,
      defaultValue: [],
    });
    const updated = updater(current);
    await writeJsonAtomic(LEADS_PATH, updated);
    return updated;
  });
}
