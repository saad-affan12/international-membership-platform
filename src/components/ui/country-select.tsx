"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { FlagIcon } from "@/components/ui/flag-icons";
import { INTERNATIONAL_COUNTRIES } from "@/data/currencies";
import { cn } from "@/lib/utils";

export function CountrySelect({
  value,
  onChange,
  id,
}: {
  value: string;
  onChange: (code: string) => void;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const selected =
    INTERNATIONAL_COUNTRIES.find((c) => c.code === value) ?? INTERNATIONAL_COUNTRIES[0];

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-[#d2dae4] bg-white px-3 text-sm text-[#0a2540] transition-colors hover:border-[#94a3b8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066ff]/20 focus-visible:border-[#0066ff] cursor-pointer"
      >
        <span className="flex items-center gap-2.5 truncate">
          <FlagIcon countryCode={selected.code} className="h-4 w-5.5" />
          <span className="font-medium truncate">{selected.name}</span>
          <span className="font-mono text-xs text-[#64748b]">({selected.code})</span>
        </span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-[#64748b] transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute z-40 mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-[#e2e8f0] bg-white p-1.5 shadow-xl"
        >
          {INTERNATIONAL_COUNTRIES.map((country) => {
            const isSelected = country.code === selected.code;
            return (
              <li key={country.code}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(country.code);
                    setOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors cursor-pointer",
                    isSelected
                      ? "bg-[#eff6ff] text-[#0066ff] font-semibold"
                      : "text-[#0a2540] hover:bg-[#f6f9fc]"
                  )}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <FlagIcon countryCode={country.code} className="h-4 w-5.5" />
                    <span className="truncate">{country.name}</span>
                  </span>
                  <span className="flex items-center gap-1.5 shrink-0 font-mono text-xs text-[#64748b]">
                    {country.dial}
                    {isSelected && <Check className="h-3.5 w-3.5 text-[#0066ff]" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
