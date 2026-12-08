import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  deleteLeadPhoto,
  getLeads,
  getSettings,
  mutateLeads,
  readLeadPhoto,
  saveLeadPhoto,
} from "@/lib/storage";
import { isValidLeadStatus } from "@/lib/validation";
import type { LeadRecord } from "@/types";

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_TELEGRAM_CAPTION_LEN = 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (ipHits.size > 1000) {
    for (const [key, list] of ipHits) {
      const fresh = list.filter((t) => now - t < RATE_WINDOW_MS);
      if (fresh.length === 0) ipHits.delete(key);
      else ipHits.set(key, fresh);
    }
  }
  const timestamps = (ipHits.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  ipHits.set(ip, timestamps);
  return false;
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "local";
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function truncatePlain(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, Math.max(0, maxLen - 1))}…`;
}

/**
 * Builds valid HTML for Telegram sendMessage or sendPhoto caption.
 * Always truncates plain-text fields BEFORE HTML escaping/wrapping so tags and entities
 * are never split mid-token (avoiding Telegram 400 Bad Request).
 */
function buildLeadMessageHtml(lead: LeadRecord, forCaption: boolean): string {
  const maxService = forCaption ? 360 : 800;
  const maxMessage = forCaption ? 260 : 600;

  const build = (srvLimit: number, msgLimit: number) =>
    [
      "<b>Новая заявка — Мастер Хелп (Минск)</b>",
      "",
      `<b>Телефон:</b> ${escapeHtml(truncatePlain(lead.phone, 40))}`,
      lead.name ? `<b>Имя:</b> ${escapeHtml(truncatePlain(lead.name, 80))}` : null,
      lead.service
        ? `<b>Услуга / смета:</b>\n${escapeHtml(truncatePlain(lead.service, srvLimit))}`
        : null,
      lead.district
        ? `<b>Район:</b> ${escapeHtml(truncatePlain(lead.district, 60))}`
        : null,
      lead.message
        ? `<b>Комментарий:</b> ${escapeHtml(truncatePlain(lead.message, msgLimit))}`
        : null,
      `<b>Страница:</b> ${escapeHtml(truncatePlain(lead.sourcePage, 80))}`,
    ]
      .filter(Boolean)
      .join("\n");

  let html = build(maxService, maxMessage);
  if (forCaption && html.length > MAX_TELEGRAM_CAPTION_LEN) {
    html = build(180, 120);
  }
  if (forCaption && html.length > MAX_TELEGRAM_CAPTION_LEN) {
    html = build(80, 60);
  }
  return html;
}

async function sendTelegramNotification(
  lead: LeadRecord,
  botToken: string,
  chatId: string,
  photo?: { blob: Blob; filename: string }
): Promise<{ ok: boolean; error?: string }> {
  if (!botToken || !chatId) {
    return {
      ok: false,
      error: "Telegram Bot Token или Chat ID не настроены",
    };
  }

  const text = buildLeadMessageHtml(lead, Boolean(photo));
  let lastError = "Неизвестная ошибка Telegram API";

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      let res: Response;

      if (photo) {
        const form = new FormData();
        form.append("chat_id", chatId);
        form.append("caption", text);
        form.append("parse_mode", "HTML");
        form.append("photo", photo.blob, photo.filename);

        res = await fetch(
          `https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendPhoto`,
          {
            method: "POST",
            body: form,
            signal: AbortSignal.timeout(12000),
          }
        );
      } else {
        res = await fetch(
          `https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: chatId,
              text,
              parse_mode: "HTML",
            }),
            signal: AbortSignal.timeout(8000),
          }
        );
      }

      if (res.ok) {
        return { ok: true };
      }
      const errText = await res.text().catch(() => "");
      lastError = `HTTP ${res.status}${errText ? `: ${errText.slice(0, 120)}` : ""}`;
    } catch (err) {
      lastError = err instanceof Error ? err.message : "Таймаут соединения с Telegram";
    }

    if (attempt < 2) {
      await new Promise((r) => setTimeout(r, 700));
    }
  }

  console.error(`[leads] Telegram delivery failed for ${lead.id}:`, lastError);
  return { ok: false, error: lastError };
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }
  try {
    const leads = await getLeads();
    return NextResponse.json({ leads });
  } catch {
    return NextResponse.json({ error: "Ошибка чтения базы заявок" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (isRateLimited(ip)) {
      return NextResponse.json(
        {
          error:
            "Слишком много заявок за короткое время. Подождите пару минут или позвоните нам напрямую.",
        },
        { status: 429 }
      );
    }

    const contentType = request.headers.get("content-type") || "";
    let name = "";
    let phone = "";
    let service = "";
    let district = "";
    let message = "";
    let sourcePage = "/";
    let website = "";
    let photoBuffer: ArrayBuffer | undefined;
    let photoMime = "";
    let photoOrigName = "photo.jpg";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      name = String(formData.get("name") || "");
      phone = String(formData.get("phone") || "");
      service = String(formData.get("service") || "");
      district = String(formData.get("district") || "");
      message = String(formData.get("message") || "");
      sourcePage = String(formData.get("sourcePage") || "/");
      website = String(formData.get("website") || "");

      const file = formData.get("photo");
      if (file instanceof File && file.size > 0) {
        if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
          return NextResponse.json(
            { error: "Поддерживаются только изображения JPG, PNG или WebP" },
            { status: 400 }
          );
        }
        if (file.size > MAX_PHOTO_BYTES) {
          return NextResponse.json(
            { error: "Размер фото не должен превышать 5 МБ" },
            { status: 400 }
          );
        }
        photoBuffer = await file.arrayBuffer();
        photoMime = file.type;
        photoOrigName = file.name || "photo.jpg";
      }
    } else {
      const body = (await request.json()) as {
        name?: string;
        phone?: string;
        service?: string;
        district?: string;
        message?: string;
        sourcePage?: string;
        website?: string;
      };
      name = body.name || "";
      phone = body.phone || "";
      service = body.service || "";
      district = body.district || "";
      message = body.message || "";
      sourcePage = body.sourcePage || "/";
      website = body.website || "";
    }

    if (website.trim().length > 0) {
      return NextResponse.json({ ok: true, leadId: "filtered", telegramSent: false });
    }

    const cleanPhone = phone.trim();
    if (!cleanPhone || cleanPhone.replace(/\D/g, "").length < 7) {
      return NextResponse.json(
        { error: "Пожалуйста, введите корректный номер телефона" },
        { status: 400 }
      );
    }

    const leadId = `lead-${crypto.randomUUID()}`;
    let photoFilename: string | undefined;
    let photoPayload: { blob: Blob; filename: string } | undefined;

    if (photoBuffer && photoMime) {
      photoFilename = await saveLeadPhoto(leadId, photoMime, photoBuffer);
      photoPayload = {
        blob: new Blob([photoBuffer], { type: photoMime }),
        filename: photoOrigName,
      };
    }

    const settings = await getSettings();
    const botToken = settings.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN || "";
    const chatId = settings.telegramChatId || process.env.TELEGRAM_CHAT_ID || "";

    const newLead: LeadRecord = {
      id: leadId,
      name: name.trim().slice(0, 100),
      phone: cleanPhone.slice(0, 40),
      service: service.trim().slice(0, 800) || undefined,
      district: district.trim().slice(0, 80) || undefined,
      message: message.trim().slice(0, 600) || undefined,
      sourcePage: sourcePage.trim().slice(0, 120),
      createdAt: new Date().toISOString(),
      status: "new",
      telegramSent: false,
      hasPhoto: Boolean(photoPayload),
      photoFilename,
    };

    const tgResult = await sendTelegramNotification(
      newLead,
      botToken,
      chatId,
      photoPayload
    );
    newLead.telegramSent = tgResult.ok;
    if (!tgResult.ok && tgResult.error) {
      newLead.telegramError = tgResult.error;
    }

    await mutateLeads((current) => [newLead, ...current]);

    return NextResponse.json(
      {
        ok: true,
        leadId: newLead.id,
        telegramSent: newLead.telegramSent,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Не удалось отправить заявку. Позвоните нам по телефону." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      id?: unknown;
      status?: unknown;
      action?: unknown;
    };

    if (typeof body.id !== "string" || !body.id.trim()) {
      return NextResponse.json({ error: "Не указан ID заявки" }, { status: 400 });
    }
    const leadId = body.id.trim();

    if (body.action === "retry_telegram") {
      const leads = await getLeads();
      const target = leads.find((l) => l.id === leadId);
      if (!target) {
        return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
      }

      const settings = await getSettings();
      const botToken = settings.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN || "";
      const chatId = settings.telegramChatId || process.env.TELEGRAM_CHAT_ID || "";
      const savedPhoto = target.photoFilename
        ? await readLeadPhoto(target.photoFilename)
        : undefined;

      const tgResult = await sendTelegramNotification(
        target,
        botToken,
        chatId,
        savedPhoto
      );

      const updated = await mutateLeads((current) =>
        current.map((lead) =>
          lead.id === leadId
            ? {
                ...lead,
                telegramSent: tgResult.ok,
                telegramError: tgResult.ok ? undefined : tgResult.error,
              }
            : lead
        )
      );

      return NextResponse.json({
        leads: updated,
        telegramSent: tgResult.ok,
        telegramError: tgResult.error,
      });
    }

    if (!isValidLeadStatus(body.status)) {
      return NextResponse.json(
        { error: "Недопустимый статус заявки" },
        { status: 400 }
      );
    }

    const nextStatus = body.status;
    let found = false;
    const updated = await mutateLeads((current) =>
      current.map((lead) => {
        if (lead.id !== leadId) return lead;
        found = true;
        return { ...lead, status: nextStatus };
      })
    );
    if (!found) {
      return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
    }
    return NextResponse.json({ leads: updated });
  } catch {
    return NextResponse.json({ error: "Ошибка обновления заявки" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Не указан ID заявки" }, { status: 400 });
    }

    const existing = await getLeads();
    const target = existing.find((l) => l.id === id);
    if (target?.photoFilename) {
      await deleteLeadPhoto(target.photoFilename);
    }

    const updated = await mutateLeads((current) =>
      current.filter((lead) => lead.id !== id)
    );
    return NextResponse.json({ leads: updated });
  } catch {
    return NextResponse.json({ error: "Ошибка удаления заявки" }, { status: 500 });
  }
}
