"use client";

import { useState } from "react";

export interface FaqItem {
  q: string;
  a: string;
}

export default function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {items.map((item, i) => {
        const isOpen = openIdx === i;
        return (
          <div key={item.q} className="glass-surface overflow-hidden rounded-2xl">
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : i)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="font-serif text-lg font-semibold text-brand-700 sm:text-xl">{item.q}</span>
              <span
                className={`glass-pill grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-brand-700 transition-transform ${
                  isOpen ? "rotate-45 bg-brand-700 text-white" : ""
                }`}
              >
                +
              </span>
            </button>
            {isOpen && (
              <div className="border-t border-white/60 px-5 pb-5 pt-3 text-sm leading-relaxed text-foreground/75">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
