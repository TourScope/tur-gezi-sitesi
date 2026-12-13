"use client";

import Link from "next/link";
import { useState } from "react";
import type { MenuOgesi } from "@/lib/site";
import { IC_KUTU } from "@/components/ui/kart";

/** Telefonda ve tablette üst menü: düğmeye basınca açılır, bir bağlantıya basınca kapanır. */
export function MobilMenu({ ogeler }: { ogeler: readonly MenuOgesi[] }) {
  const [acik, setAcik] = useState(false);

  return (
    <div className="relative lg:hidden">
      <button
        type="button"
        aria-expanded={acik}
        aria-controls="mobil-menu"
        onClick={() => setAcik((deger) => !deger)}
        className="rounded-lg border border-line bg-surface px-3 py-2 text-sm font-semibold text-ink"
      >
        {acik ? "Kapat" : "Menü"}
      </button>
      {acik && (
        <nav
          id="mobil-menu"
          aria-label="Mobil menü"
          className={`${IC_KUTU} absolute right-0 z-40 mt-2 w-60 p-2 shadow-lg`}
        >
          <ul>
            {ogeler.map((oge) => (
              <li key={oge.href}>
                <Link
                  href={oge.href}
                  onClick={() => setAcik(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-ink hover:bg-paper"
                >
                  {oge.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
