"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Phone,
  Send,
  Trash2,
  X,
} from "lucide-react";
import type { SiteSettings } from "@/types";
import { MINSK_DISTRICTS } from "@/lib/seo-pages";
import { formatBelarusPhone } from "@/lib/phone-mask";

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultService?: string;
  estimateSummary?: string;
  sourcePage?: string;
  settings: SiteSettings;
  onOrderSuccess?: () => void;
}

export function OrderModal({
  isOpen,
  onClose,
  defaultService = "",
  estimateSummary = "",
  sourcePage = "/",
  settings,
  onOrderSuccess,
}: OrderModalProps) {
  const uid = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [consent, setConsent] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setError("");
      setSubmitted(false);
    }
  }, [isOpen, defaultService, estimateSummary]);

  useEffect(() => {
    return () => {
      if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    };
  }, [photoPreviewUrl]);

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handlePhotoSelect(e: React.ChangeEvent<HTMLInputElement>) {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Выберите изображение в формате JPG, PNG или WebP");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Размер фото не должен превышать 5 МБ");
      return;
    }

    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoFile(file);
    setPhotoPreviewUrl(URL.createObjectURL(file));
  }

  function clearPhoto() {
    if (photoPreviewUrl) URL.revokeObjectURL(photoPreviewUrl);
    setPhotoFile(null);
    setPhotoPreviewUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!consent) {
      setError("Отметьте согласие на обработку персональных данных");
      return;
    }

    setSubmitting(true);
    try {
      let res: Response;
      const serviceText = estimateSummary || defaultService || "Вызов мастера";

      if (photoFile) {
        const formData = new FormData();
        formData.append("name", name);
        formData.append("phone", phone);
        formData.append("website", website);
        formData.append("service", serviceText);
        formData.append("district", district);
        formData.append("message", message);
        formData.append("sourcePage", sourcePage);
        formData.append("photo", photoFile);

        res = await fetch("/api/leads/", {
          method: "POST",
          body: formData,
        });
      } else {
        res = await fetch("/api/leads/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            phone,
            website,
            service: serviceText,
            district,
            message,
            sourcePage,
          }),
        });
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка отправки — проверьте номер телефона");
      } else {
        setSubmitted(true);
        setName("");
        setPhone("");
        setDistrict("");
        setMessage("");
        setConsent(false);
        clearPhoto();
        onOrderSuccess?.();
      }
    } catch {
      setError("Сетевая ошибка — попробуйте позвонить напрямую");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${uid}-title`}
        className="animate-modal-panel overscroll-contain relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#E4E1D9] bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#666D7A] transition-[background-color,color,transform] duration-150 hover:rotate-90 hover:bg-[#F8F7F4] hover:text-[#171A1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]"
          aria-label="Закрыть окно"
        >
          <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
        </button>

        {submitted ? (
          <div role="status" aria-live="polite" className="py-6 text-center">
            <div className="animate-check-pop mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <CheckCircle2 className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h3
              id={`${uid}-title`}
              className="mt-4 font-display text-xl font-semibold text-[#171A1F]"
            >
              Заявка принята
            </h3>
            <p className="mt-2 text-sm text-[#525965]">
              Мастер свяжется с вами в ближайшие 10–15 минут для уточнения задачи и
              точной стоимости.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="btn-tactile mt-6 w-full rounded-lg bg-[#171A1F] py-2.5 text-sm font-medium text-white hover:bg-[#2A2E37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-2"
            >
              Готово
            </button>
          </div>
        ) : (
          <>
            <h3
              id={`${uid}-title`}
              className="font-display text-xl font-semibold text-[#171A1F]"
            >
              {estimateSummary ? "Отправить смету мастеру" : "Вызвать мастера"}
            </h3>

            {estimateSummary ? (
              <div className="mt-3 rounded-xl border border-[#E4E1D9] bg-[#FAF9F6] p-3 text-xs leading-relaxed text-[#171A1F] whitespace-pre-line">
                {estimateSummary}
              </div>
            ) : (
              <p className="mt-1 text-sm text-[#525965]">
                {defaultService
                  ? `Услуга: ${defaultService}`
                  : "Оставьте номер — перезвоним и назовём точную стоимость до выезда."}
              </p>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5" noValidate>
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

              <div>
                <label
                  htmlFor={`${uid}-phone`}
                  className="mb-1 block text-xs font-medium text-[#171A1F]"
                >
                  Телефон *
                </label>
                <input
                  id={`${uid}-phone`}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(formatBelarusPhone(e.target.value))}
                  placeholder="+375 (29) 123-45-67…"
                  className="w-full rounded-lg border border-[#D8D4CA] bg-[#FAF9F7] px-3.5 py-2.5 text-sm tabular-nums text-[#171A1F] transition-[border-color,background-color,box-shadow] duration-150 focus-visible:border-[#C24614] focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]/25"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor={`${uid}-name`}
                    className="mb-1 block text-xs font-medium text-[#171A1F]"
                  >
                    Имя
                  </label>
                  <input
                    id={`${uid}-name`}
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Как к вам обращаться…"
                    className="w-full rounded-lg border border-[#D8D4CA] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#171A1F] transition-[border-color,background-color,box-shadow] duration-150 focus-visible:border-[#C24614] focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]/25"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${uid}-district`}
                    className="mb-1 block text-xs font-medium text-[#171A1F]"
                  >
                    Район Минска
                  </label>
                  <select
                    id={`${uid}-district`}
                    name="district"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full rounded-lg border border-[#D8D4CA] bg-[#FAF9F7] px-3.5 py-2.5 text-sm text-[#171A1F] transition-[border-color,background-color,box-shadow] duration-150 focus-visible:border-[#C24614] focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]/25"
                  >
                    <option value="">Выберите район</option>
                    {MINSK_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                    <option value="Минский район">Минский район</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor={`${uid}-message`}
                  className="mb-1 block text-xs font-medium text-[#171A1F]"
                >
                  Кратко о задаче
                </label>
                <textarea
                  id={`${uid}-message`}
                  name="message"
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Например: течёт кран на кухне, нужно срочно сегодня…"
                  className="w-full rounded-lg border border-[#D8D4CA] bg-[#FAF9F7] px-3.5 py-2 text-sm text-[#171A1F] transition-[border-color,background-color,box-shadow] duration-150 focus-visible:border-[#C24614] focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]/25"
                />
              </div>

              {/* Optional Photo Upload for Telegram sendPhoto */}
              <div>
                <input
                  ref={fileInputRef}
                  id={`${uid}-photo`}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoSelect}
                  className="sr-only"
                />
                {photoPreviewUrl ? (
                  <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E4E1D9] bg-[#FAF9F6] p-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={photoPreviewUrl}
                        alt="Прикреплённое фото поломки"
                        width={44}
                        height={44}
                        className="h-11 w-11 shrink-0 rounded-md object-cover border border-[#E4E1D9]"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[#171A1F]">
                          {photoFile?.name}
                        </p>
                        <p className="text-[11px] text-[#666D7A]">
                          Уйдёт мастеру в Telegram
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={clearPhoto}
                      aria-label="Удалить прикреплённое фото"
                      className="rounded-md p-1.5 text-[#666D7A] transition-colors hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <label
                    htmlFor={`${uid}-photo`}
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#D8D4CA] bg-[#FAF9F6] px-3.5 py-2.5 text-xs font-medium text-[#525965] transition-colors hover:border-[#C24614]/50 hover:text-[#171A1F]"
                  >
                    <Camera className="h-4 w-4 text-[#666D7A]" strokeWidth={1.5} aria-hidden="true" />
                    <span>Прикрепить фото поломки (необязательно, до 5&nbsp;МБ)</span>
                  </label>
                )}
              </div>

              <label className="flex items-start gap-2 text-xs text-[#525965] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#D8D4CA] accent-[#C24614]"
                />
                <span>
                  Согласен(на) с{" "}
                  <Link
                    href="/privacy/"
                    onClick={onClose}
                    className="text-[#171A1F] underline underline-offset-2 hover:text-[#C24614]"
                  >
                    политикой обработки персональных данных
                  </Link>
                </span>
              </label>

              {error && (
                <p
                  role="alert"
                  aria-live="polite"
                  className="animate-row-reveal rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-tactile flex w-full items-center justify-center gap-2 rounded-lg bg-[#C24614] py-3 text-sm font-medium text-white hover:bg-[#A63A0F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-2 disabled:opacity-60"
              >
                {submitting && (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
                )}
                {submitting ? "Отправка…" : "Отправить заявку"}
              </button>

              {/* Direct Call + Messengers */}
              <div className="space-y-2 border-t border-[#ECEAE4] pt-3">
                <div className="flex items-center justify-center gap-2 text-xs text-[#666D7A]">
                  <span>Или позвоните сейчас:</span>
                  <a
                    href={`tel:${settings.phonePrimaryRaw}`}
                    className="phone-link font-medium text-[#171A1F] hover:text-[#C24614] tabular-nums"
                  >
                    <Phone className="phone-icon h-3.5 w-3.5 text-[#C24614]" strokeWidth={1.5} aria-hidden="true" />
                    <span>{settings.phonePrimary}</span>
                  </a>
                </div>

                {(settings.telegramContactUrl || settings.viberContactUrl) && (
                  <div className="flex items-center justify-center gap-2 pt-0.5">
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
            </form>
          </>
        )}
      </div>
    </div>
  );
}
