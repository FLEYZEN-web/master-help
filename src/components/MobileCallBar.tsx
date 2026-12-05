"use client";

import { useState } from "react";
import { Phone, Send } from "lucide-react";
import type { SiteSettings } from "@/types";
import { OrderModal } from "@/components/OrderModal";

export function MobileCallBar({ settings }: { settings: SiteSettings }) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-[#E4E1D9] bg-white/95 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(23,26,31,0.06)] backdrop-blur-md md:hidden">
        <a
          href={`tel:${settings.phonePrimaryRaw}`}
          className="btn-tactile flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#171A1F] px-3 text-sm font-medium text-white hover:bg-[#2A2E37] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]"
        >
          <Phone className="h-4 w-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
          <span>Позвонить</span>
        </a>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="btn-tactile flex h-11 flex-[1.2] items-center justify-center gap-1.5 rounded-xl bg-[#C24614] px-3 text-sm font-medium text-white hover:bg-[#A63A0F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]"
        >
          <span>Вызвать мастера</span>
        </button>
        {settings.telegramContactUrl && (
          <a
            href={settings.telegramContactUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Написать в Telegram"
            className="btn-tactile flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E4E1D9] bg-[#FAF9F6] text-[#229ED9] hover:border-[#229ED9]/40 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614]"
          >
            <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </a>
        )}
      </div>
      <OrderModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        settings={settings}
      />
    </>
  );
}
