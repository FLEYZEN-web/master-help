import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getSettings } from "@/lib/storage";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      telegramBotToken?: string;
      telegramChatId?: string;
    };

    const settings = await getSettings();
    const botToken = (
      body.telegramBotToken ??
      settings.telegramBotToken ??
      process.env.TELEGRAM_BOT_TOKEN ??
      ""
    ).trim();
    const chatId = (
      body.telegramChatId ??
      settings.telegramChatId ??
      process.env.TELEGRAM_CHAT_ID ??
      ""
    ).trim();

    if (!botToken || !chatId) {
      return NextResponse.json(
        { error: "Сначала укажите Telegram Bot Token и Chat ID" },
        { status: 400 }
      );
    }

    const res = await fetch(
      `https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text:
            "<b>Тестовое уведомление — Мастер Хелп (Минск)</b>\n\nБот успешно подключён и готов принимать заявки с сайта.",
          parse_mode: "HTML",
        }),
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!res.ok) {
      const errData = (await res.json().catch(() => null)) as {
        description?: string;
      } | null;
      return NextResponse.json(
        {
          error:
            errData?.description ||
            `Ошибка Telegram API (HTTP ${res.status}). Проверьте токен и Chat ID.`,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Ошибка соединения с Telegram: ${err.message}`
            : "Не удалось связаться с Telegram API",
      },
      { status: 500 }
    );
  }
}
