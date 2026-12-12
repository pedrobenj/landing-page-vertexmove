"use client"

import { type Control, useWatch } from "react-hook-form"

import { formatDateInput, formatRegistrationCodeInput } from "@/lib/utils"
import { DISCOUNT_TYPE } from "@/enums/discount-type.enum"
import { DISCOUNT_PERCENT, getDiscountDocument } from "@/lib/utils/registration-discount"
import type { AthleteStepData, AthleteStepValues } from "@/lib/validations/registration.schema"

import { MaskedTextField } from "./masked-text-field"
import { TermsCheckboxField } from "./terms-checkbox-field"

interface PcdCompanionOptionProps {
  control: Control<AthleteStepValues, unknown, AthleteStepData>
}

/**
 * Acompanhante de pessoa com deficiência (Lei nº 12.933/2013): 50% na inscrição, vinculado à inscrição PCD da
 * mesma corrida. Pede o código dessa inscrição e o nascimento da pessoa acompanhada (o backend confere os dois;
 * um acompanhante por inscrição PCD).
 */
export function PcdCompanionOption({ control }: PcdCompanionOptionProps) {
  const checked = useWatch({ control, name: "acompanhantePcd" }) === true

  return (
    <div className="flex flex-col gap-4">
      <TermsCheckboxField control={control} name="acompanhantePcd" id="athlete-pcd-companion">
        <span className="flex flex-col gap-1">
          <strong>Sou acompanhante de uma pessoa com deficiência: {DISCOUNT_PERCENT}% de desconto na inscrição</strong>
          <span className="text-muted-foreground">
            Para quem corre junto como guia ou acompanhante. A pessoa com deficiência precisa se inscrever antes (como
            PCD) e te passar o código da inscrição dela. Um acompanhante por inscrição PCD.
          </span>
        </span>
      </TermsCheckboxField>

      {checked && (
        <div className="grid gap-5 rounded-2xl bg-muted/50 p-4 sm:grid-cols-2">
          <MaskedTextField
            control={control}
            name="acompanhaCodigo"
            id="athlete-pcd-companion-code"
            label="Código da inscrição da pessoa com deficiência"
            placeholder="VX-2026-00000000"
            inputMode="numeric"
            autoComplete="off"
            format={formatRegistrationCodeInput}
          />
          <MaskedTextField
            control={control}
            name="acompanhaNascimento"
            id="athlete-pcd-companion-birth-date"
            label="Data de nascimento dela"
            placeholder="DD/MM/AAAA"
            inputMode="numeric"
            autoComplete="off"
            format={formatDateInput}
          />
          <p className="text-sm text-muted-foreground sm:col-span-2">
            Na retirada do kit, leve {getDiscountDocument(DISCOUNT_TYPE.PCD_COMPANION)}. Sem isso, o kit só é entregue
            com o pagamento da diferença. O desconto não vale para o kit.
          </p>
        </div>
      )}
    </div>
  )
}
