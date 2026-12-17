"use client"

import { BadgePercent } from "lucide-react"
import { type Control, useWatch } from "react-hook-form"

import { DISCOUNT_TYPE } from "@/enums/discount-type.enum"
import { DISCOUNT_PERCENT, getDiscountDocument, SENIOR_AGE_YEARS } from "@/lib/utils/registration-discount"
import type { AthleteStepData, AthleteStepValues } from "@/lib/validations/registration.schema"
import type { DiscountSoldOut } from "@/types/api/event-availability.interface"

import { DiscountSoldOutNotice } from "./discount-sold-out-notice"
import { PcdReportField } from "./pcd-report-field"
import { TermsCheckboxField } from "./terms-checkbox-field"

interface DiscountOptionProps {
  control: Control<AthleteStepValues, unknown, AthleteStepData>
  /** 60+ na data da prova: o desconto de idoso é automático (o backend confere pela data de nascimento). */
  isSenior: boolean
  soldOut: DiscountSoldOut
  /** Laudo ou carteira PcD: obrigatório com a opção PCD marcada. */
  report: File | null
  onReportChange: (report: File | null) => void
  isReportMissing: boolean
}

/**
 * Desconto de 50% sobre o total (inscrição + kit). Idoso: aviso automático. Demais: opção de se declarar
 * pessoa com deficiência, com o laudo anexado. O documento é conferido na retirada do kit; sem ele, paga-se a diferença. Com as vagas
 * com desconto esgotadas, só o aviso do valor integral. Acompanhante de PCD paga o valor integral.
 */
export function DiscountOption({ control, isSenior, soldOut, report, onReportChange, isReportMissing }: DiscountOptionProps) {
  const isPcd = useWatch({ control, name: "pcd" }) === true

  if (isSenior && !soldOut.idoso) {
    return (
      <p role="status" className="flex gap-2 rounded-xl bg-brand-green/10 p-4 text-sm text-brand-navy-deep">
        <BadgePercent aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-green-text" />
        <span>
          <strong className="block">
            {DISCOUNT_PERCENT}% de desconto no valor total (pessoa idosa, {SENIOR_AGE_YEARS}+)
          </strong>
          Aplicado automaticamente pela data de nascimento. Na retirada do kit, apresente{" "}
          {getDiscountDocument(DISCOUNT_TYPE.SENIOR)}. O desconto vale para a inscrição e o kit.
        </span>
      </p>
    )
  }

  // Idoso sem vaga com desconto ainda pode usar a de PCD, se for o caso.
  return (
    <div className="flex flex-col gap-4">
      {isSenior && <DiscountSoldOutNotice group={`pessoas idosas (${SENIOR_AGE_YEARS}+)`} />}
      {!isSenior && soldOut.pcd && <DiscountSoldOutNotice group="pessoas com deficiência (PCD)" />}
      {!soldOut.pcd && (
        <TermsCheckboxField control={control} name="pcd" id="athlete-pcd">
          <span className="flex flex-col gap-1">
            <strong>Sou pessoa com deficiência (PCD): {DISCOUNT_PERCENT}% de desconto no valor total</strong>
            <span className="text-muted-foreground">
              Anexe o laudo ou a carteira PcD e leve o documento original na retirada do kit. Sem ele, o kit só é
              entregue com o pagamento da diferença. O desconto vale para a inscrição e o kit.
            </span>
          </span>
        </TermsCheckboxField>
      )}
      {!soldOut.pcd && isPcd && <PcdReportField report={report} onChange={onReportChange} isMissing={isReportMissing} />}
    </div>
  )
}
