import { Check } from "lucide-react";
import type { HorizonCheckboxProps } from "./types";

export function HorizonCheckbox({ className = "", ...props }: HorizonCheckboxProps) {
  return (
    <span className={`relative inline-flex h-5 w-5 shrink-0 ${className}`}>
      <input
        type="checkbox"
        {...props}
        className="peer absolute inset-0 h-full w-full cursor-pointer appearance-none rounded-md border border-white/20 bg-[#0c0c0e] transition checked:border-noir-gold checked:bg-noir-gold hover:border-noir-gold/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-noir-gold/40 disabled:cursor-not-allowed disabled:opacity-50"
      />
      <Check size={13} strokeWidth={3.2} className="pointer-events-none absolute inset-0 m-auto text-black opacity-0 transition peer-checked:opacity-100" />
    </span>
  );
}
