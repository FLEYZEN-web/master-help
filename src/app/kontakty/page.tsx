import type { Metadata } from "next";
import {
  Building2,
  Clock,
  CreditCard,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { getSettings } from "@/lib/storage";
import { MINSK_DISTRICTS } from "@/lib/seo-pages";
import { QuickOrderForm } from "@/components/QuickOrderForm";
import { CopyButton } from "@/components/CopyButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Контакты — Муж на час в Минске | Вызов мастера на дом",
  description:
    "Контактные телефоны, режим работы, реквизиты ООО «Услуга Плюс» и форма вызова мастера на дом в Минске и Минском районе.",
  alternates: {
    canonical: "/kontakty/",
  },
};

export default async function ContactsPage() {
  const settings = await getSettings();

  return (
    <section className="py-12 lg:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-semibold text-[#171A1F] sm:text-5xl">
            Контакты и реквизиты
          </h1>
          <p className="mt-3 text-base text-[#525965]">
            Принимаем заявки онлайн круглосуточно, выезжаем на заказы ежедневно с 09:00
            до 21:00 без выходных.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#E4E1D9] bg-white p-6">
              <Phone className="h-[18px] w-[18px] text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
              <h2 className="mt-3 font-display text-sm font-medium text-[#666D7A]">
                Телефоны и мессенджеры
              </h2>
              <div className="mt-2 flex flex-col items-start gap-1.5">
                <a
                  href={`tel:${settings.phonePrimaryRaw}`}
                  className="phone-link font-display text-lg font-semibold text-[#171A1F] hover:text-[#C24614] tabular-nums"
                >
                  <Phone className="phone-icon h-4 w-4 text-[#C24614]" strokeWidth={1.5} aria-hidden="true" />
                  <span>{settings.phonePrimary}</span>
                </a>
                <a
                  href={`tel:${settings.phoneSecondaryRaw}`}
                  className="phone-link font-display text-lg font-semibold text-[#171A1F] hover:text-[#C24614] tabular-nums"
                >
                  <Phone className="phone-icon h-4 w-4 text-[#666D7A]" strokeWidth={1.5} aria-hidden="true" />
                  <span>{settings.phoneSecondary}</span>
                </a>
              </div>
              {(settings.telegramContactUrl || settings.viberContactUrl) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {settings.telegramContactUrl && (
                    <a
                      href={settings.telegramContactUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-tactile inline-flex items-center gap-1.5 rounded-lg border border-[#E4E1D9] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#171A1F] hover:border-[#229ED9]/40 hover:bg-white hover:text-[#229ED9]"
                    >
                      <Send className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                      Telegram
                    </a>
                  )}
                  {settings.viberContactUrl && (
                    <a
                      href={settings.viberContactUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-tactile inline-flex items-center gap-1.5 rounded-lg border border-[#E4E1D9] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#171A1F] hover:border-[#171A1F]/30 hover:bg-white"
                    >
                      <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                      Viber
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-[#E4E1D9] bg-white p-6">
              <Clock className="h-[18px] w-[18px] text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
              <h2 className="mt-3 font-display text-sm font-medium text-[#666D7A]">
                Режим работы
              </h2>
              <p className="mt-2 font-display text-base font-semibold text-[#171A1F]">
                {settings.workHours}
              </p>
              <p className="mt-1 text-xs text-[#666D7A]">
                Онлайн-заявки на сайте принимаются 24/7
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4E1D9] bg-white p-6">
              <Mail className="h-[18px] w-[18px] text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
              <h2 className="mt-3 font-display text-sm font-medium text-[#666D7A]">
                Электронная почта
              </h2>
              <a
                href={`mailto:${settings.email}`}
                className="link-underline mt-2 inline-block text-base font-medium text-[#171A1F] transition-colors hover:text-[#C24614]"
              >
                {settings.email}
              </a>
              <p className="mt-1 text-xs text-[#666D7A]">
                Для справок и заявок от юрлиц
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4E1D9] bg-white p-6">
              <MapPin className="h-[18px] w-[18px] text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
              <h2 className="mt-3 font-display text-sm font-medium text-[#666D7A]">
                Регион обслуживания
              </h2>
              <p className="mt-2 font-display text-base font-semibold text-[#171A1F]">
                {settings.region}
              </p>
              <p className="mt-1 text-xs text-[#666D7A]">
                {MINSK_DISTRICTS.join(", ")}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4E1D9] bg-white p-6 sm:col-span-2">
              <div className="flex items-center gap-2">
                <Building2 className="h-[18px] w-[18px] text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
                <h2 className="font-display text-lg font-semibold text-[#171A1F]">
                  Юридические реквизиты
                </h2>
              </div>
              <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-[#666D7A]">Организация</dt>
                  <dd className="font-medium text-[#171A1F]">
                    {settings.legalEntity.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#666D7A]">УНП</dt>
                  <dd className="mt-0.5 flex flex-wrap items-center gap-2">
                    <span translate="no" className="font-medium text-[#171A1F] tabular-nums">
                      {settings.legalEntity.unp}
                    </span>
                    <CopyButton value={settings.legalEntity.unp} />
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#666D7A]">Регистрация</dt>
                  <dd className="text-[#171A1F]">
                    {settings.legalEntity.registration}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#666D7A]">Юридический адрес</dt>
                  <dd className="text-[#171A1F]">{settings.legalEntity.address}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#666D7A]">Расчётный счёт (IBAN)</dt>
                  <dd className="mt-0.5 flex flex-wrap items-center gap-2">
                    <span translate="no" className="font-mono text-xs font-medium text-[#171A1F]">
                      {settings.legalEntity.iban}
                    </span>
                    <CopyButton value={settings.legalEntity.iban} />
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[#666D7A]">Банк</dt>
                  <dd className="text-[#171A1F]">
                    {settings.legalEntity.bank}, БИК:{" "}
                    <span translate="no">{settings.legalEntity.bic}</span>
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-[#E4E1D9] bg-[#171A1F] p-6 text-white sm:p-7">
              <h2 className="font-display text-xl font-semibold">
                Заказать обратный звонок
              </h2>
              <p className="mt-1.5 text-sm text-[#9CA3AF]">
                Оставьте номер — мастер перезвонит в течение 15 минут.
              </p>
              <div className="mt-5">
                <QuickOrderForm
                  sourcePage="/kontakty/"
                  defaultService="Обращение со страницы контактов"
                  dark
                  buttonText="Отправить"
                />
              </div>
            </div>

            <div className="rounded-2xl border border-[#E4E1D9] bg-white p-6">
              <div className="flex items-center gap-2">
                <CreditCard className="h-[18px] w-[18px] text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
                <h2 className="font-display text-base font-semibold text-[#171A1F]">
                  Оплата по ЕРИП (E-POS)
                </h2>
              </div>
              <div className="mt-3 space-y-2 text-sm text-[#525965]">
                <div className="flex flex-wrap items-center gap-2">
                  <span>Код услуги:</span>
                  <strong translate="no" className="font-mono font-semibold text-[#171A1F]">
                    {settings.eripServiceCode}
                  </strong>
                  <CopyButton value={settings.eripServiceCode} />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span>Лицевой счёт:</span>
                  <strong translate="no" className="font-mono font-semibold text-[#171A1F]">
                    {settings.eripAccountNumber}
                  </strong>
                  <CopyButton value={settings.eripAccountNumber} />
                </div>
              </div>
              <p className="mt-4 border-t border-[#E4E1D9] pt-4 text-xs text-[#666D7A]">
                По вопросам трудоустройства звоните:{" "}
                <a
                  href={`tel:${settings.phoneSecondaryRaw}`}
                  className="font-medium text-[#171A1F] tabular-nums"
                >
                  {settings.legalEntity.hiringPhone}
                </a>{" "}
                ({settings.legalEntity.hiringHours}).
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
