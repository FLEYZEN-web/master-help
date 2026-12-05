import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getSettings } from "@/lib/storage";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Политика обработки персональных данных",
  description:
    "Политика в отношении обработки персональных данных клиентов сервиса «Мастер Хелп» в соответствии с законодательством Республики Беларусь.",
  alternates: {
    canonical: "/privacy/",
  },
};

export default async function PrivacyPage() {
  const settings = await getSettings();

  return (
    <section className="py-12 lg:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#C24614] transition-colors hover:text-[#A63A0F]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          На главную
        </Link>

        <h1 className="mt-5 font-display text-3xl font-semibold text-[#171A1F] sm:text-4xl">
          Политика обработки персональных данных
        </h1>

        <div className="mt-8 space-y-6 rounded-2xl border border-[#E4E1D9] bg-white p-6 text-sm leading-relaxed text-[#525965] sm:p-8">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#171A1F]">
              1. Оператор персональных данных
            </h2>
            <p className="mt-2">
              Обработку персональных данных, поступающих через формы обратной связи на
              сайте <span translate="no">{settings.domain}</span>, осуществляет{" "}
              {settings.legalEntity.name} (УНП{" "}
              <span translate="no">{settings.legalEntity.unp}</span>, юридический адрес:{" "}
              {settings.legalEntity.address}) в соответствии с Законом Республики
              Беларусь от 07.05.2021 № 99-З «О защите персональных данных».
            </p>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-[#171A1F]">
              2. Какие данные мы собираем и зачем
            </h2>
            <p className="mt-2">
              При отправке заявки вы добровольно передаёте номер телефона, а также по
              желанию — имя, район Минска и описание бытовой задачи. Эти сведения
              используются исключительно для обратного звонка, расчёта стоимости работ и
              согласования выезда мастера.
            </p>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-[#171A1F]">
              3. Хранение и передача данных
            </h2>
            <p className="mt-2">
              Персональные данные не передаются третьим лицам в рекламных целях и
              хранятся только в течение срока, необходимого для обработки вашего
              обращения и выполнения гарантийных обязательств.
            </p>
          </div>

          <div>
            <h2 className="font-display text-lg font-semibold text-[#171A1F]">
              4. Ваши права и отзыв согласия
            </h2>
            <p className="mt-2">
              Вы вправе в любой момент запросить сведения об обработке ваших данных,
              уточнить их или отозвать согласие, направив обращение на электронную почту{" "}
              <a
                href={`mailto:${settings.email}`}
                className="font-medium text-[#171A1F] underline"
              >
                {settings.email}
              </a>{" "}
              или позвонив по номеру{" "}
              <a
                href={`tel:${settings.phonePrimaryRaw}`}
                className="font-medium text-[#171A1F] underline tabular-nums"
              >
                {settings.phonePrimary}
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
