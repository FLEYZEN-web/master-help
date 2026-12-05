import Link from "next/link";
import { Clock, Mail, MapPin, Phone, Wrench } from "lucide-react";
import type { SeoServicePage, SiteSettings } from "@/types";

interface FooterProps {
  settings: SiteSettings;
  servicePages: SeoServicePage[];
}

export function Footer({ settings, servicePages }: FooterProps) {
  return (
    <footer className="border-t border-[#E4E1D9] bg-[#171A1F] pb-[calc(5rem+env(safe-area-inset-bottom))] text-[#D1D5DB] md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link
              href="/"
              className="group inline-flex items-center gap-2.5 rounded-lg text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C24614] text-white">
                <Wrench
                  className="h-[18px] w-[18px] transition-transform duration-200 group-hover:-rotate-12"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </span>
              <div className="leading-tight">
                <span className="block font-display text-base font-semibold">
                  {settings.brandName}
                </span>
                <span className="block text-xs text-[#9CA3AF]">
                  {settings.tagline}
                </span>
              </div>
            </Link>

            <div className="space-y-2.5 pt-2 text-sm">
              <div className="flex flex-col items-start gap-1">
                <a
                  href={`tel:${settings.phonePrimaryRaw}`}
                  className="phone-link font-medium text-white hover:text-[#F38B5A] tabular-nums"
                >
                  <Phone className="phone-icon h-4 w-4 shrink-0 text-[#F38B5A]" strokeWidth={1.5} aria-hidden="true" />
                  <span>{settings.phonePrimary}</span>
                </a>
                <a
                  href={`tel:${settings.phoneSecondaryRaw}`}
                  className="phone-link pl-5 text-[#D1D5DB] hover:text-white tabular-nums"
                >
                  <span>{settings.phoneSecondary}</span>
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#9CA3AF]" strokeWidth={1.5} aria-hidden="true" />
                <a
                  href={`mailto:${settings.email}`}
                  className="link-underline transition-colors duration-150 hover:text-white"
                >
                  {settings.email}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#9CA3AF]" strokeWidth={1.5} aria-hidden="true" />
                <span>{settings.region}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#9CA3AF]" strokeWidth={1.5} aria-hidden="true" />
                <span>{settings.workHours}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">
              Популярные услуги
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {servicePages.slice(0, 5).map((page) => (
                <li key={page.slug}>
                  <Link
                    href={`/${page.slug}/`}
                    className="link-underline inline-block transition-colors duration-150 hover:text-white"
                  >
                    {page.navTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">
              Разделы
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {servicePages.slice(5).map((page) => (
                <li key={page.slug}>
                  <Link
                    href={`/${page.slug}/`}
                    className="link-underline inline-block transition-colors duration-150 hover:text-white"
                  >
                    {page.navTitle}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/#prices" className="link-underline inline-block transition-colors duration-150 hover:text-white">
                  Расценки и прайс-лист
                </Link>
              </li>
              <li>
                <Link href="/kontakty/" className="link-underline inline-block transition-colors duration-150 hover:text-white">
                  Контакты и реквизиты
                </Link>
              </li>
              <li>
                <Link href="/privacy/" className="link-underline inline-block transition-colors duration-150 hover:text-white">
                  Обработка персональных данных
                </Link>
              </li>
              <li>
                <Link href="/admin" className="text-[#9CA3AF] transition-colors duration-150 hover:text-white">
                  Панель управления
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-white">
              Реквизиты
            </h3>
            <div className="mt-4 space-y-1.5 text-xs leading-relaxed text-[#9CA3AF]">
              <p className="font-medium text-[#E5E7EB]">
                {settings.legalEntity.name}
              </p>
              <p translate="no">УНП {settings.legalEntity.unp}</p>
              <p>{settings.legalEntity.registration}</p>
              <p>Юр. адрес: {settings.legalEntity.address}</p>
              <p translate="no" className="tabular-nums">
                р/с: {settings.legalEntity.iban}
              </p>
              <p>
                Банк: {settings.legalEntity.bank}, БИК:{" "}
                <span translate="no">{settings.legalEntity.bic}</span>
              </p>
              <p className="pt-2 text-[#D1D5DB]">
                Трудоустройство:{" "}
                <a
                  href={`tel:${settings.phoneSecondaryRaw}`}
                  className="phone-link text-[#D1D5DB] hover:text-white tabular-nums"
                >
                  {settings.legalEntity.hiringPhone}
                </a>{" "}
                ({settings.legalEntity.hiringHours})
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 text-xs leading-relaxed text-[#9CA3AF]">
          <p>
            По вопросам защиты прав потребителей:{" "}
            <a
              href={`mailto:${settings.consumerEmail}`}
              className="text-[#D1D5DB] underline"
            >
              {settings.consumerEmail}
            </a>
            . Управление торговли и услуг Витебского городского исполнительного
            комитета: {settings.legalEntity.regulatorPhone}.
          </p>
          <p className="mt-2 flex flex-col justify-between gap-2 sm:flex-row">
            <span>
              © 2026 {settings.brandName} (<span translate="no">{settings.domain}</span>).
              Все права защищены.
            </span>
            <span>
              Информация на сайте не является публичной офертой и носит справочный
              характер.
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
}
