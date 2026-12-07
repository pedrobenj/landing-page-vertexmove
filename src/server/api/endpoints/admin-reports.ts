import "server-only"

import type { ApiRegistrationReport, ApiStoreReport } from "@/types/api/admin-report.interface"

import { adminFetch } from "../admin-fetch"
import { requireAdminSession } from "../require-admin-session"
import { isStoreEnabled } from "./store"

// Números do painel (Bearer, `AdminAuthGuard`). Sem cache: mudam a cada inscrição e pagamento.

/** `GET /admin/relatorios/inscricoes` — por prova publicada e o total. */
export async function getRegistrationReport(): Promise<ApiRegistrationReport> {
  await requireAdminSession()
  return adminFetch("/admin/relatorios/inscricoes")
}

/** `GET /admin/loja/relatorio`. `null` com a loja desligada (`STORE_ENABLED=false`). */
export async function getStoreReport(): Promise<ApiStoreReport | null> {
  await requireAdminSession()
  if (!isStoreEnabled()) return null
  return adminFetch("/admin/loja/relatorio")
}
