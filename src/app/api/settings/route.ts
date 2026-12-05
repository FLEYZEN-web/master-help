import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getSettings, saveSettings } from "@/lib/storage";
import type { SiteSettings } from "@/types";

export async function GET() {
  const settings = await getSettings();
  const isAdmin = await isAdminAuthenticated();

  if (!isAdmin) {
    return NextResponse.json({
      settings: {
        ...settings,
        telegramBotToken: "",
        telegramChatId: "",
      },
    });
  }

  return NextResponse.json({ settings });
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<SiteSettings>;
    const current = await getSettings();
    const merged: SiteSettings = {
      ...current,
      ...body,
      legalEntity: {
        ...current.legalEntity,
        ...(body.legalEntity || {}),
      },
    };
    await saveSettings(merged);
    return NextResponse.json({ settings: merged });
  } catch {
    return NextResponse.json({ error: "Ошибка сохранения настроек" }, { status: 500 });
  }
}
