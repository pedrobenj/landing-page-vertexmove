"use client"

import { FileCheck2, Loader2, Paperclip, Trash2 } from "lucide-react"
import { type ChangeEvent, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/field"
import { PCD_REPORT_ACCEPT, PCD_REPORT_INVALID_MESSAGE } from "@/lib/utils/pcd-report"
import { preparePcdReport } from "@/lib/utils/prepare-pcd-report"

interface PcdReportFieldProps {
  /** Arquivo já escolhido. Fica só em memória: recarregar a página pede de novo. */
  report: File | null
  onChange: (report: File | null) => void
  /** Faltou anexar (marcado ao tentar continuar). */
  isMissing: boolean
}

const ERROR_ID = "pcd-report-error"
export const PCD_REPORT_BUTTON_ID = "pcd-report-button"

/**
 * Laudo ou carteira PcD, obrigatório para o desconto PCD. É dado de saúde: o texto diz, junto do botão, para que
 * serve e quando é apagado (consentimento específico e destacado, LGPD art. 11).
 */
export function PcdReportField({ report, onChange, isMissing }: PcdReportFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isPreparing, setIsPreparing] = useState(false)
  const [isRefused, setIsRefused] = useState(false)
  const error = isRefused ? PCD_REPORT_INVALID_MESSAGE : isMissing && !report ? "Anexe o laudo ou a carteira PcD para ter o desconto" : null

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    // Limpa para poder escolher o mesmo arquivo de novo.
    event.target.value = ""
    if (!file) return
    setIsPreparing(true)
    try {
      const prepared = await preparePcdReport(file).catch(() => null)
      setIsRefused(prepared === null)
      if (prepared) onChange(prepared)
    } finally {
      setIsPreparing(false)
    }
  }

  return (
    <div role="group" aria-labelledby="pcd-report-title" className="flex flex-col gap-3 rounded-2xl bg-muted/50 p-4 text-sm">
      <p id="pcd-report-title" className="font-semibold text-foreground">
        Laudo médico ou carteira PcD (obrigatório)
      </p>
      <input
        ref={inputRef}
        type="file"
        accept={PCD_REPORT_ACCEPT}
        onChange={handleFile}
        disabled={isPreparing}
        aria-label="Escolher o laudo ou a carteira PcD"
        className="hidden"
      />
      {report && (
        <p role="status" className="flex items-center gap-2 font-medium text-brand-green-text">
          <FileCheck2 aria-hidden="true" className="size-4 shrink-0" />
          {report.type === "application/pdf" ? "PDF anexado" : "Foto anexada"}
        </p>
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          id={PCD_REPORT_BUTTON_ID}
          type="button"
          variant="outline"
          size="lg"
          disabled={isPreparing}
          onClick={() => inputRef.current?.click()}
          aria-describedby={error ? ERROR_ID : undefined}
          className="w-full bg-background sm:w-fit"
        >
          {isPreparing ? <Loader2 aria-hidden="true" className="animate-spin" /> : <Paperclip aria-hidden="true" />}
          {isPreparing ? "Preparando..." : report ? "Trocar arquivo" : "Anexar arquivo"}
        </Button>
        {report && (
          <Button type="button" variant="ghost" size="lg" disabled={isPreparing} onClick={() => onChange(null)} className="w-full sm:w-fit">
            <Trash2 aria-hidden="true" /> Remover
          </Button>
        )}
      </div>
      <FieldError id={ERROR_ID} errors={error ? [{ message: error }] : undefined} />
      <p className="text-muted-foreground">PDF ou foto, até 2,5 MB. Dá para tirar a foto na hora pelo celular.</p>
      <p className="text-foreground">
        <strong>É um dado de saúde.</strong> Ao anexar, você autoriza o Vertex a guardar este documento só para conferir
        o desconto. Ele fica protegido, só a organização vê, e é apagado 30 dias depois da prova.
      </p>
    </div>
  )
}
