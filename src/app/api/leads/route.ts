import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getLeads, getSettings, mutateLeads } from "@/lib/storage";
import type { LeadRecord, LeadStatus } from "@/types";

// Simple sliding-window rate limiter per IP (5 requests per 10 minutes)
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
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

function buildLeadMessageHtml(lead: LeadRecord): string {
  return [
    "<b>Новая заявка — Мастер Хелп (Минск)</b>",
    "",
    `<b>Телефон:</b> ${escapeHtml(lead.phone)}`,
    lead.name ? `<b>Имя:</b> ${escapeHtml(lead.name)}` : null,
    lead.service ? `<b>Услуга / смета:</b>\n${escapeHtml(lead.service)}` : null,
    lead.district ? `<b>Район:</b> ${escapeHtml(lead.district)}` : null,
    lead.message ? `<b>Комментарий:</b> ${escapeHtml(lead.message)}` : null,
    `<b>Страница:</b> ${escapeHtml(lead.sourcePage)}`,
  ]
    .filter(Boolean)
    .join("\n");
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

  const text = buildLeadMessageHtml(lead);
  let lastError = "Неизвестная ошибка Telegram API";

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      let res: Response;

      if (photo) {
        const form = new FormData();
        form.append("chat_id", chatId);
        form.append("caption", text.slice(0, 1020));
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
    let photoPayload: { blob: Blob; filename: string } | undefined;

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
        const arrayBuf = await file.arrayBuffer();
        photoPayload = {
          blob: new Blob([arrayBuf], { type: file.type }),
          filename: file.name || "photo.jpg",
        };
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

    // Silently discard automated bot submissions that fill the hidden honeypot field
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

    const settings = await getSettings();
    const botToken = settings.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN || "";
    const chatId = settings.telegramChatId || process.env.TELEGRAM_CHAT_ID || "";

    const newLead: LeadRecord = {
      id: `lead-${Date.now()}`,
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
      id?: string;
      status?: LeadStatus;
      action?: "retry_telegram";
    };

    if (!body.id) {
      return NextResponse.json({ error: "Не указан ID заявки" }, { status: 400 });
    }

    if (body.action === "retry_telegram") {
      const leads = await getLeads();
      const target = leads.find((l) => l.id === body.id);
      if (!target) {
        return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
      }

      const settings = await getSettings();
      const botToken = settings.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN || "";
      const chatId = settings.telegramChatId || process.env.TELEGRAM_CHAT_ID || "";
      const tgResult = await sendTelegramNotification(target, botToken, chatId);

      const updated = await mutateLeads((current) =>
        current.map((lead) =>
          lead.id === body.id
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

    if (!body.status) {
      return NextResponse.json({ error: "Некорректные параметры" }, { status: 400 });
    }

    const updated = await mutateLeads((current) =>
      current.map((lead) =>
        lead.id === body.id ? { ...lead, status: body.status! } : lead
      )
    );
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

    const updated = await mutateLeads((current) =>
      current.filter((lead) => lead.id !== id)
    );
    return NextResponse.json({ leads: updated });
  } catch {
    return NextResponse.json({ error: "Ошибка удаления заявки" }, { status: 500 });
  }
}
