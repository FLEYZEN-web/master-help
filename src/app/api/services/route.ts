import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getServices, mutateServices, saveServices } from "@/lib/storage";
import { validateServiceItem } from "@/lib/validation";
import type { ServiceItem } from "@/types";

export async function GET() {
  try {
    const services = await getServices();
    return NextResponse.json({ services });
  } catch {
    return NextResponse.json({ error: "Ошибка чтения прайс-листа" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const checked = validateServiceItem(body, false);
    if (!checked.ok) {
      return NextResponse.json({ error: checked.error }, { status: 400 });
    }

    const newItem: ServiceItem = {
      id: `srv-${crypto.randomUUID()}`,
      category: checked.value.category!,
      name: checked.value.name!,
      priceFrom: checked.value.priceFrom ?? null,
      priceLabel: checked.value.priceLabel,
      unit: checked.value.unit,
      description: checked.value.description || "",
      isPopular: Boolean(checked.value.isPopular),
      isActive: checked.value.isActive !== false,
    };

    const updated = await mutateServices((current) => [newItem, ...current]);
    return NextResponse.json({ service: newItem, services: updated }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Ошибка сохранения услуги" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Необходима авторизация" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as { services?: unknown; service?: unknown };

    if (Array.isArray(body.services)) {
      const validated: ServiceItem[] = [];
      for (const raw of body.services) {
        const checked = validateServiceItem(raw, true);
        if (!checked.ok) {
          return NextResponse.json({ error: checked.error }, { status: 400 });
        }
        validated.push({
          id: checked.value.id!,
          category: checked.value.category!,
          name: checked.value.name!,
          priceFrom: checked.value.priceFrom ?? null,
          priceLabel: checked.value.priceLabel,
          unit: checked.value.unit,
          description: checked.value.description || "",
          isPopular: Boolean(checked.value.isPopular),
          isActive: checked.value.isActive !== false,
        });
      }
      await saveServices(validated);
      return NextResponse.json({ services: validated });
    }

    if (body.service) {
      const checked = validateServiceItem(body.service, true);
      if (!checked.ok) {
        return NextResponse.json({ error: checked.error }, { status: 400 });
      }
      let found = false;
      const updated = await mutateServices((current) =>
        current.map((s) => {
          if (s.id === checked.value.id) {
            found = true;
            return { ...s, ...checked.value };
          }
          return s;
        })
      );
      if (!found) {
        return NextResponse.json({ error: "Услуга не найдена" }, { status: 404 });
      }
      return NextResponse.json({ service: checked.value, services: updated });
    }

    return NextResponse.json({ error: "Некорректный формат данных" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Ошибка обновления прайса" }, { status: 500 });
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
      return NextResponse.json({ error: "Не указан ID услуги" }, { status: 400 });
    }

    const updated = await mutateServices((current) =>
      current.filter((s) => s.id !== id)
    );
    return NextResponse.json({ services: updated });
  } catch {
    return NextResponse.json({ error: "Ошибка удаления услуги" }, { status: 500 });
  }
}
