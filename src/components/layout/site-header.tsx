import Link from "next/link"
import { Suspense } from "react"

import { VertexLogo } from "@/components/brand"

import { CartButton } from "./cart-button"
import { SiteNavSheet } from "./site-nav-sheet"
import { SiteNavSheetFallback } from "./site-nav-sheet-fallback"

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-brand-navy-deep text-white shadow-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <Link
          href="/"
          aria-label="Vertex Grupo de Corrida — início"
          className="flex items-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
        >
          <VertexLogo variant="white" priority />
        </Link>

        <div className="flex items-center gap-1">
          <CartButton />
          <Suspense fallback={<SiteNavSheetFallback />}>
            <SiteNavSheet />
          </Suspense>
        </div>
      </div>
    </header>
  )
}
