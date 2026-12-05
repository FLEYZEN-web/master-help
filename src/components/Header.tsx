"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronDown, Menu, MessageCircle, Phone, Send, Wrench, X } from "lucide-react";
import type { SeoServicePage, SiteSettings } from "@/types";
import { OrderModal } from "@/components/OrderModal";

interface HeaderProps {
  settings: SiteSettings;
  servicePages: SeoServicePage[];
}

export function Header({ settings, servicePages }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setServicesOpen(false);
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#E4E1D9] bg-[#F8F7F4]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:h-16 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="group flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#171A1F] text-white transition-[background-color,transform] duration-200 group-hover:bg-[#C24614] sm:h-9 sm:w-9">
              <Wrench
                className="h-4 w-4 transition-transform duration-200 group-hover:-rotate-12 sm:h-[18px] sm:w-[18px]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </span>
            <div className="leading-tight">
              <span className="block font-display text-[15px] font-semibold tracking-tight text-[#171A1F] sm:text-base">
                {settings.brandName}
              </span>
              <span translate="no" className="block text-[11px] text-[#666D7A] sm:text-xs">
                {settings.domain}
              </span>
            </div>
          </Link>

          <nav aria-label="Основная навигация" className="hidden items-center gap-7 lg:flex">
            <div
              className="relative"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                type="button"
                aria-expanded={servicesOpen}
                aria-haspopup="true"
                onClick={() => setServicesOpen((v) => !v)}
                className="flex items-center gap-1 rounded-md py-2 text-sm font-medium text-[#171A1F] transition-colors duration-150 hover:text-[#C24614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-2"
              >
                Услуги
                <ChevronDown
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className={`h-4 w-4 text-[#666D7A] transition-transform duration-200 ${
                    servicesOpen ? "rotate-180 text-[#C24614]" : ""
                  }`}
                />
              </button>

              {servicesOpen && (
                <div className="animate-dropdown-enter absolute left-0 top-full w-72 pt-1.5">
                  <div className="rounded-xl border border-[#E4E1D9] bg-white p-2 shadow-lg shadow-black/6">
                    {servicePages.map((page) => (
                      <Link
                        key={page.slug}
                        href={`/${page.slug}/`}
                        onClick={() => setServicesOpen(false)}
                        className="group/item flex items-center justify-between rounded-lg px-3 py-2 text-sm text-[#171A1F] transition-[background-color,color,transform] duration-150 hover:translate-x-0.5 hover:bg-[#F8F7F4] hover:text-[#C24614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]"
                      >
                        <span>{page.navTitle}</span>
                        <span className="text-xs text-[#666D7A] tabular-nums transition-colors group-hover/item:text-[#C24614]">
                          от {page.priceFrom}&nbsp;р.
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/#prices"
              className="link-underline rounded-md py-1 text-sm font-medium text-[#171A1F] transition-colors duration-150 hover:text-[#C24614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-2"
            >
              Прайс-лист
            </Link>
            <Link
              href="/#payment"
              className="link-underline rounded-md py-1 text-sm font-medium text-[#171A1F] transition-colors duration-150 hover:text-[#C24614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-2"
            >
              Оплата и ЕРИП
            </Link>
            <Link
              href="/kontakty/"
              className="link-underline rounded-md py-1 text-sm font-medium text-[#171A1F] transition-colors duration-150 hover:text-[#C24614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-2"
            >
              Контакты
            </Link>
          </nav>

          <div className="hidden items-center gap-4 md:flex">
            <div className="text-right">
              <a
                href={`tel:${settings.phonePrimaryRaw}`}
                className="phone-link ml-auto rounded-sm font-display text-sm font-semibold text-[#171A1F] hover:text-[#C24614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] tabular-nums"
              >
                <Phone
                  className="phone-icon h-3.5 w-3.5 text-[#C24614]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{settings.phonePrimary}</span>
              </a>
              <span className="block max-w-[200px] truncate text-xs text-[#666D7A]">
                {settings.workHours}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="btn-tactile inline-flex items-center gap-2 rounded-lg bg-[#C24614] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#A63A0F] hover:shadow-sm hover:shadow-[#C24614]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-2"
            >
              Вызвать мастера
            </button>
          </div>

          <div className="flex items-center gap-2 md:hidden">
            <a
              href={`tel:${settings.phonePrimaryRaw}`}
              className="btn-tactile inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E1D9] bg-white text-[#171A1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]"
              aria-label="Позвонить мастеру"
            >
              <Phone className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </a>
            <button
              type="button"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
              className="btn-tactile inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E4E1D9] bg-white text-[#171A1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]"
              aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="animate-drawer-enter overscroll-contain max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-t border-[#E4E1D9] bg-white px-4 py-4 md:hidden">
            <div className="space-y-0.5">
              <p className="px-2 pb-1 text-xs font-medium text-[#666D7A]">
                Услуги в Минске
              </p>
              {servicePages.map((page) => (
                <Link
                  key={page.slug}
                  href={`/${page.slug}/`}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between rounded-lg px-2 py-2.5 text-sm font-medium text-[#171A1F] transition-colors hover:bg-[#F8F7F4] hover:text-[#C24614]"
                >
                  <span>{page.navTitle}</span>
                  <span className="text-xs text-[#666D7A] tabular-nums">
                    от {page.priceFrom}&nbsp;руб.
                  </span>
                </Link>
              ))}
            </div>

            <div className="mt-4 space-y-1 border-t border-[#E4E1D9] pt-4">
              <Link
                href="/#prices"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-2 py-2.5 text-sm font-medium text-[#171A1F]"
              >
                Полный прайс-лист
              </Link>
              <Link
                href="/#payment"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-2 py-2.5 text-sm font-medium text-[#171A1F]"
              >
                Оплата и ЕРИП
              </Link>
              <Link
                href="/kontakty/"
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-2 py-2.5 text-sm font-medium text-[#171A1F]"
              >
                Контакты и реквизиты
              </Link>

              <div className="mt-3 rounded-xl border border-[#E4E1D9] bg-[#FAF9F6] p-3.5">
                <a
                  href={`tel:${settings.phonePrimaryRaw}`}
                  className="phone-link font-display text-base font-semibold text-[#171A1F] hover:text-[#C24614] tabular-nums"
                >
                  <Phone className="phone-icon h-4 w-4 text-[#C24614]" strokeWidth={1.5} aria-hidden="true" />
                  <span>{settings.phonePrimary}</span>
                </a>
                <a
                  href={`tel:${settings.phoneSecondaryRaw}`}
                  className="mt-1 block font-display text-sm font-medium text-[#525965] tabular-nums"
                >
                  {settings.phoneSecondary}
                </a>
                <p className="mt-1 text-xs text-[#666D7A]">{settings.workHours}</p>

                {(settings.telegramContactUrl || settings.viberContactUrl) && (
                  <div className="mt-3 flex gap-2">
                    {settings.telegramContactUrl && (
                      <a
                        href={settings.telegramContactUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#E4E1D9] bg-white py-2 text-xs font-medium text-[#171A1F]"
                      >
                        <Send className="h-3.5 w-3.5 text-[#229ED9]" strokeWidth={1.5} aria-hidden="true" />
                        Telegram
                      </a>
                    )}
                    {settings.viberContactUrl && (
                      <a
                        href={settings.viberContactUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#E4E1D9] bg-white py-2 text-xs font-medium text-[#171A1F]"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
                        Viber
                      </a>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setModalOpen(true);
                }}
                className="btn-tactile mt-3 w-full rounded-xl bg-[#C24614] py-3 text-sm font-medium text-white hover:bg-[#A63A0F]"
              >
                Вызвать мастера
              </button>
            </div>
          </div>
        )}
      </header>

      <OrderModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        settings={settings}
      />
    </>
  );
}
