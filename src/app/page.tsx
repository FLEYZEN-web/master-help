import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
  Clock,
  CreditCard,
  FileCheck2,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { getServices, getSettings } from "@/lib/storage";
import { MINSK_DISTRICTS } from "@/lib/seo-pages";
import { getDynamicServicePages } from "@/lib/catalog-helpers";
import { QuickOrderForm } from "@/components/QuickOrderForm";
import { PriceCatalog } from "@/components/PriceCatalog";
import { CopyButton } from "@/components/CopyButton";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [services, settings] = await Promise.all([getServices(), getSettings()]);
  const activeCount = services.filter((s) => s.isActive !== false).length;
  const servicePages = getDynamicServicePages(services);

  return (
    <>
      {/* 1. HERO SECTION */}
      <section className="border-b border-[#E4E1D9] bg-[#F8F7F4]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-12 lg:px-8 lg:py-16">
          <div className="grid items-center gap-7 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <div className="animate-hero-stagger-1 inline-flex items-center gap-2 rounded-full border border-[#E4E1D9] bg-white px-3 py-1 text-[11px] font-medium text-[#171A1F] sm:px-3.5 sm:py-1.5 sm:text-xs">
                <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" aria-hidden="true" />
                <span>Минск · Выезд за {settings.urgentArrivalMinutes}</span>
              </div>

              <h1 className="animate-hero-stagger-2 mt-4 font-display text-[28px] font-semibold leading-[1.12] text-[#171A1F] sm:mt-5 sm:text-5xl lg:text-[52px]">
                Муж на час в Минске — от {settings.minPriceByn}&nbsp;руб. с гарантией
              </h1>

              <p className="animate-hero-stagger-3 mt-3 max-w-xl text-sm leading-relaxed text-[#525965] sm:mt-5 sm:text-lg">
                Сантехник, электрик, сборка мебели, подключение техники и мелкий
                бытовой ремонт. Приезжаем со своим инструментом и называем точную цену
                до начала работ.
              </p>

              <div className="animate-hero-stagger-4 mt-5 max-w-xl sm:mt-7">
                <QuickOrderForm
                  sourcePage="/"
                  defaultService="Муж на час (главная)"
                  buttonText="Вызвать мастера"
                />

                {(settings.telegramContactUrl || settings.viberContactUrl) && (
                  <div className="mt-3.5 flex flex-wrap items-center gap-2 text-xs text-[#666D7A] sm:mt-4 sm:gap-2.5">
                    <span className="w-full sm:w-auto">Или напишите с фото поломки:</span>
                    {settings.telegramContactUrl && (
                      <a
                        href={settings.telegramContactUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-tactile inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E4E1D9] bg-white px-3 py-2 text-xs font-medium text-[#171A1F] hover:border-[#229ED9]/50 hover:text-[#229ED9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] sm:flex-none sm:rounded-lg sm:py-1.5"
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
                        className="btn-tactile inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#E4E1D9] bg-white px-3 py-2 text-xs font-medium text-[#171A1F] hover:border-[#171A1F]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] sm:flex-none sm:rounded-lg sm:py-1.5"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
                        Viber
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="animate-hero-stagger-4 mt-6 grid grid-cols-2 gap-2.5 sm:mt-8 sm:grid-cols-4 sm:gap-4 sm:border-t sm:border-[#E4E1D9] sm:pt-6">
                <div className="rounded-xl border border-[#E4E1D9] bg-white p-3 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
                  <p className="font-display text-lg font-semibold text-[#171A1F] tabular-nums sm:text-xl">
                    0&nbsp;руб.
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#666D7A] sm:text-xs">Выезд мастера</p>
                </div>
                <div className="rounded-xl border border-[#E4E1D9] bg-white p-3 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
                  <p className="font-display text-lg font-semibold text-[#171A1F] tabular-nums sm:text-xl">
                    30–40&nbsp;мин
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#666D7A] sm:text-xs">Срочный приезд</p>
                </div>
                <div className="rounded-xl border border-[#E4E1D9] bg-white p-3 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
                  <p className="font-display text-lg font-semibold text-[#171A1F] sm:text-xl">
                    Пн–Вс
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#666D7A] sm:text-xs">09:00–21:00 без вых.</p>
                </div>
                <div className="rounded-xl border border-[#E4E1D9] bg-white p-3 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0">
                  <p className="font-display text-lg font-semibold text-[#171A1F] sm:text-xl">
                    Акт и чек
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#666D7A] sm:text-xs">Официальная гарантия</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 animate-hero-enter-delay">
              <div className="overflow-hidden rounded-2xl border border-[#E4E1D9] bg-[#ECEAE4] aspect-[16/10] sm:aspect-[4/3] lg:aspect-[4/4.3]">
                <img
                  src="/images/hero-handyman.jpg"
                  alt="Мастер-сантехник за установкой кухонного смесителя в квартире"
                  width={1200}
                  height={896}
                  fetchPriority="high"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR SERVICES (SEO HUB — swipeable cards on mobile, 4-col grid on desktop) */}
      <section className="border-b border-[#E4E1D9] bg-white py-10 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end sm:gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#171A1F] sm:text-4xl">
                Популярные направления
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm text-[#525965] sm:mt-2 sm:text-base">
                Выберите категорию, чтобы посмотреть состав работ и расценки.
              </p>
            </div>
            <Link
              href="/#prices-all"
              className="inline-flex items-center gap-1.5 self-start rounded-md text-sm font-medium text-[#C24614] transition-colors duration-150 hover:text-[#A63A0F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] sm:self-auto"
            >
              Все {activeCount}&nbsp;услуг
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>

          <div className="no-scrollbar -mx-4 mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-10 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
            {servicePages.map((page) => (
              <Link
                key={page.slug}
                href={`/${page.slug}/`}
                className="group flex w-[76vw] max-w-[280px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-[#E4E1D9] bg-[#FAF9F6] p-4 transition-[transform,border-color,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-[#171A1F]/25 hover:bg-white hover:shadow-md hover:shadow-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] sm:w-auto sm:max-w-none sm:p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs font-semibold text-[#C24614] tabular-nums">
                      от {page.priceFrom}&nbsp;руб.
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-[#666D7A] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#171A1F]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-2.5 font-display text-base font-semibold text-[#171A1F] sm:mt-3 sm:text-lg">
                    {page.navTitle}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#525965] sm:mt-2 sm:text-sm">
                    {page.shortDescription}
                  </p>
                </div>
                <span className="link-underline mt-4 inline-block self-start text-xs font-medium text-[#171A1F] group-hover:text-[#C24614] sm:mt-5">
                  Подробнее об услуге
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 2.5. HOW WE WORK (4 STEPS) */}
      <section className="border-b border-[#E4E1D9] bg-[#FAF9F6] py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold text-[#171A1F] sm:text-3xl">
              Как мы работаем
            </h2>
            <p className="mt-1.5 text-sm text-[#525965] sm:text-base">
              Четыре понятных шага от обращения до готового результата.
            </p>
          </div>

          <ol className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 lg:grid-cols-4">
            <li className="rounded-2xl border border-[#E4E1D9] bg-white p-4 transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-[#171A1F]/20 sm:p-5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#FDF1EB] font-display text-xs font-semibold text-[#C24614] tabular-nums">
                01
              </span>
              <h3 className="mt-3 font-display text-sm font-semibold text-[#171A1F] sm:text-base">
                Заявка или фото
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#525965]">
                Оставьте номер на сайте или скиньте фото поломки в Telegram / Viber.
              </p>
            </li>

            <li className="rounded-2xl border border-[#E4E1D9] bg-white p-4 transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-[#171A1F]/20 sm:p-5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#FDF1EB] font-display text-xs font-semibold text-[#C24614] tabular-nums">
                02
              </span>
              <h3 className="mt-3 font-display text-sm font-semibold text-[#171A1F] sm:text-base">
                Точная цена по телефону
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#525965]">
                Уточняем детали, называем смету до выезда и согласуем удобное время.
              </p>
            </li>

            <li className="rounded-2xl border border-[#E4E1D9] bg-white p-4 transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-[#171A1F]/20 sm:p-5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#FDF1EB] font-display text-xs font-semibold text-[#C24614] tabular-nums">
                03
              </span>
              <h3 className="mt-3 font-display text-sm font-semibold text-[#171A1F] sm:text-base">
                Выезд за 30–40&nbsp;мин
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#525965]">
                Мастер приезжает со своим инструментом и ходовыми комплектующими.
              </p>
            </li>

            <li className="rounded-2xl border border-[#E4E1D9] bg-white p-4 transition-[border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-[#171A1F]/20 sm:p-5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#FDF1EB] font-display text-xs font-semibold text-[#C24614] tabular-nums">
                04
              </span>
              <h3 className="mt-3 font-display text-sm font-semibold text-[#171A1F] sm:text-base">
                Проверка, акт и оплата
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#525965]">
                Принимаете работу, получаете акт с гарантией и оплачиваете по факту.
              </p>
            </li>
          </ol>
        </div>
      </section>

      {/* 3. INTERACTIVE FULL PRICE CATALOG */}
      <section id="prices" className="border-b border-[#E4E1D9] bg-[#F8F7F4] py-10 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl font-semibold text-[#171A1F] sm:text-4xl">
              Расценки на услуги «Муж на час»
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#525965] sm:mt-3 sm:text-base">
              Итоговая стоимость согласовывается до начала работ. При объединении
              нескольких задач в один визит действуют скидки.
            </p>
          </div>

          <div className="mt-6 sm:mt-8">
            <PriceCatalog services={services} settings={settings} sourcePage="/" />
          </div>
        </div>
      </section>

      {/* 4. WHY US + PHOTOGRAPHY + MINSK DISTRICTS */}
      <section className="border-b border-[#E4E1D9] bg-white py-10 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              <h2 className="font-display text-2xl font-semibold text-[#171A1F] sm:text-4xl">
                Почему нас вызывают повторно по всему Минску
              </h2>
              <p className="text-sm leading-relaxed text-[#525965] sm:text-base">
                Мы не навязываем лишних работ и не меняем смету после завершения.
                Мастер приезжает с полным комплектом инструмента и оставляет после себя
                порядок.
              </p>

              <div className="grid grid-cols-2 gap-2.5 pt-1 sm:gap-4 sm:pt-2">
                <div className="rounded-xl border border-[#E4E1D9] bg-[#FAF9F6] p-3.5 sm:p-5">
                  <Clock className="h-[18px] w-[18px] text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="mt-2.5 font-display text-sm font-semibold text-[#171A1F] sm:mt-3 sm:text-base">
                    Приезд за 1&nbsp;час
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#525965] sm:text-xs">
                    Срочный выезд по Минску — 30–40 минут.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E4E1D9] bg-[#FAF9F6] p-3.5 sm:p-5">
                  <Wrench className="h-[18px] w-[18px] text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="mt-2.5 font-display text-sm font-semibold text-[#171A1F] sm:mt-3 sm:text-base">
                    Всё с собой
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#525965] sm:text-xs">
                    Инструмент, крепёж и ходовые запчасти в машине.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E4E1D9] bg-[#FAF9F6] p-3.5 sm:p-5">
                  <ShieldCheck className="h-[18px] w-[18px] text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="mt-2.5 font-display text-sm font-semibold text-[#171A1F] sm:mt-3 sm:text-base">
                    Честная смета
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#525965] sm:text-xs">
                    Фиксируем цену до старта. Оплата по факту.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E4E1D9] bg-[#FAF9F6] p-3.5 sm:p-5">
                  <FileCheck2 className="h-[18px] w-[18px] text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
                  <h3 className="mt-2.5 font-display text-sm font-semibold text-[#171A1F] sm:mt-3 sm:text-base">
                    Акт и гарантия
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#525965] sm:text-xs">
                    Официально от {settings.legalEntity.name}.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <div className="overflow-hidden rounded-2xl border border-[#E4E1D9] aspect-[16/10]">
                <img
                  src="https://images.pexels.com/photos/5691590/pexels-photo-5691590.jpeg?auto=compress&cs=tinysrgb&w=1400"
                  alt="Электромонтажные работы — установка розетки в квартире"
                  width={1376}
                  height={768}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                />
              </div>

              <div className="rounded-2xl border border-[#E4E1D9] bg-[#FAF9F6] p-6">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#171A1F]">
                  <MapPin className="h-[18px] w-[18px] text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
                  <span>Выезжаем во все 9 районов Минска и Минский район</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {MINSK_DISTRICTS.map((district) => (
                    <span
                      key={district}
                      className="rounded-lg border border-[#E4E1D9] bg-white px-3 py-1.5 text-xs font-medium text-[#171A1F] transition-[transform,border-color,color] duration-150 hover:-translate-y-0.5 hover:border-[#C24614]/40 hover:text-[#C24614]"
                    >
                      {district}
                    </span>
                  ))}
                  <span className="rounded-lg border border-[#C24614]/30 bg-[#FDF1EB] px-3 py-1.5 text-xs font-medium text-[#A63A0F] transition-transform duration-150 hover:-translate-y-0.5">
                    Минский район
                  </span>
                </div>
                <div className="mt-4 flex items-start gap-2.5 border-t border-[#E4E1D9] pt-4 text-xs text-[#525965]">
                  <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
                  <p>
                    <strong className="font-medium text-[#171A1F]">Для организаций:</strong> берём
                    на разовое и регулярное обслуживание офисы, кафе и коммерческие
                    объекты по сантехнике, электрике и прочистке канализации (безналичный
                    расчёт).
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PAYMENT & ERIP SECTION */}
      <section id="payment" className="border-b border-[#E4E1D9] bg-[#F8F7F4] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#C24614]">
                <CreditCard className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                Оплата по факту работ
              </div>
              <h2 className="mt-2 font-display text-3xl font-semibold text-[#171A1F]">
                Удобные способы оплаты, включая ЕРИП
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525965]">
                Принимаем наличный расчёт, безналичную оплату для юридических лиц и
                моментальную оплату через систему ЕРИП (E-POS). Вы оплачиваете работу
                только после проверки результата.
              </p>

              <div className="mt-6 overflow-hidden rounded-2xl border border-[#E4E1D9] aspect-[16/10]">
                <img
                  src="https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=1400&q=80"
                  alt="Подключение стиральной и посудомоечной машины на кухне"
                  width={1376}
                  height={768}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div className="rounded-2xl border border-[#E4E1D9] bg-white p-6 sm:p-8">
                <h3 className="font-display text-xl font-semibold text-[#171A1F]">
                  Инструкция экспресс-оплаты через ЕРИП (E-POS)
                </h3>
                <ol className="mt-5 space-y-4">
                  <li className="flex gap-4">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#171A1F] font-display text-xs font-semibold text-white">
                      1
                    </span>
                    <div className="text-sm text-[#525965]">
                      В дереве услуг ЕРИП выберите:{" "}
                      <strong className="font-medium text-[#171A1F]">
                        Сервис E-POS → E-POS — оплата товаров и услуг
                      </strong>
                      , либо найдите по коду услуги{" "}
                      <span className="inline-flex items-center gap-1.5 align-middle">
                        <span
                          translate="no"
                          className="rounded bg-[#F1EFE9] px-2 py-0.5 font-mono text-xs font-semibold text-[#171A1F]"
                        >
                          {settings.eripServiceCode}
                        </span>
                        <CopyButton value={settings.eripServiceCode} />
                      </span>
                      .
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#171A1F] font-display text-xs font-semibold text-white">
                      2
                    </span>
                    <div className="text-sm text-[#525965]">
                      В поле «Номер лицевого счёта» введите{" "}
                      <span className="inline-flex items-center gap-1.5 align-middle">
                        <span
                          translate="no"
                          className="rounded bg-[#F1EFE9] px-2 py-0.5 font-mono text-xs font-semibold text-[#171A1F]"
                        >
                          {settings.eripAccountNumber}
                        </span>
                        <CopyButton value={settings.eripAccountNumber} />
                      </span>{" "}
                      и нажмите «Продолжить».
                    </div>
                  </li>
                  <li className="flex gap-4">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#171A1F] font-display text-xs font-semibold text-white">
                      3
                    </span>
                    <div className="text-sm text-[#525965]">
                      Укажите согласованную сумму к оплате в BYN и подтвердите платёж.
                    </div>
                  </li>
                </ol>
              </div>

              <div className="rounded-2xl border border-[#E4E1D9] bg-white p-6">
                <h3 className="font-display text-base font-semibold text-[#171A1F]">
                  Как сэкономить на вызове мастера
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-[#525965]">
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
                    <span>
                      Объединяйте несколько мелких задач в один визит — комплексная цена
                      всегда ниже.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
                    <span>
                      Опишите поломку подробно по телефону — мастер сразу возьмёт нужную
                      деталь и назовёт точную сумму.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#525965]" strokeWidth={1.5} aria-hidden="true" />
                    <span>
                      Если материалы (смеситель, люстра, карниз) уже куплены заранее,
                      вы не платите за время поездки в магазин.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. BOTTOM CONSULTATION CTA */}
      <section className="bg-[#171A1F] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <h2 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">
                8 из 10 клиентов решают свою бытовую задачу уже в день обращения
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#9CA3AF] sm:text-base">
                Позвоните нам или оставьте номер — подскажем точную стоимость и
                согласуем удобное время приезда мастера.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-6">
                <a
                  href={`tel:${settings.phonePrimaryRaw}`}
                  className="phone-link font-display text-xl font-semibold text-white hover:text-[#F38B5A] tabular-nums"
                >
                  <Phone className="phone-icon h-5 w-5 text-[#F38B5A]" strokeWidth={1.5} aria-hidden="true" />
                  <span>{settings.phonePrimary}</span>
                </a>
                <a
                  href={`tel:${settings.phoneSecondaryRaw}`}
                  className="phone-link font-display text-lg font-medium text-[#D1D5DB] hover:text-white tabular-nums"
                >
                  <span>{settings.phoneSecondary}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <QuickOrderForm
                sourcePage="/#cta"
                defaultService="Бесплатная консультация"
                dark
                buttonText="Перезвоните мне"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
