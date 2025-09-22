// basit, erişilebilir switch
export default function Switch({
    checked,
    onChange,
  }: {
    checked: boolean;
    onChange: (next: boolean) => void;
    label?: string;
  }) {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onChange(!checked);
          }
        }}
        className={[
          "inline-flex items-center rounded-full transition-colors",
          "h-6 w-11 px-0.5",
          checked ? "bg-indigo-600" : "bg-slate-300",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60",
        ].join(" ")}
      >
        <span
          className={[
            "inline-block h-5 w-5 rounded-full bg-white shadow transform transition-transform",
            checked ? "translate-x-5" : "translate-x-0",
          ].join(" ")}
        />
        {/* Görsel label'ı sağda gösterelim */}
        
      </button>
    );
  }

  