"use client"

import { ArrowLeft, Info } from "lucide-react"
import { useRouter } from "next/navigation"
import { useMemo, useRef, useState, useTransition } from "react"
import { toast } from "sonner"

import { createRegistrationAction } from "@/app/actions/registrations"
import { Button } from "@/components/ui/button"
import { DISCOUNT_TYPE } from "@/enums/discount-type.enum"
import { API_ERROR_CODE } from "@/enums/api-error-code.enum"
import { REGISTRATION_STEP } from "@/enums/registration-step.enum"
import { formatCurrency, maskCpf, maskEmail, maskPhone, toCreateRegistrationInput } from "@/lib/utils"
import { getCourtesyDiscountCents, getCourtesyLabel } from "@/lib/utils/courtesy-code"
import {
  DISCOUNT_PERCENT,
  getDiscountCents,
  getDiscountDocument,
  getDiscountLabel,
  getDiscountShortLabel,
  getRegistrationDiscount,
} from "@/lib/utils/registration-discount"
import type { AthleteStepData, DistanceStepData } from "@/lib/validations/registration.schema"
import type { ValidatedCourtesy } from "@/types/api/courtesy.interface"
import type { PublicEventDetail } from "@/types/api/public-event-detail.interface"
import type { CreatedRegistration, CreateRegistrationInput } from "@/types/api/registration.interface"

import { CourtesyCodeField } from "./courtesy-code-field"
import { StepHeading } from "./step-heading"
import { SummaryPriceLine } from "./summary-price-line"
import { SummaryRow } from "./summary-row"
import { SummarySection } from "./summary-section"

interface SummaryStepProps {
  event: PublicEventDetail
  distance: DistanceStepData
  athlete: AthleteStepData
  documentIds: number[]
  /** Laudo PCD: só é enviado quando o desconto aplicado é o de PCD. */
  report: File | null
  onEdit: (step: REGISTRATION_STEP) => void
  /** A API respondeu `DOCUMENTO_ACEITE_OBRIGATORIO`: limpa os aceites e volta para os termos. */
  onDocumentsOutdated: () => void
  onIdentityConflict: () => void
  onSuccess: (confirmation: CreatedRegistration) => void
}

const ALL_DISCOUNTS_SOLD_OUT = { pcd: true, idoso: true }
const CONFIRMATION_PATH = "/inscricao/confirmada"

/**
 * Etapa 4: revisão com dados mascarados e envio para `POST /inscricoes`. O valor exibido (lote vigente +
 * kit) é uma prévia; o valor final (com descontos) vem da API na confirmação.
 */
export function SummaryStep({
  event,
  distance,
  athlete,
  documentIds,
  report,
  onEdit,
  onDocumentsOutdated,
  onIdentityConflict,
  onSuccess,
}: SummaryStepProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [isRedirecting, setIsRedirecting] = useState(false)
  // A última vaga com desconto saiu enquanto o atleta preenchia: o resumo passa a mostrar o valor integral.
  const [discountRefused, setDiscountRefused] = useState(false)
  // Código de cortesia conferido na API (não acumula com idoso/PCD). Só em memória, como o laudo.
  const [courtesy, setCourtesy] = useState<ValidatedCourtesy | null>(null)
  // Trava síncrona contra duplo envio (o estado do React só muda no próximo render).
  const submittingRef = useRef(false)
  const priceRef = useRef<HTMLElement>(null)

  const selection = useMemo(() => {
    const selectedDistance = event.distancias?.find((item) => item.id === distance.distanciaId)
    const kit = event.kits?.find((item) => item.id === distance.kitId)
    const tierCents = selectedDistance?.loteVigente?.precoCentavos
    // Prévia: o backend decide o desconto (idoso pela idade na data da prova, PCD pela declaração).
    const social = getRegistrationDiscount(
      athlete,
      event.dataEvento,
      discountRefused ? ALL_DISCOUNTS_SOLD_OUT : selectedDistance?.descontoEsgotado,
    )
    // Com a cortesia, o desconto de idoso/PCD nem entra (e o laudo não é enviado).
    const discountType = courtesy ? null : social.type
    const isDiscountSoldOut = courtesy ? false : social.soldOut
    const baseCents = tierCents === undefined ? undefined : tierCents + (kit?.precoCentavos ?? 0)
    const discountCents =
      baseCents === undefined
        ? 0
        : courtesy
          ? getCourtesyDiscountCents(baseCents, courtesy.descontoPercentual)
          : discountType !== null
            ? getDiscountCents(baseCents)
            : 0
    return {
      distance: selectedDistance,
      kit,
      size: event.tamanhosCamisa?.find((item) => item.id === distance.tamanhoCamisaId),
      tierCents,
      discountType,
      isDiscountSoldOut,
      discountCents,
      totalCents: baseCents === undefined ? undefined : baseCents - discountCents,
    }
  }, [event, distance, athlete, discountRefused, courtesy])

  function handleConfirm() {
    if (submittingRef.current) return

    // Montar o corpo só falha com dado inválido (os schemas das etapas deveriam ter barrado): não é rede.
    let input: CreateRegistrationInput
    try {
      input = toCreateRegistrationInput(event.slug, { distance, athlete }, documentIds)
      // Só com o valor integral na tela: sem isso a API recusa, em vez de cobrar mais do que foi mostrado.
      if (selection.isDiscountSoldOut) input.aceitaValorIntegral = true
      if (courtesy) input.cortesia = courtesy.codigo
    } catch {
      toast.error("Confira seus dados", { description: "Algum dado do atleta ficou inválido. Revise e tente de novo." })
      onEdit(REGISTRATION_STEP.ATHLETE)
      return
    }

    submittingRef.current = true
    startTransition(async () => {
      let response: Awaited<ReturnType<typeof createRegistrationAction>>
      try {
        response = await createRegistrationAction(input, selection.discountType === DISCOUNT_TYPE.PCD ? (report ?? undefined) : undefined)
      } catch {
        submittingRef.current = false
        toast.error("Não foi possível enviar a inscrição", { description: "Verifique sua conexão e tente de novo." })
        return
      }

      if (response.status === 201 && response.data) {
        setIsRedirecting(true)
        onSuccess(response.data)
        router.push(CONFIRMATION_PATH)
        return
      }

      submittingRef.current = false
      const title = response.title ?? "Não foi possível concluir a inscrição"
      switch (response.code) {
        case API_ERROR_CODE.DUPLICATE_REGISTRATION:
          toast.error(title, {
            description: response.error,
            duration: 10_000,
            action: { label: "Consultar inscrição", onClick: () => router.push("/consulta") },
          })
          return
        case API_ERROR_CODE.CONFLICTING_IDENTITIES:
          toast.error(title, { description: response.error })
          onIdentityConflict()
          return
        case API_ERROR_CODE.DOCUMENT_ACCEPTANCE_REQUIRED:
        case API_ERROR_CODE.DOCUMENT_VERSION_INVALID:
          // Documento com versão nova: busca as versões vigentes e pede o aceite de novo (desmarcado).
          toast.error(title, { description: response.error })
          router.refresh()
          onDocumentsOutdated()
          return
        case API_ERROR_CODE.PCD_REPORT_REQUIRED:
        case API_ERROR_CODE.PCD_REPORT_INVALID:
          toast.error(title, { description: response.error })
          onEdit(REGISTRATION_STEP.ATHLETE)
          return
        case API_ERROR_CODE.COURTESY_INVALID:
        case API_ERROR_CODE.COURTESY_SOLD_OUT:
          // O código venceu ou esgotou entre a conferência e o envio: volta ao valor sem cortesia.
          toast.error(title, { description: response.error, duration: 10_000 })
          setCourtesy(null)
          priceRef.current?.scrollIntoView({ block: "center" })
          return
        case API_ERROR_CODE.DISCOUNT_SOLD_OUT:
          toast.error("As vagas com desconto acabaram", {
            description: "Confira o valor integral e confirme de novo, se quiser continuar.",
            duration: 10_000,
          })
          setDiscountRefused(true)
          // No celular o total fica acima do botão: traz o novo valor para a tela.
          priceRef.current?.scrollIntoView({ block: "center" })
          return
        case API_ERROR_CODE.KIT_REQUIRED:
        case API_ERROR_CODE.SOLD_OUT:
        case API_ERROR_CODE.TIER_UNAVAILABLE:
        case API_ERROR_CODE.EVENT_UNAVAILABLE:
          toast.error(title, { description: response.error })
          router.refresh()
          onEdit(REGISTRATION_STEP.DISTANCE)
          return
        default:
          toast.error(title, { description: response.error })
      }
    })
  }

  const isBusy = isPending || isRedirecting

  return (
    <div className="flex flex-col gap-8">
      <StepHeading title="Revise sua inscrição" description="Confira tudo antes de confirmar." />

      <div className="flex flex-col gap-4">
        <SummarySection title="Prova" onEdit={() => onEdit(REGISTRATION_STEP.DISTANCE)} editLabel="Editar distância e kit">
          <SummaryRow label="Corrida">{event.nome}</SummaryRow>
          <SummaryRow label="Distância">{selection.distance?.nome}</SummaryRow>
          {selection.kit && <SummaryRow label="Kit">{selection.kit.nome}</SummaryRow>}
          {selection.size && <SummaryRow label="Tamanho da camisa">{selection.size.codigo}</SummaryRow>}
        </SummarySection>

        <SummarySection title="Atleta" onEdit={() => onEdit(REGISTRATION_STEP.ATHLETE)} editLabel="Editar dados do atleta">
          <SummaryRow label="Nome">{athlete.nomeCompleto}</SummaryRow>
          <SummaryRow label="Nascimento">{athlete.dataNascimento}</SummaryRow>
          {athlete.cpf && <SummaryRow label="CPF">{maskCpf(athlete.cpf)}</SummaryRow>}
          {athlete.whatsapp && <SummaryRow label="WhatsApp">{maskPhone(athlete.whatsapp)}</SummaryRow>}
          {athlete.email && <SummaryRow label="E-mail">{maskEmail(athlete.email)}</SummaryRow>}
          {selection.discountType && <SummaryRow label="Desconto">{getDiscountLabel(selection.discountType)}</SummaryRow>}
          {courtesy && <SummaryRow label="Cortesia">{courtesy.codigo}</SummaryRow>}
          {selection.discountType === DISCOUNT_TYPE.PCD && report && <SummaryRow label="Laudo ou carteira PcD">Anexado</SummaryRow>}
        </SummarySection>

        <CourtesyCodeField
          eventSlug={event.slug}
          applied={courtesy}
          onApply={(validated) => {
            setCourtesy(validated)
            toast.success("Código de cortesia aplicado")
          }}
          onRemove={() => setCourtesy(null)}
          disabled={isBusy}
        />

        <section ref={priceRef} aria-labelledby="summary-price-title" className="rounded-2xl bg-brand-navy-deep p-5 text-white">
          <h3 id="summary-price-title" className="sr-only">
            Valor
          </h3>
          <dl className="flex flex-col gap-2 border-b border-white/15 pb-4">
            <SummaryPriceLine
              label={`Inscrição (${selection.distance?.loteVigente?.nome ?? "lote vigente"})`}
              value={selection.tierCents === undefined ? "—" : formatCurrency(selection.tierCents)}
            />
            {selection.kit && (
              <SummaryPriceLine
                label={selection.kit.nome}
                value={selection.kit.precoCentavos === 0 ? "Incluso" : formatCurrency(selection.kit.precoCentavos)}
              />
            )}
            {courtesy && selection.discountCents > 0 && (
              <SummaryPriceLine
                label={getCourtesyLabel(courtesy.descontoPercentual)}
                value={`− ${formatCurrency(selection.discountCents)}`}
              />
            )}
            {selection.discountType && selection.discountCents > 0 && (
              <SummaryPriceLine
                label={`Desconto de ${DISCOUNT_PERCENT}% no total (${getDiscountShortLabel(selection.discountType)})`}
                value={`− ${formatCurrency(selection.discountCents)}`}
              />
            )}
          </dl>
          <div className="flex items-end justify-between gap-4 pt-4">
            <span className="text-xs font-bold tracking-widest text-brand-green uppercase">Total</span>
            <p data-testid="summary-total" className="font-heading text-3xl font-black tabular-nums">
              {selection.totalCents === undefined ? "—" : formatCurrency(selection.totalCents)}
            </p>
          </div>
          <p className="mt-4 flex gap-2 border-t border-white/15 pt-4 text-sm text-white/80">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-green" />
            {courtesy
              ? selection.totalCents === 0
                ? "Inscrição gratuita: ao confirmar, sua vaga já fica garantida, sem pagamento."
                : "O valor com a cortesia é confirmado após o envio."
              : selection.isDiscountSoldOut
                ? "As vagas com desconto desta distância acabaram. Ao confirmar, você se inscreve pelo valor integral mostrado acima."
                : selection.discountType
                  ? `O valor final é confirmado após o envio. Leve ${getDiscountDocument(selection.discountType)} na retirada do kit: sem ele, o kit só é entregue com o pagamento da diferença.`
                  : "O valor final é confirmado após o envio. Há 50% de desconto no valor total (inscrição e kit) para pessoas idosas (60+) e com deficiência, enquanto houver vagas com desconto."}
          </p>
        </section>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant="outline"
          size="xl"
          className="w-full sm:w-auto"
          onClick={() => onEdit(REGISTRATION_STEP.TERMS)}
          disabled={isBusy}
        >
          <ArrowLeft aria-hidden="true" />
          Voltar
        </Button>
        <Button
          type="button"
          variant="cta"
          size="xl"
          className="w-full normal-case tracking-normal sm:w-auto"
          onClick={handleConfirm}
          disabled={isBusy}
        >
          {isBusy ? "Enviando..." : "Confirmar inscrição"}
        </Button>
      </div>
    </div>
  )
}
