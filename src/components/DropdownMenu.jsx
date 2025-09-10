import { useCallback, useEffect, useRef, useState } from "react";


export default function DropdownMenu({
  items = [],
  align = "right", // "left" | "right"
  buttonChildren = "•••",
  buttonClassName = "",
  disabled = false,
  onOpenChange,
}) {
  const [open, setOpen] = useState(false);
  const btnRef = useRef(null);
  const menuRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const close = useCallback(() => {
    setOpen(false);
    setActiveIndex(0);
    onOpenChange?.(false);
  }, [onOpenChange]);

  const toggle = useCallback((e) => {
    e?.stopPropagation?.(); // satırın onClick'ini tetikleme
    setOpen((o) => {
      onOpenChange?.(!o);
      return !o;
    });
  }, [onOpenChange]);

  // dışarı tıklama + klavye
  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (
        !menuRef.current?.contains(e.target) &&
        !btnRef.current?.contains(e.target)
      ) {
        close();
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(items.length - 1, i + 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
      }
      if (e.key === "Enter") {
        e.preventDefault();
        items[activeIndex]?.onClick?.();
        close();
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, items, activeIndex]);

  return (
    <div className="relative inline-block text-left">
      <button
        type="button"
        ref={btnRef}
        onClick={toggle}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        className={[
          "rounded-lg px-2.5 py-1.5 text-slate-500 hover:text-slate-700",
          "focus:outline-none focus:ring-2 focus:ring-indigo-500/60",
          disabled ? "opacity-50 cursor-not-allowed" : "",
          buttonClassName,
        ].join(" ")}
        title="Diğer"
      >
        {buttonChildren}
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          aria-orientation="vertical"
          className={[
            "absolute z-50 mt-2 w-64 origin-top",
            align === "right" ? "right-0" : "left-0",
            "rounded-2xl border border-slate-200 bg-white shadow-lg ring-1 ring-black/5 p-1.5",
          ].join(" ")}
          onClick={(e) => e.stopPropagation()} // menü içi tıklamalar satırı tetiklemesin
        >
          {items.map((it, idx) => (
            <button
              key={idx}
              role="menuitem"
              onClick={() => {
                it.onClick?.();
                close();
              }}
              onMouseEnter={() => setActiveIndex(idx)}
              className={[
                "w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition",
                idx === activeIndex ? "bg-slate-100" : "hover:bg-slate-50",
                it.danger ? "text-red-600 hover:text-red-700" : "text-slate-700",
              ].join(" ")}
            >
              {it.icon && <span className="shrink-0">{it.icon}</span>}
              <span className="truncate">{it.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
