import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { getServices, mutateServices, saveServices } from "@/lib/storage";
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
    const body = (await request.json()) as Partial<ServiceItem>;
    if (!body.name || !body.category) {
      return NextResponse.json(
        { error: "Укажите название и категорию услуги" },
        { status: 400 }
      );
    }

    const newItem: ServiceItem = {
      id: `srv-${Date.now()}`,
      category: body.category,
      name: body.name.trim(),
      priceFrom:
        body.priceFrom === null || body.priceFrom === undefined
          ? null
          : Number(body.priceFrom),
      priceLabel: body.priceLabel?.trim() || undefined,
      unit: body.unit?.trim() || undefined,
      description: body.description?.trim() || "",
      isPopular: Boolean(body.isPopular),
      isActive: body.isActive !== false,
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
    const body = (await request.json()) as { services?: ServiceItem[]; service?: ServiceItem };

    if (Array.isArray(body.services)) {
      await saveServices(body.services);
      return NextResponse.json({ services: body.services });
    }

    if (body.service && body.service.id) {
      let found = false;
      const updated = await mutateServices((current) =>
        current.map((s) => {
          if (s.id === body.service!.id) {
            found = true;
            return { ...s, ...body.service };
          }
          return s;
        })
      );
      if (!found) {
        return NextResponse.json({ error: "Услуга не найдена" }, { status: 404 });
      }
      return NextResponse.json({ service: body.service, services: updated });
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
