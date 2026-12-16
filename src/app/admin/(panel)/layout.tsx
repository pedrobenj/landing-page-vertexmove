import Link from "next/link"
import { Suspense } from "react"

import { VertexLogo } from "@/components/brand"

import { AdminNav, AdminNavGate, AdminUserBadge, AdminUserBadgeSkeleton, LogoutButton } from "./components"

/**
 * Painel do admin. O `proxy.ts` só renova a sessão; a autorização fica na camada de dados: cada página,
 * componente ou action que lê/altera dados chama `requireAdminSession()` (o layout não protege as páginas,
 * que renderizam em paralelo).
 */
export default function AdminPanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <header className="sticky top-0 z-40 bg-brand-navy-deep text-white shadow-sm">
        {/* Mobile: logo e usuário na 1ª linha, menu rolável na 2ª. Desktop: tudo numa linha. */}
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link
            href="/admin"
            aria-label="Painel do admin"
            className="flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green"
          >
            <VertexLogo variant="white" priority />
            <span className="hidden text-xs font-bold tracking-[0.2em] text-brand-green uppercase lg:inline">Admin</span>
          </Link>

          <div className="order-last w-full md:order-none md:w-auto md:flex-1">
            {/* Sem sessão resolvida ainda, o menu normal; com senha temporária, some (AdminNavGate). */}
            <Suspense fallback={<AdminNav />}>
              <AdminNavGate />
            </Suspense>
          </div>

          <div className="ml-auto flex items-center gap-2 md:ml-0">
            <Suspense fallback={<AdminUserBadgeSkeleton />}>
              <AdminUserBadge />
            </Suspense>
            <LogoutButton />
          </div>
        </div>
      </header>
      {/* Cada página abre com o `AdminPageHero` (largura total) e o conteúdo vem no `AdminPageBody`. */}
      <main className="flex w-full flex-1 flex-col bg-slate-50">{children}</main>
    </>
  )
}
