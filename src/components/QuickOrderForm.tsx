"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2 } from "lucide-react";
import { formatBelarusPhone } from "@/lib/phone-mask";

interface QuickOrderFormProps {
  sourcePage?: string;
  defaultService?: string;
  dark?: boolean;
  buttonText?: string;
}

export function QuickOrderForm({
  sourcePage = "/",
  defaultService = "Обратный звонок",
  dark = false,
  buttonText = "Вызвать мастера",
}: QuickOrderFormProps) {
  const formId = useId();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!consent) {
      setError("Отметьте согласие на обработку персональных данных");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/leads/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          website,
          service: defaultService,
          sourcePage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка отправки — проверьте номер телефона");
      } else {
        setSuccess(true);
        setName("");
        setPhone("");
        setConsent(false);
      }
    } catch {
      setError("Не удалось отправить заявку — позвоните нам напрямую");
    } finally {
      setSubmitting(false);
    }
  }

  if (success) {
    return (
      <div
        role="status"
        aria-live="polite"
        className={`animate-row-reveal flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
          dark
            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
            : "border-emerald-200 bg-emerald-50 text-emerald-900"
        }`}
      >
        <div className="flex items-center gap-3">
          <CheckCircle2
            className="animate-check-pop h-5 w-5 shrink-0 text-emerald-600"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <div className="text-sm">
            <p className="font-medium">Заявка отправлена</p>
            <p className="opacity-85">Мастер перезвонит вам в течение 10–15 минут.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSuccess(false)}
          className={`self-start rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors sm:self-auto ${
            dark
              ? "border-white/20 text-white hover:bg-white/10"
              : "border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-100/60"
          }`}
        >
          Отправить ещё
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="sm:w-44">
          <label htmlFor={`${formId}-name`} className="sr-only">
            Ваше имя
          </label>
          <input
            id={`${formId}-name`}
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ваше имя…"
            className={`w-full rounded-xl border px-3.5 py-3 text-base transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] sm:rounded-lg sm:text-sm ${
              dark
                ? "border-white/15 bg-white/10 text-white placeholder:text-white/55 focus-visible:border-[#C24614]"
                : "border-[#D8D4CA] bg-white text-[#171A1F] placeholder:text-[#666D7A] focus-visible:border-[#C24614]"
            }`}
          />
        </div>
        <div className="flex-1">
          <label htmlFor={`${formId}-phone`} className="sr-only">
            Номер телефона
          </label>
          <input
            id={`${formId}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={phone}
            onChange={(e) => setPhone(formatBelarusPhone(e.target.value))}
            placeholder="+375 (29) 123-45-67…"
            className={`w-full rounded-xl border px-3.5 py-3 text-base tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] sm:rounded-lg sm:text-sm ${
              dark
                ? "border-white/15 bg-white/10 text-white placeholder:text-white/55 focus-visible:border-[#C24614]"
                : "border-[#D8D4CA] bg-white text-[#171A1F] placeholder:text-[#666D7A] focus-visible:border-[#C24614]"
            }`}
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="btn-tactile inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#C24614] px-6 py-3 text-sm font-medium text-white hover:bg-[#A63A0F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-2 disabled:opacity-60"
        >
          {submitting && (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
          )}
          {submitting ? "Отправка…" : buttonText}
        </button>
      </div>

      <label
        className={`flex items-start gap-2 text-xs cursor-pointer ${
          dark ? "text-white/75" : "text-[#666D7A]"
        }`}
      >
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded accent-[#C24614]"
        />
        <span>
          Согласен(на) с{" "}
          <Link
            href="/privacy/"
            className={`underline underline-offset-2 ${
              dark ? "text-white hover:text-[#F38B5A]" : "text-[#171A1F] hover:text-[#C24614]"
            }`}
          >
            политикой обработки персональных данных
          </Link>
        </span>
      </label>

      {error && (
        <p role="alert" aria-live="polite" className="animate-row-reveal text-xs font-medium text-red-500">
          {error}
        </p>
      )}
    </form>
  );
}
