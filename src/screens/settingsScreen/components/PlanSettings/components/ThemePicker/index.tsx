import { Check } from "lucide-react";
import { useState } from "react";
import { APP_THEMES, getStoredTheme, saveTheme } from "../../../../../../utils/theme";

export function ThemePicker() {
  const [theme, setTheme] = useState(getStoredTheme);

  return (
    <div className="flex flex-wrap gap-3">
      {APP_THEMES.map((option) => (
        <button
          key={option.id}
          type="button"
          onClick={() => {
            saveTheme(option.id);
            setTheme(option.id);
          }}
          className={`flex h-11 items-center gap-3 rounded-lg border px-4 text-sm font-semibold transition ${theme === option.id ? "border-white/40 bg-white/[0.06] text-white" : "border-white/10 text-neutral-400 hover:border-white/25 hover:text-white"}`}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full" style={{ backgroundColor: option.color }}>
            {theme === option.id && <Check size={12} className="text-black" />}
          </span>
          {option.label}
        </button>
      ))}
    </div>
  );
}
