import type { LeadStatus, ServiceCategoryId, ServiceItem, SiteSettings } from "@/types";

export const VALID_CATEGORIES: readonly ServiceCategoryId[] = [
  "plumbing",
  "electrical",
  "household",
  "windows-doors",
  "other",
];

export const VALID_LEAD_STATUSES: readonly LeadStatus[] = [
  "new",
  "in_progress",
  "completed",
  "cancelled",
];

export function isValidCategory(value: unknown): value is ServiceCategoryId {
  return typeof value === "string" && (VALID_CATEGORIES as readonly string[]).includes(value);
}

export function isValidLeadStatus(value: unknown): value is LeadStatus {
  return typeof value === "string" && (VALID_LEAD_STATUSES as readonly string[]).includes(value);
}

/**
 * Allows only safe URL schemes for clickable links (https, http, viber, tg, mailto, tel)
 * or internal root-relative paths (e.g. /demo/). Blocks javascript:, data:, vbscript:, etc.
 */
export function isSafeContactUrl(value: unknown): boolean {
  if (value === undefined || value === null || value === "") return true;
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;

  try {
    const parsed = new URL(trimmed);
    return ["https:", "http:", "viber:", "tg:", "mailto:", "tel:"].includes(parsed.protocol);
  } catch {
    return false;
  }
}

export function validateServiceItem(
  input: unknown,
  requireId = false
): { ok: true; value: Partial<ServiceItem> } | { ok: false; error: string } {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Некорректный объект услуги" };
  }
  const obj = input as Record<string, unknown>;

  if (requireId && (typeof obj.id !== "string" || !obj.id.trim())) {
    return { ok: false, error: "Отсутствует ID услуги" };
  }

  if (typeof obj.name !== "string" || !obj.name.trim() || obj.name.trim().length > 200) {
    return { ok: false, error: "Укажите название услуги (до 200 символов)" };
  }

  if (!isValidCategory(obj.category)) {
    return { ok: false, error: "Недопустимая категория услуги" };
  }

  let priceFrom: number | null = null;
  if (obj.priceFrom !== null && obj.priceFrom !== undefined && obj.priceFrom !== "") {
    const num = Number(obj.priceFrom);
    if (!Number.isFinite(num) || num < 0 || num > 100000) {
      return { ok: false, error: "Цена должна быть числом от 0 до 100 000 BYN" };
    }
    priceFrom = Math.round(num * 100) / 100;
  }

  const description =
    typeof obj.description === "string" ? obj.description.trim().slice(0, 500) : "";
  const unit =
    typeof obj.unit === "string" && obj.unit.trim()
      ? obj.unit.trim().slice(0, 40)
      : undefined;
  const priceLabel =
    typeof obj.priceLabel === "string" && obj.priceLabel.trim()
      ? obj.priceLabel.trim().slice(0, 40)
      : undefined;

  return {
    ok: true,
    value: {
      ...(typeof obj.id === "string" ? { id: obj.id.trim() } : {}),
      category: obj.category,
      name: obj.name.trim(),
      priceFrom,
      priceLabel,
      unit,
      description,
      isPopular: Boolean(obj.isPopular),
      isActive: obj.isActive !== false,
    },
  };
}

export function validateSettingsPatch(
  input: unknown
): { ok: true; value: Partial<SiteSettings> } | { ok: false; error: string } {
  if (!input || typeof input !== "object") {
    return { ok: false, error: "Некорректный формат настроек" };
  }
  const obj = input as Record<string, unknown>;

  if (!isSafeContactUrl(obj.telegramContactUrl)) {
    return {
      ok: false,
      error: "Недопустимая ссылка Telegram (разрешены https://, tg:// или путь /...)",
    };
  }
  if (!isSafeContactUrl(obj.viberContactUrl)) {
    return {
      ok: false,
      error: "Недопустимая ссылка Viber (разрешены https://, viber:// или путь /...)",
    };
  }

  if (obj.email !== undefined && (typeof obj.email !== "string" || obj.email.length > 160)) {
    return { ok: false, error: "Некорректный email" };
  }
  if (
    obj.phonePrimary !== undefined &&
    (typeof obj.phonePrimary !== "string" || !obj.phonePrimary.trim() || obj.phonePrimary.length > 40)
  ) {
    return { ok: false, error: "Укажите корректный основной телефон" };
  }
  if (
    obj.workHours !== undefined &&
    (typeof obj.workHours !== "string" || !obj.workHours.trim() || obj.workHours.length > 120)
  ) {
    return { ok: false, error: "Укажите корректный режим работы" };
  }

  return { ok: true, value: obj as Partial<SiteSettings> };
}
