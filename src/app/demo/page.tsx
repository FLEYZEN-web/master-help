import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Info } from "lucide-react";

export const metadata: Metadata = {
  title: "Демо-заметка — Портфолио",
  robots: { index: false, follow: false },
};

export default function DemoNoticePage() {
  return (
    <section className="py-16 lg:py-24">
      <div className="mx-auto max-w-xl px-4 sm:px-6">
        <div className="rounded-2xl border border-[#E4E1D9] bg-white p-6 sm:p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FDF1EB] text-[#C24614]">
            <Info className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          </div>

          <h1 className="mt-5 font-display text-2xl font-semibold text-[#171A1F]">
            Демонстрационная версия для портфолио
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-[#525965]">
            В рабочей версии сайта эта кнопка открывает прямой чат с мастером в
            Telegram или Viber для быстрой оценки по фото поломки.
          </p>
          <p className="mt-2.5 text-sm leading-relaxed text-[#525965]">
            В портфолио-стенде реальные телефоны, мессенджеры, коды ЕРИП и юридические
            реквизиты заказчика заменены на демонстрационные данные. Все ссылки и
            контакты редактируются в один клик через встроенную админ-панель{" "}
            <code className="rounded bg-[#F1EFE9] px-1.5 py-0.5 font-mono text-xs text-[#171A1F]">
              /admin
            </code>
            .
          </p>

          <div className="mt-6">
            <Link
              href="/"
              className="btn-tactile inline-flex items-center gap-2 rounded-lg bg-[#171A1F] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#2A2E37]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              Вернуться на сайт
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
