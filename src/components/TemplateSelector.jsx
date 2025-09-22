import { useState } from "react";

export default function TemplatePicker({ stopParentClicks = true }) {
  // public/ExcelTemplates/...   (Vite/CRA'de public kökü '/')
  const templates = [
    {
      id: "base",
      label: "Genel (Base) Template",
      href: "/ExcelTemplates/gantt-base-template.xlsx",
    },
    {
      id: "tm",
      label: "Ticari Pazarlama (TP) Template",
      href: "/ExcelTemplates/gantt-tp-template.xlsx",
    },
    {
      id: "hr",
      label: "İK (HR) Template",
      href: "/ExcelTemplates/gantt-hr-template.xlsx",
    },
    {
      id: "sales",
      label: "Satış Template",
      href: "/ExcelTemplates/gantt-sales-template.xlsx",
    },
    {
        id: "it",
        label: "BT Template",
        href: "/ExcelTemplates/gantt-IT-Template.xlsx",
      }
  ];

  const [pick, setPick] = useState(templates[0].id);
  const active = templates.find((t) => t.id === pick) ?? templates[0];

  // Üst kapsayıcının onClick'ini tetiklemeyi engelleyecek ortak props
  const stopProps = stopParentClicks
    ? {
        onClick: (e) => e.stopPropagation(),
        onPointerDown: (e) => e.stopPropagation(),
        onKeyDown: (e) => e.stopPropagation(),
      }
    : {};

  return (
    <div className="w-full max-w-3xl" {...stopProps} data-nopicker>
      <div className="flex flex-col md:flex-row gap-2 md:items-center">
        <select
          className="border rounded-md px-3 py-2 text-sm bg-white"
          value={pick}
          onChange={(e) => setPick(e.target.value)}
          aria-label="Template seç"
          {...stopProps}
        >
          {templates.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>

        <a
          href={active.href}
          download
          className="inline-flex items-center justify-center rounded-md bg-indigo-600 text-white px-3 py-2 text-sm hover:bg-indigo-700"
          title={active.label}
          {...stopProps}
        >
          Download Template
        </a>

        <span className="text-xs text-slate-500 md:ml-2">{active.desc}</span>
      </div>
    </div>
  );
}
