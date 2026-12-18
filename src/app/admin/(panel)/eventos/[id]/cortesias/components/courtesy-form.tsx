"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { createCourtesyAction, updateCourtesyAction } from "@/app/actions/admin-courtesies"
import { FormCheckboxField, FormTextField } from "@/components/admin"
import { Button } from "@/components/ui/button"
import { useAdminFormSubmit } from "@/hooks/use-admin-form-submit"
import { courtesyFormSchema, type CourtesyFormData, type CourtesyFormInput } from "@/lib/validations/courtesy.schema"

interface CourtesyFormProps {
  eventId: number
  /** Sem id: cadastro. */
  courtesyId?: number
  /** Já usado: o código e o percentual são o que o apoiador recebeu e não mudam. */
  isUsed: boolean
  defaultValues: CourtesyFormInput
  onSaved: () => void
  /** Envio em andamento (o FormDialog não fecha enquanto `true`). */
  onBusyChange?: (busy: boolean) => void
}

export function CourtesyForm({ eventId, courtesyId, isUsed, defaultValues, onSaved, onBusyChange }: CourtesyFormProps) {
  const form = useForm<CourtesyFormInput, unknown, CourtesyFormData>({
    resolver: zodResolver(courtesyFormSchema),
    defaultValues,
  })
  const { onSubmit, isBusy } = useAdminFormSubmit(form, {
    submit: (values) =>
      courtesyId === undefined ? createCourtesyAction(eventId, values) : updateCourtesyAction(eventId, courtesyId, values),
    defaults: defaultValues,
    errorTitle: "Não foi possível salvar o código de cortesia",
    onSuccess: onSaved,
    onBusyChange,
  })
  const idPrefix = `courtesy-${courtesyId ?? "new"}`

  return (
    <form method="post" onSubmit={onSubmit} noValidate aria-label="Código de cortesia" className="flex flex-col gap-4">
      <fieldset disabled={isBusy} className="flex min-w-0 flex-col gap-4">
        <fieldset disabled={isUsed} className="flex min-w-0 flex-col gap-4">
          <FormTextField
            idPrefix={idPrefix}
            control={form.control}
            name="codigo"
            label="Código"
            description={
              isUsed
                ? "Já usado em inscrições: o código e o percentual não mudam. Para outra condição, crie um código novo."
                : "Letras, números e hífen (3 a 30). É o que o apoiador repassa a quem vai correr."
            }
            placeholder="BRABUS-VIP"
            maxLength={30}
          />
          <FormTextField
            idPrefix={idPrefix}
            control={form.control}
            name="descontoPercentual"
            label="Desconto (%)"
            description="100 = inscrição gratuita, confirmada na hora. Vale sobre o total (inscrição + kit) e não soma com idoso/PCD."
            inputMode="numeric"
            maxLength={3}
          />
        </fieldset>
        <FormTextField idPrefix={idPrefix} control={form.control} name="apoiador" label="Apoiador ou patrocinador" maxLength={120} />
        <FormTextField
          idPrefix={idPrefix}
          control={form.control}
          name="quantidade"
          label="Quantidade de inscrições"
          description="Quantas pessoas podem usar o código. Reduzir não tira a vaga de quem já usou."
          inputMode="numeric"
          placeholder="5"
          maxLength={5}
        />
        <FormTextField
          idPrefix={idPrefix}
          control={form.control}
          name="validoAte"
          label="Válido até (opcional)"
          description="Hora de Fortaleza. Em branco, vale até o fim das inscrições."
          type="datetime-local"
        />
        <FormCheckboxField idPrefix={idPrefix} control={form.control} name="ativo" label="Ativo (aceito na inscrição)" />
      </fieldset>
      <Button type="submit" disabled={isBusy} className="w-full sm:w-fit">
        {isBusy ? "Salvando..." : "Salvar código"}
      </Button>
    </form>
  )
}
