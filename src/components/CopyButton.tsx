"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyButtonProps {
  value: string;
  label?: string;
}

export function CopyButton({ value, label = "Скопировать" }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for older Safari contexts
      const textarea = document.createElement("textarea");
      textarea.value = value;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`${label}: ${value}`}
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C24614] ${
        copied
          ? "border-emerald-200 bg-emerald-50 text-emerald-800"
          : "border-[#E4E1D9] bg-[#FAF9F6] text-[#525965] hover:border-[#C24614]/40 hover:bg-white hover:text-[#171A1F]"
      }`}
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-emerald-700" strokeWidth={2} aria-hidden="true" />
          <span aria-live="polite">Скопировано</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" strokeWidth={1.5} aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
