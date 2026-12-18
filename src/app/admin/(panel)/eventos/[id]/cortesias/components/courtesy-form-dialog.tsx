"use client"

import { Pencil, Plus } from "lucide-react"

import { FormDialog } from "@/components/admin"
import type { CourtesyFormInput } from "@/lib/validations/courtesy.schema"

import { CourtesyForm } from "./courtesy-form"

interface CourtesyFormDialogProps {
  eventId: number
  /** Com código: edição (`used` trava código e percentual); sem: "Novo código". */
  courtesy?: { id: number; codigo: string; used: boolean }
  defaultValues: CourtesyFormInput
}

export function CourtesyFormDialog({ eventId, courtesy, defaultValues }: CourtesyFormDialogProps) {
  return (
    <FormDialog
      title={courtesy ? `Editar ${courtesy.codigo}` : "Novo código de cortesia"}
      variant={courtesy ? "outline" : "default"}
      size={courtesy ? "sm" : "default"}
      triggerAriaLabel={courtesy ? `Editar código ${courtesy.codigo}` : undefined}
      triggerLabel={
        courtesy ? (
          <>
            <Pencil aria-hidden="true" /> Editar
          </>
        ) : (
          <>
            <Plus aria-hidden="true" /> Novo código
          </>
        )
      }
    >
      {({ close, setBusy }) => (
        <CourtesyForm
          eventId={eventId}
          courtesyId={courtesy?.id}
          isUsed={courtesy?.used ?? false}
          defaultValues={defaultValues}
          onSaved={close}
          onBusyChange={setBusy}
        />
      )}
    </FormDialog>
  )
}
