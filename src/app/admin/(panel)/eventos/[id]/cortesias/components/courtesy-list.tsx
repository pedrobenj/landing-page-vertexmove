import { Gift } from "lucide-react"

import { EmptyState, ServerError } from "@/components/feedback"
import { EMPTY_COURTESY_FORM } from "@/lib/utils/courtesy-form-values"
import { isApiError } from "@/server/api/api-error"
import { listCourtesies } from "@/server/api/endpoints/courtesies"
import type { Courtesy } from "@/types/api/courtesy.interface"

import { CourtesyCard } from "./courtesy-card"
import { CourtesyFormDialog } from "./courtesy-form-dialog"

interface CourtesyListProps {
  eventId: number
  canManage: boolean
}

/** Códigos de cortesia da corrida (a página já conferiu a sessão; o `adminFetch` exige o token). */
export async function CourtesyList({ eventId, canManage }: CourtesyListProps) {
  let courtesies: Courtesy[]
  try {
    courtesies = await listCourtesies(eventId)
  } catch (error) {
    // Só ApiError vira ServerError: o redirect do adminFetch (sessão expirada) sobe.
    if (!isApiError(error)) throw error
    return <ServerError title="Não foi possível carregar os códigos de cortesia" />
  }

  const newCourtesy = canManage ? <CourtesyFormDialog eventId={eventId} defaultValues={EMPTY_COURTESY_FORM} /> : undefined

  // O botão fica sempre no mesmo lugar (fora do estado vazio): o foco volta para ele ao fechar o diálogo.
  return (
    <div className="flex flex-col gap-4">
      {newCourtesy && <div className="flex justify-end">{newCourtesy}</div>}
      {courtesies.length === 0 ? (
        <EmptyState
          icon={Gift}
          title="Nenhum código de cortesia."
          description={
            canManage
              ? "Crie um código para cada apoiador, com a quantidade de inscrições que ele pode distribuir."
              : undefined
          }
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {courtesies.map((courtesy) => (
            <CourtesyCard key={courtesy.id} eventId={eventId} courtesy={courtesy} canManage={canManage} />
          ))}
        </ul>
      )}
    </div>
  )
}
