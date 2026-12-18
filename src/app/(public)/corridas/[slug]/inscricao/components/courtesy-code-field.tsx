"use client"

import { Gift, X } from "lucide-react"
import { useId, useState, useTransition } from "react"

import { validateCourtesyAction } from "@/app/actions/registrations"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getCourtesyLabel, isValidCourtesyCode, normalizeCourtesyCode } from "@/lib/utils/courtesy-code"
import type { ValidatedCourtesy } from "@/types/api/courtesy.interface"

interface CourtesyCodeFieldProps {
  eventSlug: string
  applied: ValidatedCourtesy | null
  onApply: (courtesy: ValidatedCourtesy) => void
  onRemove: () => void
  disabled?: boolean
}

/**
 * "Tenho um código de cortesia" (apoiadores e patrocinadores). Confere o código na API antes do envio, para o
 * resumo mostrar o valor certo; a criação da inscrição confere de novo.
 */
export function CourtesyCodeField({ eventSlug, applied, onApply, onRemove, disabled }: CourtesyCodeFieldProps) {
  const id = useId()
  const [isOpen, setIsOpen] = useState(false)
  const [code, setCode] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  if (applied) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-brand-green/40 bg-brand-green/10 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-brand-navy-deep">
          <Gift aria-hidden="true" className="size-4 shrink-0 text-brand-green-text" />
          <span>
            Código <span className="font-mono">{applied.codigo}</span> aplicado · {getCourtesyLabel(applied.descontoPercentual)}
          </span>
        </p>
        <Button type="button" variant="ghost" size="sm" onClick={onRemove} disabled={disabled} className="h-9 px-3">
          <X aria-hidden="true" />
          Remover
        </Button>
      </div>
    )
  }

  if (!isOpen) {
    return (
      <Button type="button" variant="link" className="h-auto w-fit p-0 text-brand-navy" onClick={() => setIsOpen(true)} disabled={disabled}>
        <Gift aria-hidden="true" />
        Tenho um código de cortesia
      </Button>
    )
  }

  function apply() {
    const normalized = normalizeCourtesyCode(code)
    if (!isValidCourtesyCode(normalized)) {
      setError("Confira o código: use só letras, números e hífen.")
      return
    }
    setError(null)
    startTransition(async () => {
      try {
        const response = await validateCourtesyAction(eventSlug, normalized)
        if (response.status === 200 && response.data) {
          onApply(response.data)
          return
        }
        setError(response.error ?? "Não foi possível aplicar o código.")
      } catch {
        setError("Não foi possível conferir o código. Verifique sua conexão e tente de novo.")
      }
    })
  }

  return (
    <div className="flex flex-col gap-2 rounded-2xl border bg-card p-4">
      <Label htmlFor={`${id}-code`}>Código de cortesia</Label>
      <p id={`${id}-hint`} className="text-sm text-muted-foreground">
        Recebeu um código de um apoiador ou patrocinador do Vertex? Digite aqui.
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id={`${id}-code`}
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault()
              apply()
            }
          }}
          maxLength={40}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-describedby={error ? `${id}-error` : `${id}-hint`}
          aria-invalid={error !== null}
          className="font-mono uppercase sm:max-w-xs"
          disabled={disabled || isPending}
        />
        <Button type="button" variant="outline" onClick={apply} disabled={disabled || isPending || code.trim() === ""}>
          {isPending ? "Conferindo..." : "Aplicar"}
        </Button>
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
