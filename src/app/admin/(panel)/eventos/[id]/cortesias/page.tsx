import type { Metadata } from "next"
import { connection } from "next/server"
import { Suspense } from "react"

import { AdminEventSubpageHeader, AdminPageBody, AdminPageError, ReadOnlyNotice } from "@/components/admin"
import { canManageEvents } from "@/lib/utils/admin-permissions"
import { getAdminEventPageTitle, loadAdminEventPage } from "@/server/api/load-admin-event-page"

import { CourtesyList, CourtesyListSkeleton } from "./components"

/** Bloqueante até ler a corrida: 404 real para id inválido ou inexistente. */
export const instant = false

const TITLE = "Cortesias"

export async function generateMetadata({ params }: PageProps<"/admin/eventos/[id]/cortesias">): Promise<Metadata> {
  return { title: await getAdminEventPageTitle((await params).id, TITLE) }
}

export default async function AdminCourtesiesPage({ params }: PageProps<"/admin/eventos/[id]/cortesias">) {
  await connection()
  const data = await loadAdminEventPage((await params).id)
  if ("error" in data) {
    return <AdminPageError eyebrow="Corrida" title={TITLE} message="Não foi possível carregar a corrida" />
  }

  const { admin, event } = data
  const canManage = canManageEvents(admin.papel)

  return (
    <>
      <AdminEventSubpageHeader
        event={event}
        title={TITLE}
        description="Códigos para apoiadores e patrocinadores. O atleta se inscreve pelo site com os próprios dados e digita o código; com 100%, a inscrição é confirmada sem pagamento."
      />
      <AdminPageBody>
        {!canManage && <ReadOnlyNotice />}
        <Suspense fallback={<CourtesyListSkeleton />}>
          <CourtesyList eventId={event.id} canManage={canManage} />
        </Suspense>
      </AdminPageBody>
    </>
  )
}
