/**
 * Formats user input into Belarusian phone format: +375 (XX) XXX-XX-XX.
 * Gracefully handles local inputs starting with 80..., 29/33/44/25..., or 375...
 */
export function formatBelarusPhone(rawValue: string): string {
  const digitsOnly = rawValue.replace(/\D/g, "");
  if (!digitsOnly) return "";

  let local = digitsOnly;
  if (local.startsWith("375")) {
    local = local.slice(3);
  } else if (local.startsWith("80") && local.length > 2) {
    local = local.slice(2);
  } else if (local === "3" || local === "37") {
    return `+${local}`;
  }

  local = local.slice(0, 9);

  let formatted = "+375";
  if (local.length > 0) {
    formatted += ` (${local.slice(0, 2)}`;
  }
  if (local.length >= 2) {
    formatted += ")";
  }
  if (local.length > 2) {
    formatted += ` ${local.slice(2, 5)}`;
  }
  if (local.length > 5) {
    formatted += `-${local.slice(5, 7)}`;
  }
  if (local.length > 7) {
    formatted += `-${local.slice(7, 9)}`;
  }

  return formatted;
}
