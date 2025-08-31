// basit yardımcılar
export function formatDate(iso) {
    if (!iso) return "";
    return new Date(iso).toLocaleString([], {
      year: "numeric",
      month: "short",
      day: "2-digit",
    });
  }