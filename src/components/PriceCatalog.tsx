"use client";

import { useEffect, useId, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Search,
  X,
} from "lucide-react";
import type { ServiceCategoryId, ServiceItem, SiteSettings } from "@/types";
import { CATEGORY_LABELS } from "@/lib/seo-pages";
import { OrderModal } from "@/components/OrderModal";

type CatalogTab = "featured" | "all" | ServiceCategoryId;

interface PriceCatalogProps {
  services: ServiceItem[];
  settings: SiteSettings;
  initialCategory?: ServiceCategoryId | "all" | "featured";
  sourcePage?: string;
}

const FEATURED_LIMIT = 5;

const CATEGORIES: Array<{ id: CatalogTab; label: string }> = [
  { id: "featured", label: "Основные" },
  { id: "all", label: "Все" },
  { id: "plumbing", label: CATEGORY_LABELS.plumbing },
  { id: "electrical", label: CATEGORY_LABELS.electrical },
  { id: "household", label: "Бытовые и мебель" },
  { id: "windows-doors", label: CATEGORY_LABELS["windows-doors"] },
  { id: "other", label: "Прочие" },
];

export function formatServicePrice(item: ServiceItem): string {
  if (item.priceLabel) return item.priceLabel;
  if (item.priceFrom === null) return "договорная";
  if (item.priceFrom === 0) return "0\u00A0руб.";
  return `от ${item.priceFrom}\u00A0руб.${item.unit ? ` / ${item.unit}` : ""}`;
}

export function PriceCatalog({
  services,
  settings,
  initialCategory = "featured",
  sourcePage = "/",
}: PriceCatalogProps) {
  const searchId = useId();
  const defaultTab: CatalogTab =
    initialCategory === "all" ? "featured" : initialCategory;

  const [activeTab, setActiveTab] = useState<CatalogTab>(defaultTab);
  const [transitionKey, setTransitionKey] = useState(0);

  useEffect(() => {
    function syncFromHash() {
      if (window.location.hash === "#prices-all") {
        setQuery("");
        setActiveTab("all");
        setTransitionKey((k) => k + 1);
        document.getElementById("prices")?.scrollIntoView({ behavior: "smooth" });
      }
    }
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [singleOrderService, setSingleOrderService] = useState<string>("");
  const [orderMode, setOrderMode] = useState<"single" | "estimate">("single");
  const [modalOpen, setModalOpen] = useState(false);

  const activeServices = useMemo(
    () => services.filter((s) => s.isActive !== false),
    [services]
  );

  const featuredServices = useMemo(() => {
    const picked: ServiceItem[] = [];
    const seenCategories = new Set<string>();
    const popular = activeServices.filter((s) => s.isPopular);

    for (const item of popular) {
      if (!seenCategories.has(item.category)) {
        picked.push(item);
        seenCategories.add(item.category);
      }
      if (picked.length === FEATURED_LIMIT) break;
    }

    if (picked.length < FEATURED_LIMIT) {
      for (const item of [...popular, ...activeServices]) {
        if (!picked.some((p) => p.id === item.id)) {
          picked.push(item);
        }
        if (picked.length === FEATURED_LIMIT) break;
      }
    }
    return picked;
  }, [activeServices]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    if (q) {
      return activeServices.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q)
      );
    }

    if (activeTab === "featured") return featuredServices;
    if (activeTab === "all") return activeServices;
    return activeServices.filter((item) => item.category === activeTab);
  }, [activeServices, featuredServices, activeTab, query]);

  const countsByTab = useMemo(() => {
    const map: Record<string, number> = {
      featured: featuredServices.length,
      all: activeServices.length,
    };
    for (const s of activeServices) {
      map[s.category] = (map[s.category] || 0) + 1;
    }
    return map;
  }, [activeServices, featuredServices.length]);

  const selectedItems = useMemo(
    () => activeServices.filter((s) => selectedIds.includes(s.id)),
    [activeServices, selectedIds]
  );

  const estimateTotal = useMemo(() => {
    let sum = 0;
    let hasNegotiable = false;
    for (const item of selectedItems) {
      if (typeof item.priceFrom === "number") {
        sum += item.priceFrom;
      } else {
        hasNegotiable = true;
      }
    }
    return { sum, hasNegotiable };
  }, [selectedItems]);

  const estimateSummaryText = useMemo(() => {
    if (selectedItems.length === 0) return "";
    const lines = selectedItems.map(
      (item, i) => `${i + 1}. ${item.name} (${formatServicePrice(item)})`
    );
    const totalLine =
      estimateTotal.sum > 0
        ? `Ориентировочно: от ${estimateTotal.sum} руб.${
            estimateTotal.hasNegotiable ? " + договорная" : ""
          }`
        : "Ориентировочно: по договорённости";
    return [...lines, "", totalLine].join("\n");
  }, [selectedItems, estimateTotal]);

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function selectTab(tab: CatalogTab) {
    setQuery("");
    setActiveTab(tab);
    setTransitionKey((k) => k + 1);
  }

  function openSingleOrder(serviceName: string) {
    setOrderMode("single");
    setSingleOrderService(serviceName);
    setModalOpen(true);
  }

  function openEstimateOrder() {
    setOrderMode("estimate");
    setModalOpen(true);
  }

  const isCompactFeatured = !query.trim() && activeTab === "featured";
  const isExpandedAll = !query.trim() && activeTab === "all";
  const showCategoryPill = query.trim().length > 0 || activeTab === "featured" || activeTab === "all";

  return (
    <div>
      {/* Controls: single-row horizontal scroll on mobile, wrapped on desktop */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Фильтр по категориям услуг"
          className="no-scrollbar -mx-4 flex flex-nowrap gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
        >
          {CATEGORIES.map((cat) => {
            const isActive = !query.trim() && activeTab === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => selectTab(cat.id)}
                className={`btn-tactile inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-1 ${
                  isActive
                    ? "bg-[#171A1F] text-white shadow-sm shadow-black/10"
                    : "border border-[#E4E1D9] bg-white text-[#525965] hover:border-[#171A1F]/30 hover:text-[#171A1F]"
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-xs tabular-nums ${
                    isActive ? "text-white/75" : "text-[#666D7A]"
                  }`}
                >
                  {countsByTab[cat.id] || 0}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <label htmlFor={searchId} className="sr-only">
            Поиск по услугам
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666D7A]"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <input
            id={searchId}
            name="serviceSearch"
            type="search"
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск: смеситель, розетка…"
            className="w-full rounded-xl border border-[#E4E1D9] bg-white py-2.5 pl-10 pr-3.5 text-base text-[#171A1F] placeholder:text-[#666D7A] transition-[border-color,box-shadow] duration-150 focus-visible:border-[#C24614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]/25 sm:rounded-lg sm:text-sm"
          />
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-[#666D7A]">
        Отметьте несколько работ галочкой — внизу посчитается ориентировочная смета.
      </p>

      <div className="mt-3 overflow-hidden rounded-2xl border border-[#E4E1D9] bg-white">
        {filtered.length === 0 ? (
          <div className="animate-row-reveal px-5 py-10 text-center text-sm text-[#525965]">
            По запросу «{query}» ничего не найдено. Оставьте заявку — мастер оценит
            любую задачу по телефону.
          </div>
        ) : (
          <div key={`${activeTab}-${transitionKey}`} className="divide-y divide-[#ECEAE4]">
            {filtered.map((item, idx) => {
              const isSelected = selectedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  style={{
                    animationDelay: `${Math.min(idx, 14) * 24}ms`,
                  }}
                  className={`group animate-row-reveal flex flex-col gap-2.5 px-4 py-3.5 transition-colors duration-150 [content-visibility:auto] sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-6 sm:py-4 ${
                    isSelected ? "bg-[#FDF1EB]/65" : "hover:bg-[#FAF9F6]"
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={isSelected}
                      aria-label={`Добавить в смету: ${item.name}`}
                      onClick={() => toggleSelect(item.id)}
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-1 ${
                        isSelected
                          ? "border-[#C24614] bg-[#C24614] text-white"
                          : "border-[#CFCBC1] bg-white text-transparent hover:border-[#C24614]"
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <h3
                          onClick={() => toggleSelect(item.id)}
                          className="cursor-pointer text-[14.5px] font-medium leading-snug text-[#171A1F] transition-colors duration-150 group-hover:text-[#C24614] sm:text-[15px]"
                        >
                          {item.name}
                        </h3>
                        {showCategoryPill && (
                          <span className="rounded bg-[#F1EFE9] px-1.5 py-0.5 text-[11px] text-[#666D7A] sm:px-2 sm:text-xs">
                            {CATEGORY_LABELS[item.category]}
                          </span>
                        )}
                      </div>
                      {item.description && (
                        <p className="mt-1 text-xs leading-relaxed text-[#525965]">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 pl-8 sm:justify-end sm:gap-4 sm:pl-0">
                    <span className="font-display text-[15px] font-semibold text-[#171A1F] tabular-nums sm:text-base">
                      {formatServicePrice(item)}
                    </span>
                    <button
                      type="button"
                      onClick={() => openSingleOrder(item.name)}
                      className="btn-tactile group/btn inline-flex items-center gap-1 rounded-lg border border-[#E4E1D9] bg-white px-3 py-1.5 text-xs font-medium text-[#171A1F] hover:border-[#C24614] hover:bg-[#C24614] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] focus-visible:ring-offset-1 sm:px-3.5 sm:py-2"
                    >
                      Заказать
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform duration-150 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {isCompactFeatured && activeServices.length > featuredServices.length && (
          <div className="border-t border-[#ECEAE4] bg-[#FAF9F6] px-4 py-3 text-center">
            <button
              type="button"
              onClick={() => selectTab("all")}
              className="btn-tactile group inline-flex w-full items-center justify-center gap-2 rounded-lg border border-transparent px-4 py-2 text-sm font-medium text-[#171A1F] hover:border-[#E4E1D9] hover:bg-white hover:text-[#C24614] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] sm:w-auto"
            >
              Показать все {activeServices.length}&nbsp;услуг
              <ChevronDown
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
          </div>
        )}

        {isExpandedAll && (
          <div className="border-t border-[#ECEAE4] bg-[#FAF9F6] px-4 py-3 text-center">
            <button
              type="button"
              onClick={() => selectTab("featured")}
              className="btn-tactile group inline-flex w-full items-center justify-center gap-2 rounded-lg border border-transparent px-4 py-2 text-sm font-medium text-[#525965] hover:border-[#E4E1D9] hover:bg-white hover:text-[#171A1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] sm:w-auto"
            >
              Свернуть до 5 основных
              <ChevronUp
                className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </button>
          </div>
        )}
      </div>

      {/* Compact Floating Estimate Bar (sits cleanly above MobileCallBar on phones) */}
      {selectedItems.length > 0 && (
        <div
          role="region"
          aria-label="Собранная смета работ"
          className="animate-modal-panel fixed inset-x-3 bottom-[calc(4.35rem+env(safe-area-inset-bottom))] z-30 mx-auto max-w-3xl rounded-xl border border-white/10 bg-[#171A1F] px-3.5 py-2.5 text-white shadow-xl shadow-black/25 sm:rounded-2xl sm:px-5 sm:py-3.5 md:bottom-5"
        >
          <div className="flex items-center justify-between gap-2.5 sm:gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#C24614] text-white sm:flex">
                <ClipboardList className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] text-[#9CA3AF] sm:text-xs">
                  Выбрано: <strong className="font-medium text-white tabular-nums">{selectedItems.length}</strong>
                </p>
                <p className="font-display text-sm font-semibold text-white tabular-nums sm:text-base">
                  {estimateTotal.sum > 0
                    ? `от ${estimateTotal.sum}\u00A0руб.${
                        estimateTotal.hasNegotiable ? " + дог." : ""
                      }`
                    : "Договорная"}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                aria-label="Сбросить выбранные услуги"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-[#D1D5DB] transition-colors hover:bg-white/10 hover:text-white sm:h-auto sm:w-auto sm:gap-1 sm:px-3 sm:py-2 sm:text-xs sm:font-medium"
              >
                <X className="h-4 w-4 sm:h-3.5 sm:w-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span className="hidden sm:inline">Сбросить</span>
              </button>
              <button
                type="button"
                onClick={openEstimateOrder}
                className="btn-tactile rounded-lg bg-[#C24614] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#A63A0F] sm:px-4 sm:text-sm"
              >
                <span className="sm:hidden">Отправить</span>
                <span className="hidden sm:inline">Отправить список мастеру</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <OrderModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultService={orderMode === "single" ? singleOrderService : ""}
        estimateSummary={orderMode === "estimate" ? estimateSummaryText : ""}
        sourcePage={sourcePage}
        settings={settings}
        onOrderSuccess={() => {
          if (orderMode === "estimate") setSelectedIds([]);
        }}
      />
    </div>
  );
}
