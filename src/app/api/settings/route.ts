import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getSettings, saveSettings } from "@/lib/storage";
import { validateSettingsPatch } from "@/lib/validation";
import type { SiteSettings } from "@/types";

export async function GET() {
  try {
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
  } catch {
    return NextResponse.json({ error: "Ошибка чтения настроек" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  try {
    const raw = await request.json();
    const checked = validateSettingsPatch(raw);
    if (!checked.ok) {
      return NextResponse.json({ error: checked.error }, { status: 400 });
    }

    const body = checked.value;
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
