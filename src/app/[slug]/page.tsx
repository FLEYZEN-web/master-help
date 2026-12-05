import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, ChevronRight, Phone } from "lucide-react";
import { getServices, getSettings } from "@/lib/storage";
import {
  getDynamicServicePageBySlug,
  getDynamicServicePages,
} from "@/lib/catalog-helpers";
import { QuickOrderForm } from "@/components/QuickOrderForm";
import { PriceCatalog } from "@/components/PriceCatalog";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const services = await getServices();
  const page = getDynamicServicePageBySlug(slug, services);
  if (!page) return {};

  return {
    title: `${page.navTitle} в Минске — от ${page.priceFrom} руб.`,
    description: page.metaDescription,
    alternates: {
      canonical: `/${page.slug}/`,
    },
  };
}

export default async function ServiceDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [services, settings] = await Promise.all([getServices(), getSettings()]);
  const allPages = getDynamicServicePages(services);
  const page = allPages.find((p) => p.slug === slug);
  if (!page) {
    notFound();
  }

  const otherPages = allPages.filter((p) => p.slug !== page.slug);

  return (
    <>
      <section className="border-b border-[#E4E1D9] bg-[#F8F7F4]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <nav
            aria-label="Хлебные крошки"
            className="flex items-center gap-1.5 text-xs text-[#666D7A]"
          >
            <Link href="/" className="transition-colors hover:text-[#171A1F]">
              Главная
            </Link>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span className="font-medium text-[#171A1F]">{page.navTitle}</span>
          </nav>

          <div className="mt-6 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-block rounded-full border border-[#E4E1D9] bg-white px-3 py-1 text-xs font-medium text-[#C24614] tabular-nums">
                от {page.priceFrom}&nbsp;руб. · Бесплатный выезд по Минску
              </span>
              <h1 className="mt-4 font-display text-3xl font-semibold leading-tight text-[#171A1F] sm:text-5xl">
                {page.h1}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#525965]">
                {page.introText}
              </p>

              <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {page.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-sm text-[#171A1F]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#525965]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 max-w-xl">
                <QuickOrderForm
                  sourcePage={`/${page.slug}/`}
                  defaultService={page.navTitle}
                  buttonText="Заказать выезд"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#E4E1D9] bg-[#ECEAE4] aspect-[4/3]">
                <img
                  src={page.image}
                  alt={page.h1}
                  width={1200}
                  height={896}
                  fetchPriority="high"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#E4E1D9] bg-white py-14 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-semibold text-[#171A1F] sm:text-3xl">
            Цены на работы: {page.navTitle}
          </h2>
          <p className="mt-2 text-sm text-[#525965]">
            Нажмите «Заказать» напротив нужной позиции или позвоните{" "}
            <a
              href={`tel:${settings.phonePrimaryRaw}`}
              className="font-medium text-[#171A1F] underline tabular-nums"
            >
              {settings.phonePrimary}
            </a>{" "}
            для точной оценки.
          </p>

          <div className="mt-6">
            <PriceCatalog
              services={services}
              settings={settings}
              initialCategory={page.categoryFilter}
              sourcePage={`/${page.slug}/`}
            />
          </div>
        </div>
      </section>

      {page.faq.length > 0 && (
        <section className="border-b border-[#E4E1D9] bg-[#F8F7F4] py-14">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-semibold text-[#171A1F]">
              Частые вопросы
            </h2>
            <div className="mt-6 space-y-4">
              {page.faq.map((item) => (
                <div
                  key={item.question}
                  className="rounded-xl border border-[#E4E1D9] bg-white p-5"
                >
                  <h3 className="font-display text-base font-semibold text-[#171A1F]">
                    {item.question}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525965]">
                    {item.answer}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#171A1F]">
              Другие услуги в Минске
            </h2>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C24614] transition-colors hover:text-[#A63A0F]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              На главную
            </Link>
          </div>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {otherPages.map((other) => (
              <Link
                key={other.slug}
                href={`/${other.slug}/`}
                className="rounded-lg border border-[#E4E1D9] bg-[#FAF9F6] px-4 py-2.5 text-sm font-medium text-[#171A1F] transition-colors duration-150 hover:border-[#C24614] hover:text-[#C24614] tabular-nums"
              >
                {other.navTitle} · от {other.priceFrom}&nbsp;руб.
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#171A1F] p-6 text-white">
            <div>
              <p className="font-display text-lg font-semibold">
                Нужна срочная консультация мастера?
              </p>
              <p className="text-sm text-[#9CA3AF]">
                {settings.workHours} · {settings.region}
              </p>
            </div>
            <a
              href={`tel:${settings.phonePrimaryRaw}`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#C24614] px-5 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#A63A0F] tabular-nums"
            >
              <Phone className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              {settings.phonePrimary}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
