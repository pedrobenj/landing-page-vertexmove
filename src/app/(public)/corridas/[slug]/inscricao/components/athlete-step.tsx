"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Info } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useForm, useWatch } from "react-hook-form"

import { DISCOUNT_TYPE } from "@/enums/discount-type.enum"
import { FieldGroup } from "@/components/ui/field"
import { formatCpfInput, formatDateInput, formatPhoneInput } from "@/lib/utils"
import { isMinorOnDate } from "@/lib/utils/is-minor-on-date"
import { getRegistrationDiscount, isSeniorOnDate, NO_DISCOUNT_SOLD_OUT } from "@/lib/utils/registration-discount"
import { createAthleteStepSchema, type AthleteStepData, type AthleteStepValues } from "@/lib/validations/registration.schema"
import type { DiscountSoldOut } from "@/types/api/event-availability.interface"

import { DiscountOption } from "./discount-option"
import { LegalGuardianConsent } from "./legal-guardian-consent"
import { MaskedTextField } from "./masked-text-field"
import { PCD_REPORT_BUTTON_ID } from "./pcd-report-field"
import { StepActions } from "./step-actions"
import { StepHeading } from "./step-heading"

interface AthleteStepProps {
  /** `dataEvento` (`YYYY-MM-DD`): a idade (e a exigência do responsável legal) é calculada nessa data. */
  eventDate: string
  /** Vagas com desconto da distância escolhida que já acabaram. */
  discountSoldOut?: DiscountSoldOut
  defaultValues: AthleteStepValues | null
  /** A API respondeu `IDENTIDADES_CONFLITANTES`: marca CPF e WhatsApp ao abrir a etapa. */
  identityConflict: boolean
  /** Laudo PCD escolhido (em memória, fora do rascunho salvo). */
  report: File | null
  onReportChange: (report: File | null) => void
  onBack: () => void
  onSubmit: (data: AthleteStepData) => void
}

const EMPTY_ATHLETE: AthleteStepValues = {
  nomeCompleto: "",
  dataNascimento: "",
  cpf: "",
  whatsapp: "",
  email: "",
  responsavelLegal: false,
  pcd: false,
}
const CONFLICT_MESSAGE = "CPF e WhatsApp pertencem a cadastros diferentes. Confira os dois."

/**
 * Etapa 2: dados do atleta, com máscaras. CPF e WhatsApp são opcionais, mas um dos dois é obrigatório.
 * Menor de 18 na data da prova → confirmação do responsável legal (só no formulário, não vai à API).
 * 60+ na data da prova → aviso do desconto de idoso; senão, a opção de se declarar PCD (`pcd`).
 */
export function AthleteStep({
  eventDate,
  discountSoldOut = NO_DISCOUNT_SOLD_OUT,
  defaultValues,
  identityConflict,
  report,
  onReportChange,
  onBack,
  onSubmit,
}: AthleteStepProps) {
  const resolver = useMemo(() => zodResolver(createAthleteStepSchema(eventDate)), [eventDate])
  const form = useForm<AthleteStepValues, unknown, AthleteStepData>({
    resolver,
    // Sem vaga com desconto PCD a opção some: a declaração salva no rascunho não pode ficar marcada e escondida.
    defaultValues: { ...EMPTY_ATHLETE, ...defaultValues, ...(discountSoldOut.pcd && { pcd: false }) },
  })
  const [isReportMissing, setIsReportMissing] = useState(false)
  const birthDate = useWatch({ control: form.control, name: "dataNascimento" })
  const isMinor = isMinorOnDate(birthDate, eventDate)
  const isSenior = isSeniorOnDate(birthDate, eventDate)

  function handleValid(data: AthleteStepData) {
    const needsReport = getRegistrationDiscount(data, eventDate, discountSoldOut).type === DISCOUNT_TYPE.PCD
    if (needsReport && !report) {
      setIsReportMissing(true)
      document.getElementById(PCD_REPORT_BUTTON_ID)?.focus()
      return
    }
    onSubmit(data)
  }

  // O wizard não foca o título quando há conflito: o foco vai direto para o CPF.
  useEffect(() => {
    if (!identityConflict) return
    form.setError("whatsapp", { type: "server", message: CONFLICT_MESSAGE })
    form.setError("cpf", { type: "server", message: CONFLICT_MESSAGE }, { shouldFocus: true })
  }, [identityConflict, form])

  return (
    <form method="post" onSubmit={(formEvent) => form.handleSubmit(handleValid)(formEvent)} noValidate className="flex flex-col gap-8">
      <StepHeading title="Seus dados" description="Os dados do atleta que vai correr." />

      <FieldGroup>
        <MaskedTextField control={form.control} name="nomeCompleto" id="athlete-name" label="Nome completo" autoComplete="name" />
        <MaskedTextField
          control={form.control}
          name="dataNascimento"
          id="athlete-birth-date"
          label="Data de nascimento"
          placeholder="DD/MM/AAAA"
          inputMode="numeric"
          autoComplete="bday"
          format={formatDateInput}
        />

        {isMinor && <LegalGuardianConsent control={form.control} />}

        <DiscountOption
          control={form.control}
          isSenior={isSenior}
          soldOut={discountSoldOut}
          report={report}
          onReportChange={onReportChange}
          isReportMissing={isReportMissing}
        />

        <p className="flex gap-2 rounded-xl bg-brand-green/10 p-4 text-sm text-brand-navy-deep">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-green-text" />
          <span>
            Informe o CPF ou o WhatsApp — <strong>recomendamos informar os dois</strong>: eles servem para consultar a
            sua inscrição depois, sem login.
          </span>
        </p>

        <div className="grid gap-5 sm:grid-cols-2">
          <MaskedTextField
            control={form.control}
            name="cpf"
            id="athlete-cpf"
            label="CPF"
            placeholder="000.000.000-00"
            inputMode="numeric"
            format={formatCpfInput}
          />
          <MaskedTextField
            control={form.control}
            name="whatsapp"
            id="athlete-whatsapp"
            label="WhatsApp"
            placeholder="(85) 90000-0000"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            format={formatPhoneInput}
          />
        </div>

        <MaskedTextField
          control={form.control}
          name="email"
          id="athlete-email"
          label="E-mail"
          hint="Obrigatório se você não informar o WhatsApp: é por ele que enviamos a confirmação."
          type="email"
          autoComplete="email"
        />
      </FieldGroup>

      <StepActions onBack={onBack} />
    </form>
  )
}
