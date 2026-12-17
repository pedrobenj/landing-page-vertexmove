"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { CreditCard, Download, ExternalLink } from "lucide-react"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import {
  downloadRegistrationReceiptAction,
  getRegistrationReceiptAction,
  startReceiptCheckoutAction,
} from "@/app/actions/registrations"
import { MaskedTextField } from "@/app/(public)/corridas/[slug]/inscricao/components/masked-text-field"
import { Button } from "@/components/ui/button"
import { REGISTRATION_STATUS } from "@/enums/registration-status.enum"
import { useCheckoutTab, usePayingInOtherTab } from "@/hooks/use-checkout-tab"
import { downloadBase64File, formatDateInput } from "@/lib/utils"
import { receiptVerificationSchema, type ReceiptVerificationInput } from "@/lib/validations/receipt.schema"
import type { RegistrationReceiptView } from "@/types/api/registration-receipt.interface"

import { RegistrationReceiptDetails } from "./registration-receipt-details"

interface RegistrationReceiptPanelProps {
  referencia: string
  /** Avisa o diálogo que há envio em andamento (não fecha no meio). */
  onBusyChange: (busy: boolean) => void
}

/** Intervalo mínimo entre as buscas ao voltar para a aba. */
const REFRESH_INTERVAL_MS = 15_000
const NETWORK_ERROR = "Verifique sua conexão e tente de novo."

/**
 * Passo 1: o atleta confirma a data de nascimento. Passo 2: vê os dados e baixa o comprovante em PDF.
 * O nascimento fica só no estado deste painel (nunca em URL ou storage) e some ao fechar o diálogo.
 */
export function RegistrationReceiptPanel({ referencia, onBusyChange }: RegistrationReceiptPanelProps) {
  const [receipt, setReceipt] = useState<RegistrationReceiptView | null>(null)
  const [birthDate, setBirthDate] = useState("")
  const form = useForm<ReceiptVerificationInput>({
    resolver: zodResolver(receiptVerificationSchema),
    defaultValues: { dataNascimento: "" },
  })

  const verify = useMutation({
    mutationFn: getRegistrationReceiptAction,
    gcTime: 0,
    onSuccess: (response, variables) => {
      if (response.status === 200 && response.data) {
        setReceipt(response.data)
        setBirthDate(variables.dataNascimento)
        return
      }
      form.setError("dataNascimento", { type: "server", message: response.error ?? NETWORK_ERROR }, { shouldFocus: true })
    },
    onError: () => toast.error("Não foi possível abrir a inscrição", { description: NETWORK_ERROR }),
  })

  const download = useMutation({
    mutationFn: downloadRegistrationReceiptAction,
    gcTime: 0,
    onSuccess: (response) => {
      if (response.status === 200 && response.data) {
        downloadBase64File(response.data.base64, response.data.fileName, "application/pdf")
        toast.success("Comprovante baixado")
        return
      }
      toast.error(response.title ?? "Não foi possível gerar o comprovante", { description: response.error })
    },
    onError: () => toast.error("Não foi possível gerar o comprovante", { description: NETWORK_ERROR }),
  })

  const { start, isOpening: isPaying } = useCheckoutTab()
  const code = receipt?.codigo ?? ""
  const payingInOtherTab = usePayingInOtherTab(code, receipt !== null && receipt.status !== REGISTRATION_STATUS.PENDING)

  // Voltou para esta aba depois de pagar na outra: busca o status de novo. Sem polling: este aparelho pode não ter
  // o acesso da inscrição, e a consulta por referência tem limite baixo de tentativas no backend.
  useEffect(() => {
    if (!payingInOtherTab) return
    let lastCheck = 0
    async function refresh() {
      if (document.visibilityState !== "visible" || Date.now() - lastCheck < REFRESH_INTERVAL_MS) return
      lastCheck = Date.now()
      const response = await getRegistrationReceiptAction({ referencia, dataNascimento: birthDate }).catch(() => null)
      if (response?.data) setReceipt(response.data)
    }
    window.addEventListener("focus", refresh)
    document.addEventListener("visibilitychange", refresh)
    return () => {
      window.removeEventListener("focus", refresh)
      document.removeEventListener("visibilitychange", refresh)
    }
  }, [payingInOtherTab, referencia, birthDate])

  const isBusy = verify.isPending || download.isPending || isPaying
  useEffect(() => onBusyChange(isBusy), [isBusy, onBusyChange])

  if (receipt) {
    return (
      <div className="flex flex-col gap-6">
        <RegistrationReceiptDetails receipt={receipt} />
        {payingInOtherTab && (
          <p role="status" className="rounded-xl bg-brand-green/10 p-4 text-sm text-brand-navy-deep">
            <strong className="block">Conclua o pagamento na outra aba</strong>
            Depois de pagar, volte para cá: o status da inscrição é atualizado.
          </p>
        )}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-end">
          {receipt.status === REGISTRATION_STATUS.PENDING && (
            <Button
              type="button"
              variant="cta"
              size="lg"
              className="w-full sm:w-auto"
              disabled={isPaying}
              onClick={() => void start({ code, request: () => startReceiptCheckoutAction({ referencia, dataNascimento: birthDate }) })}
            >
              <CreditCard aria-hidden="true" />
              {isPaying ? "Abrindo pagamento..." : payingInOtherTab ? "Abrir o pagamento de novo" : "Pagar agora"}
              {!isPaying && <span className="sr-only"> (abre em nova aba)</span>}
            </Button>
          )}
          {receipt.podeAbrirPagina && (
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
              <Link href={`/inscricao/${receipt.codigo}`}>
                <ExternalLink aria-hidden="true" />
                Abrir página da inscrição
              </Link>
            </Button>
          )}
          <Button
            type="button"
            variant={receipt.status === REGISTRATION_STATUS.PENDING ? "outline" : "cta"}
            size="lg"
            className="w-full sm:w-auto"
            disabled={download.isPending}
            onClick={() => download.mutate({ referencia, dataNascimento: birthDate })}
          >
            <Download aria-hidden="true" />
            {download.isPending ? "Gerando PDF..." : "Baixar comprovante (PDF)"}
          </Button>
        </div>
        {!receipt.podeAbrirPagina && (
          <p className="border-t pt-4 text-sm text-muted-foreground">
            Para abrir a página da inscrição neste aparelho, onde também se pede o estorno, feche esta janela e use
            <strong className="text-foreground"> Receber link de acesso por e-mail</strong>.
          </p>
        )}
      </div>
    )
  }

  return (
    <form method="post"
      noValidate
      aria-label="Confirmar data de nascimento"
      className="flex flex-col gap-4"
      onSubmit={form.handleSubmit((values) => verify.mutate({ referencia, dataNascimento: values.dataNascimento }))}
    >
      <MaskedTextField
        control={form.control}
        name="dataNascimento"
        id={`receipt-birth-date-${referencia}`}
        label="Data de nascimento do atleta"
        placeholder="DD/MM/AAAA"
        inputMode="numeric"
        autoComplete="bday"
        format={formatDateInput}
      />
      <Button type="submit" variant="cta" size="lg" className="w-full sm:w-fit" disabled={verify.isPending}>
        {verify.isPending ? "Verificando..." : "Ver inscrição"}
      </Button>
    </form>
  )
}
