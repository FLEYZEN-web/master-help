"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  Inbox,
  ListChecks,
  Loader2,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Send,
  Settings,
  Trash2,
} from "lucide-react";
import type {
  LeadRecord,
  LeadStatus,
  ServiceCategoryId,
  ServiceItem,
  SiteSettings,
} from "@/types";
import { CATEGORY_LABELS } from "@/lib/seo-pages";

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  adminConfigured: boolean;
  isServerless: boolean;
  initialServices: ServiceItem[];
  initialLeads: LeadRecord[];
  initialSettings: SiteSettings | null;
}

const LEAD_STATUS_LABELS: Record<LeadStatus, { label: string; color: string }> = {
  new: { label: "Новая", color: "bg-amber-100 text-amber-900" },
  in_progress: { label: "В работе", color: "bg-blue-100 text-blue-900" },
  completed: { label: "Выполнена", color: "bg-emerald-100 text-emerald-900" },
  cancelled: { label: "Отменена", color: "bg-gray-100 text-gray-700" },
};

const dateFormatter = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function AdminDashboard({
  initialAuthenticated,
  adminConfigured,
  isServerless,
  initialServices,
  initialLeads,
  initialSettings,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<"services" | "leads" | "settings">("services");
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [leads, setLeads] = useState<LeadRecord[]>(initialLeads);
  const [settings, setSettings] = useState<SiteSettings | null>(initialSettings);

  const [categoryFilter, setCategoryFilter] = useState<ServiceCategoryId | "all">("all");
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [testingTelegram, setTestingTelegram] = useState(false);
  const [telegramTestResult, setTelegramTestResult] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [retryingLeadId, setRetryingLeadId] = useState<string | null>(null);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<ServiceCategoryId>("plumbing");
  const [newPrice, setNewPrice] = useState("30");
  const [newDesc, setNewDesc] = useState("");

  function showToast(message: string, type: "success" | "error" = "success") {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ type, message });
    toastTimerRef.current = setTimeout(() => setToast(null), 4500);
  }

  async function handleApiError(res: Response, fallback: string) {
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      setAuthenticated(false);
      setLoginError("Сессия истекла — войдите снова");
      return;
    }
    showToast(data?.error || fallback, "error");
  }

  async function loadAllData() {
    try {
      const [srvRes, leadsRes, setRes] = await Promise.all([
        fetch("/api/services/"),
        fetch("/api/leads/"),
        fetch("/api/settings/"),
      ]);
      if (srvRes.status === 401 || leadsRes.status === 401 || setRes.status === 401) {
        setAuthenticated(false);
        setLoginError("Сессия истекла — войдите снова");
        return;
      }
      if (srvRes.ok) {
        const d = await srvRes.json();
        setServices(d.services || []);
      } else {
        await handleApiError(srvRes, "Не удалось загрузить прайс-лист");
      }
      if (leadsRes.ok) {
        const d = await leadsRes.json();
        setLeads(d.leads || []);
      } else {
        await handleApiError(leadsRes, "Не удалось загрузить заявки");
      }
      if (setRes.ok) {
        const d = await setRes.json();
        setSettings(d.settings || null);
      } else {
        await handleApiError(setRes, "Не удалось загрузить настройки");
      }
    } catch {
      showToast("Сетевая ошибка при загрузке данных", "error");
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setLoginError(d.error || "Неверный логин или пароль");
      } else {
        setAuthenticated(true);
        await loadAllData();
      }
    } catch {
      setLoginError("Сетевая ошибка — попробуйте ещё раз");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/login/", { method: "DELETE" }).catch(() => {});
    setAuthenticated(false);
    setPassword("");
  }

  async function handleAddService(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    setSaving(true);
    try {
      const parsedPrice = newPrice.trim() === "" ? null : Number(newPrice);
      const res = await fetch("/api/services/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          category: newCategory,
          priceFrom: Number.isNaN(parsedPrice) ? null : parsedPrice,
          description: newDesc,
          isActive: true,
        }),
      });
      if (res.ok) {
        const d = await res.json();
        setServices(d.services);
        setNewName("");
        setNewDesc("");
        showToast("Услуга добавлена в прайс");
      } else {
        await handleApiError(res, "Не удалось добавить услугу");
      }
    } catch {
      showToast("Сетевая ошибка при добавлении услуги", "error");
    } finally {
      setSaving(false);
    }
  }

  function updateLocalService(id: string, patch: Partial<ServiceItem>) {
    setServices((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s))
    );
  }

  async function handleSaveAllServices() {
    setSaving(true);
    try {
      const res = await fetch("/api/services/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ services }),
      });
      if (res.ok) {
        const d = await res.json();
        if (Array.isArray(d.services)) {
          setServices(d.services);
        }
        showToast("Прайс-лист сохранён и опубликован на сайте");
      } else {
        await handleApiError(res, "Не удалось сохранить прайс-лист");
      }
    } catch {
      showToast("Сетевая ошибка при сохранении прайс-листа", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteService(id: string) {
    if (!confirm("Удалить эту услугу из прайса?")) return;
    try {
      const res = await fetch(`/api/services/?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const d = await res.json();
        setServices(d.services);
        showToast("Услуга удалена");
      } else {
        await handleApiError(res, "Не удалось удалить услугу");
      }
    } catch {
      showToast("Сетевая ошибка при удалении услуги", "error");
    }
  }

  async function handleUpdateLeadStatus(id: string, status: LeadStatus) {
    try {
      const res = await fetch("/api/leads/", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (res.ok) {
        const d = await res.json();
        setLeads(d.leads);
      } else {
        await handleApiError(res, "Не удалось обновить статус заявки");
      }
    } catch {
      showToast("Сетевая ошибка при обновлении статуса", "error");
    }
  }

  async function handleRetryTelegram(id: string) {
    setRetryingLeadId(id);
    try {
      const res = await fetch("/api/leads/", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action: "retry_telegram" }),
      });
      if (res.ok) {
        const d = await res.json();
        setLeads(d.leads);
        showToast(
          d.telegramSent
            ? "Уведомление успешно отправлено в Telegram"
            : `Не удалось отправить в Telegram: ${d.telegramError || "проверьте токен"}`,
          d.telegramSent ? "success" : "error"
        );
      } else {
        await handleApiError(res, "Не удалось повторить отправку в Telegram");
      }
    } catch {
      showToast("Сетевая ошибка при повторной отправке в Telegram", "error");
    } finally {
      setRetryingLeadId(null);
    }
  }

  async function handleDeleteLead(id: string) {
    if (!confirm("Удалить заявку?")) return;
    try {
      const res = await fetch(`/api/leads/?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const d = await res.json();
        setLeads(d.leads);
        showToast("Заявка удалена");
      } else {
        await handleApiError(res, "Не удалось удалить заявку");
      }
    } catch {
      showToast("Сетевая ошибка при удалении заявки", "error");
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch("/api/settings/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        const d = await res.json();
        if (d.settings) {
          setSettings(d.settings);
        }
        showToast("Настройки сайта и Telegram сохранены");
      } else {
        await handleApiError(res, "Не удалось сохранить настройки");
      }
    } catch {
      showToast("Сетевая ошибка при сохранении настроек", "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleTestTelegram() {
    if (!settings) return;
    setTestingTelegram(true);
    setTelegramTestResult(null);
    try {
      const res = await fetch("/api/admin/telegram-test/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          telegramBotToken: settings.telegramBotToken,
          telegramChatId: settings.telegramChatId,
        }),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        setLoginError("Сессия истекла — войдите снова");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setTelegramTestResult({
          ok: true,
          message: "Тестовое сообщение доставлено в Telegram",
        });
      } else {
        setTelegramTestResult({
          ok: false,
          message: data.error || "Не удалось отправить тест в Telegram",
        });
      }
    } catch {
      setTelegramTestResult({
        ok: false,
        message: "Сетевая ошибка при проверке Telegram",
      });
    } finally {
      setTestingTelegram(false);
    }
  }

  if (!authenticated) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md items-center justify-center px-4 py-16">
        <div className="w-full rounded-2xl border border-[#E4E1D9] bg-white p-7 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#171A1F] text-white">
            <Lock className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-semibold text-[#171A1F]">
            Вход в админ-панель
          </h1>
          <p className="mt-1 text-sm text-[#525965]">
            Управление прайс-листом, заявками и уведомлениями в Telegram.
          </p>

          {!adminConfigured && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-900"
            >
              Задайте <code className="font-mono font-semibold">ADMIN_USERNAME</code>,{" "}
              <code className="font-mono font-semibold">ADMIN_PASSWORD</code> и{" "}
              <code className="font-mono font-semibold">ADMIN_SESSION_SECRET</code>{" "}
              (минимум 16 символов) в <code className="font-mono">.env.local</code>,
              затем перезапустите сервер.
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label htmlFor="admin-username" className="mb-1 block text-xs font-medium text-[#171A1F]">
                Логин
              </label>
              <input
                id="admin-username"
                name="username"
                type="text"
                autoComplete="username"
                spellCheck={false}
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Введите логин…"
                className="w-full rounded-lg border border-[#D8D4CA] px-3.5 py-2.5 text-sm focus-visible:border-[#C24614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]/25"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-1 block text-xs font-medium text-[#171A1F]">
                Пароль
              </label>
              <input
                id="admin-password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введите пароль…"
                className="w-full rounded-lg border border-[#D8D4CA] px-3.5 py-2.5 text-sm focus-visible:border-[#C24614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]/25"
              />
            </div>
            {loginError && (
              <p role="alert" aria-live="polite" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={loggingIn || !adminConfigured}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#171A1F] py-3 text-sm font-medium text-white transition-colors hover:bg-[#2A2E37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-2 disabled:opacity-50"
            >
              {loggingIn && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />}
              {loggingIn ? "Вход…" : "Войти"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filteredServices = services.filter((s) => {
    const matchesCat = categoryFilter === "all" || s.category === categoryFilter;
    const matchesSearch =
      !search.trim() ||
      s.name.toLowerCase().includes(search.trim().toLowerCase());
    return matchesCat && matchesSearch;
  });

  const newLeadsCount = leads.filter((l) => l.status === "new").length;
  const failedTelegramLeads = leads.filter((l) => !l.telegramSent);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[#E4E1D9] pb-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#171A1F] sm:text-3xl">
            Панель управления Мастер Хелп
          </h1>
          <p className="mt-1 text-sm text-[#525965]">
            Изменения цен и контактов сразу отображаются на публичном сайте.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-[#E4E1D9] bg-white px-4 py-2 text-sm font-medium text-[#171A1F] transition-colors hover:bg-[#F1EFE9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          Выйти
        </button>
      </div>

      {isServerless && (
        <div
          role="note"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <span>
            Сервер работает в serverless-режиме (Vercel): изменения сохраняются во
            временное хранилище <code className="font-mono">/tmp</code> и сбрасываются
            при холодном старте или редеплое. Для постоянного хранения на продакшене
            подключите внешнюю БД или деплой на VPS.
          </span>
        </div>
      )}

      {toast && (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`mt-4 flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
            toast.type === "error"
              ? "border-red-200 bg-red-50 text-red-900"
              : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          {toast.type === "error" ? (
            <AlertTriangle className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Check className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          )}
          {toast.message}
        </div>
      )}

      <div role="tablist" aria-label="Разделы админ-панели" className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "services"}
          onClick={() => setTab("services")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] ${
            tab === "services"
              ? "bg-[#171A1F] text-white"
              : "border border-[#E4E1D9] bg-white text-[#525965]"
          }`}
        >
          <ListChecks className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          Прайс-лист ({services.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === "leads"}
          onClick={() => setTab("leads")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] ${
            tab === "leads"
              ? "bg-[#171A1F] text-white"
              : "border border-[#E4E1D9] bg-white text-[#525965]"
          }`}
        >
          <Inbox className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          Заявки ({leads.length})
          {newLeadsCount > 0 && (
            <span className="rounded-full bg-[#C24614] px-2 py-0.5 text-xs text-white tabular-nums">
              {newLeadsCount}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === "settings"}
          onClick={() => setTab("settings")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] ${
            tab === "settings"
              ? "bg-[#171A1F] text-white"
              : "border border-[#E4E1D9] bg-white text-[#525965]"
          }`}
        >
          <Settings className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          Настройки и Telegram
        </button>
      </div>

      {tab === "services" && (
        <div className="mt-6 space-y-6">
          <form
            onSubmit={handleAddService}
            className="rounded-2xl border border-[#E4E1D9] bg-white p-5"
          >
            <h2 className="font-display text-base font-semibold text-[#171A1F]">
              Добавить новую услугу
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-12">
              <input
                type="text"
                aria-label="Название новой услуги"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Название услуги…"
                className="rounded-lg border border-[#D8D4CA] px-3 py-2 text-sm sm:col-span-4 focus-visible:border-[#C24614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]/25"
              />
              <select
                aria-label="Категория новой услуги"
                value={newCategory}
                onChange={(e) =>
                  setNewCategory(e.target.value as ServiceCategoryId)
                }
                className="rounded-lg border border-[#D8D4CA] bg-white px-3 py-2 text-sm sm:col-span-3 focus-visible:border-[#C24614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]/25"
              >
                {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <input
                type="number"
                step="any"
                min="0"
                aria-label="Минимальная цена в BYN"
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                placeholder="Цена от (BYN)…"
                className="rounded-lg border border-[#D8D4CA] px-3 py-2 text-sm tabular-nums sm:col-span-2 focus-visible:border-[#C24614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]/25"
              />
              <input
                type="text"
                aria-label="Краткое описание новой услуги"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Краткое описание…"
                className="rounded-lg border border-[#D8D4CA] px-3 py-2 text-sm sm:col-span-3 focus-visible:border-[#C24614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]/25"
              />
            </div>
            <button
              type="submit"
              disabled={saving}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#C24614] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#A63A0F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-2"
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              Добавить услугу
            </button>
          </form>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              <select
                aria-label="Фильтр по категории"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as ServiceCategoryId | "all")
                }
                className="rounded-lg border border-[#E4E1D9] bg-white px-3 py-2 text-sm"
              >
                <option value="all">Все категории</option>
                {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
              <input
                type="search"
                aria-label="Поиск услуги в админ-панели"
                autoComplete="off"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск по названию…"
                className="rounded-lg border border-[#E4E1D9] bg-white px-3 py-2 text-sm"
              />
            </div>

            <button
              type="button"
              onClick={handleSaveAllServices}
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#171A1F] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#2A2E37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              )}
              {saving ? "Сохранение…" : "Сохранить все изменения"}
            </button>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E4E1D9] bg-white">
            <div className="divide-y divide-[#ECEAE4]">
              {filteredServices.map((srv) => (
                <div
                  key={srv.id}
                  className="grid items-center gap-3 p-4 [content-visibility:auto] sm:grid-cols-12"
                >
                  <div className="sm:col-span-5">
                    <input
                      type="text"
                      aria-label={`Название услуги ${srv.name}`}
                      value={srv.name}
                      onChange={(e) =>
                        updateLocalService(srv.id, { name: e.target.value })
                      }
                      className="w-full rounded border border-transparent bg-transparent px-2 py-1 text-sm font-medium text-[#171A1F] hover:border-[#E4E1D9] focus-visible:border-[#C24614] focus-visible:bg-white focus-visible:outline-none"
                    />
                    <input
                      type="text"
                      aria-label={`Описание услуги ${srv.name}`}
                      value={srv.description}
                      onChange={(e) =>
                        updateLocalService(srv.id, {
                          description: e.target.value,
                        })
                      }
                      placeholder="Описание…"
                      className="mt-0.5 w-full rounded border border-transparent bg-transparent px-2 py-0.5 text-xs text-[#525965] hover:border-[#E4E1D9] focus-visible:border-[#C24614] focus-visible:bg-white focus-visible:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <select
                      aria-label={`Категория для ${srv.name}`}
                      value={srv.category}
                      onChange={(e) =>
                        updateLocalService(srv.id, {
                          category: e.target.value as ServiceCategoryId,
                        })
                      }
                      className="w-full rounded-lg border border-[#E4E1D9] bg-[#FAF9F6] px-2.5 py-1.5 text-xs"
                    >
                      {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-1.5 sm:col-span-2">
                    <span className="text-xs text-[#666D7A]">от</span>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      aria-label={`Цена для ${srv.name}`}
                      value={srv.priceFrom ?? ""}
                      placeholder="дог."
                      onChange={(e) => {
                        const val = e.target.value;
                        updateLocalService(srv.id, {
                          priceFrom: val === "" ? null : Number(val),
                          priceLabel: val === "" ? "договорная" : undefined,
                        });
                      }}
                      className="w-20 rounded-lg border border-[#E4E1D9] px-2 py-1.5 text-sm font-semibold tabular-nums"
                    />
                    <span className="text-xs text-[#666D7A]">руб.</span>
                  </div>

                  <div className="flex items-center justify-end gap-3 sm:col-span-2">
                    <label className="flex items-center gap-1.5 text-xs text-[#525965] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={srv.isActive !== false}
                        onChange={(e) =>
                          updateLocalService(srv.id, {
                            isActive: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-[#C24614]"
                      />
                      Активна
                    </label>
                    <button
                      type="button"
                      onClick={() => handleDeleteService(srv.id)}
                      className="rounded-lg p-1.5 text-[#666D7A] transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]"
                      aria-label={`Удалить услугу ${srv.name}`}
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === "leads" && (
        <div className="mt-6 space-y-4">
          {failedTelegramLeads.length > 0 && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"
            >
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <div>
                <p className="font-medium">
                  Не доставлено в Telegram: {failedTelegramLeads.length}&nbsp;заяв.
                </p>
                <p className="mt-0.5 text-xs text-amber-900">
                  Проверьте Bot Token и Chat ID во вкладке «Настройки и Telegram» и
                  нажмите «Повторить в TG» на нужной заявке.
                </p>
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-[#E4E1D9] bg-white">
            {leads.length === 0 ? (
              <div className="p-12 text-center text-sm text-[#525965]">
                Заявок пока нет. Новые обращения с сайта автоматически появятся здесь и
                уйдут в Telegram.
              </div>
            ) : (
              <div className="divide-y divide-[#ECEAE4]">
                {leads.map((lead) => {
                  const statusMeta =
                    LEAD_STATUS_LABELS[lead.status] ?? LEAD_STATUS_LABELS.new;
                  const safeStatusValue: LeadStatus =
                    lead.status in LEAD_STATUS_LABELS ? lead.status : "new";
                  return (
                    <div
                      key={lead.id}
                      className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={`tel:${lead.phone}`}
                            className="font-display text-base font-semibold text-[#171A1F] hover:text-[#C24614] tabular-nums"
                          >
                            {lead.phone}
                          </a>
                          {lead.name && (
                            <span className="text-sm font-medium text-[#525965]">
                              · {lead.name}
                            </span>
                          )}
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusMeta.color}`}
                          >
                            {statusMeta.label}
                          </span>
                          {lead.telegramSent ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-800">
                              <Send className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" /> TG
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                              TG не отправлено
                            </span>
                          )}
                          {lead.hasPhoto && (
                            <span className="inline-flex items-center rounded-full bg-[#F1EFE9] px-2 py-0.5 text-xs font-medium text-[#171A1F]">
                              Фото
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#525965]">
                          {lead.service && <strong className="font-medium text-[#171A1F]">{lead.service}</strong>}
                          {lead.district && ` · Район: ${lead.district}`}
                          {` · Страница: ${lead.sourcePage}`}
                        </p>
                        {lead.message && (
                          <p className="text-xs text-[#171A1F]">«{lead.message}»</p>
                        )}
                        {!lead.telegramSent && lead.telegramError && (
                          <p className="text-xs text-red-700">
                            Ошибка Telegram: {lead.telegramError}
                          </p>
                        )}
                        <time
                          dateTime={lead.createdAt}
                          suppressHydrationWarning
                          className="block text-xs text-[#666D7A] tabular-nums"
                        >
                          {dateFormatter.format(new Date(lead.createdAt))}
                        </time>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {!lead.telegramSent && (
                          <button
                            type="button"
                            disabled={retryingLeadId === lead.id}
                            onClick={() => handleRetryTelegram(lead.id)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E1D9] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#171A1F] transition-colors hover:border-[#C24614] hover:text-[#C24614] disabled:opacity-50"
                          >
                            <RefreshCw
                              className={`h-3.5 w-3.5 ${
                                retryingLeadId === lead.id ? "animate-spin" : ""
                              }`}
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                            Повторить в TG
                          </button>
                        )}
                        <select
                          aria-label={`Статус заявки ${lead.phone}`}
                          value={safeStatusValue}
                          onChange={(e) =>
                            handleUpdateLeadStatus(
                              lead.id,
                              e.target.value as LeadStatus
                            )
                          }
                          className="rounded-lg border border-[#E4E1D9] bg-white px-3 py-1.5 text-xs font-medium"
                        >
                          <option value="new">Новая</option>
                          <option value="in_progress">В работе</option>
                          <option value="completed">Выполнена</option>
                          <option value="cancelled">Отменена</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDeleteLead(lead.id)}
                          aria-label={`Удалить заявку ${lead.phone}`}
                          className="rounded-lg p-1.5 text-[#666D7A] transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "settings" && settings && (
        <form
          onSubmit={handleSaveSettings}
          className="mt-6 grid gap-6 lg:grid-cols-2"
        >
          <div className="rounded-2xl border border-[#E4E1D9] bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#171A1F]">
              Основные контакты и параметры
            </h2>
            <div>
              <label htmlFor="set-phone1" className="mb-1 block text-xs font-medium">
                Основной телефон
              </label>
              <input
                id="set-phone1"
                type="tel"
                value={settings.phonePrimary}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    phonePrimary: e.target.value,
                    phonePrimaryRaw: e.target.value.replace(/[^\d+]/g, ""),
                  })
                }
                className="w-full rounded-lg border border-[#D8D4CA] px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="set-phone2" className="mb-1 block text-xs font-medium">
                Второй телефон
              </label>
              <input
                id="set-phone2"
                type="tel"
                value={settings.phoneSecondary}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    phoneSecondary: e.target.value,
                    phoneSecondaryRaw: e.target.value.replace(/[^\d+]/g, ""),
                  })
                }
                className="w-full rounded-lg border border-[#D8D4CA] px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="set-email" className="mb-1 block text-xs font-medium">
                Email
              </label>
              <input
                id="set-email"
                type="email"
                spellCheck={false}
                value={settings.email}
                onChange={(e) =>
                  setSettings({ ...settings, email: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8D4CA] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="set-hours" className="mb-1 block text-xs font-medium">
                Режим работы
              </label>
              <input
                id="set-hours"
                type="text"
                value={settings.workHours}
                onChange={(e) =>
                  setSettings({ ...settings, workHours: e.target.value })
                }
                className="w-full rounded-lg border border-[#D8D4CA] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="set-tg-link" className="mb-1 block text-xs font-medium">
                Ссылка Telegram (для клиентов)
              </label>
              <input
                id="set-tg-link"
                type="text"
                spellCheck={false}
                value={settings.telegramContactUrl || ""}
                onChange={(e) =>
                  setSettings({ ...settings, telegramContactUrl: e.target.value })
                }
                placeholder="https://t.me/+375290000000 или /demo/"
                className="w-full rounded-lg border border-[#D8D4CA] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="set-viber-link" className="mb-1 block text-xs font-medium">
                Ссылка Viber (для клиентов)
              </label>
              <input
                id="set-viber-link"
                type="text"
                spellCheck={false}
                value={settings.viberContactUrl || ""}
                onChange={(e) =>
                  setSettings({ ...settings, viberContactUrl: e.target.value })
                }
                placeholder="viber://chat?number=%2B375290000000 или /demo/"
                className="w-full rounded-lg border border-[#D8D4CA] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-[#E4E1D9] bg-white p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#171A1F]">
              Уведомления о заявках в Telegram
            </h2>
            <p className="text-xs leading-relaxed text-[#525965]">
              Создайте бота через <strong className="font-medium text-[#171A1F]">@BotFather</strong> и вставьте токен. Свой
              Chat ID можно узнать у <strong className="font-medium text-[#171A1F]">@userinfobot</strong>. После сохранения
              все заявки с сайта будут мгновенно приходить в Telegram.
            </p>
            <div>
              <label htmlFor="set-tg-token" className="mb-1 block text-xs font-medium">
                Telegram Bot Token
              </label>
              <input
                id="set-tg-token"
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={settings.telegramBotToken}
                onChange={(e) =>
                  setSettings({ ...settings, telegramBotToken: e.target.value })
                }
                placeholder="123456789:ABCdefGHIjklMNO…"
                className="w-full rounded-lg border border-[#D8D4CA] px-3 py-2 font-mono text-xs"
              />
            </div>
            <div>
              <label htmlFor="set-tg-chat" className="mb-1 block text-xs font-medium">
                Telegram Chat ID
              </label>
              <input
                id="set-tg-chat"
                type="text"
                autoComplete="off"
                spellCheck={false}
                value={settings.telegramChatId}
                onChange={(e) =>
                  setSettings({ ...settings, telegramChatId: e.target.value })
                }
                placeholder="Например: 512345678 или -1001234567890…"
                className="w-full rounded-lg border border-[#D8D4CA] px-3 py-2 font-mono text-xs"
              />
            </div>

            {telegramTestResult && (
              <p
                role="status"
                aria-live="polite"
                className={`rounded-lg px-3 py-2 text-xs font-medium ${
                  telegramTestResult.ok
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {telegramTestResult.message}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="btn-tactile inline-flex items-center gap-2 rounded-lg bg-[#C24614] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#A63A0F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-2 disabled:opacity-60"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Save className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                )}
                {saving ? "Сохранение…" : "Сохранить настройки"}
              </button>

              <button
                type="button"
                onClick={handleTestTelegram}
                disabled={testingTelegram}
                className="btn-tactile inline-flex items-center gap-2 rounded-lg border border-[#E4E1D9] bg-[#FAF9F6] px-4 py-2.5 text-sm font-medium text-[#171A1F] hover:border-[#C24614]/50 hover:bg-white hover:text-[#C24614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-2 disabled:opacity-60"
              >
                {testingTelegram ? (
                  <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                )}
                {testingTelegram ? "Отправка теста…" : "Отправить тест в Telegram"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
