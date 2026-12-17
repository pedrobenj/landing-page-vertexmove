import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { ServerError } from "@/components/feedback"
import { KitPickupCard } from "@/components/kit-pickup"
import { SectionBand, SectionHeading } from "@/components/sections"
import { publicEnv } from "@/lib/public-env"
import { buildEventJsonLd, getLowestPrice, isSoldOut, serializeJsonLd, truncateText } from "@/lib/utils"
import { isShortDescription } from "@/lib/utils/event-description"
import { isApiError } from "@/server/api/api-error"
import { getPublicEventWithAvailability } from "@/server/api/endpoints/availability"
import { getPublicEvent } from "@/server/api/endpoints/events"
import type { PublicEventDetail } from "@/types/api/public-event-detail.interface"

import {
  DistanceList,
  EventCtaBand,
  EventDescription,
  EventDocuments,
  EventFaq,
  EventHero,
  KitList,
  MobileRegistrationBar,
  ShirtSizeList,
} from "./components"

/**
 * A página bloqueia (sem <Suspense>) até ler o evento: assim o `notFound()` roda antes do streaming
 * começar e devolve um 404 de verdade (mesmo padrão de /loja/[slug]).
 */
export const instant = false

const META_DESCRIPTION_MAX_LENGTH = 155

export async function generateMetadata({ params }: PageProps<"/corridas/[slug]">): Promise<Metadata> {
  const { slug } = await params

  let event: PublicEventDetail
  try {
    event = await getPublicEvent(slug)
  } catch (error) {
    if (isApiError(error) && error.status === 404) notFound()
    // A página trata o erro (ServerError); aqui só caímos no título padrão.
    return { title: "Corrida" }
  }

  const description = event.descricao ? truncateText(event.descricao, META_DESCRIPTION_MAX_LENGTH) : undefined
  return {
    title: event.nome,
    description,
    alternates: { canonical: `/corridas/${event.slug}` },
    openGraph: {
      type: "website",
      title: event.nome,
      description,
      url: `/corridas/${event.slug}`,
      ...(event.imagemCapaUrl && { images: [{ url: event.imagemCapaUrl, alt: event.nome }] }),
    },
  }
}

export default async function EventPage({ params }: PageProps<"/corridas/[slug]">) {
  const { slug } = await params

  let event: PublicEventDetail
  try {
    // Detalhe (cache) + disponibilidade (sem cache) em paralelo; sem disponibilidade, vale o lote local.
    event = await getPublicEventWithAvailability(slug)
  } catch (error) {
    if (isApiError(error) && error.status === 404) notFound()
    console.error("[EventPage]", error)
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <ServerError title="Não foi possível carregar a corrida" />
      </div>
    )
  }

  const lowestPrice = getLowestPrice(event.distancias)
  const soldOut = isSoldOut(event.distancias)
  // O normal é um kit por prova: aí não há o que escolher, só conhecer.
  const hasKitChoice = (event.kits?.length ?? 0) > 1
  // Absoluto: "./inscricao" a partir de /corridas/[slug] (sem barra final) resolveria para /corridas/inscricao.
  const registrationHref = `/corridas/${event.slug}/inscricao`
  const jsonLd = buildEventJsonLd(event, { siteUrl: publicEnv.siteUrl, lowestPrice })

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }} />

      <EventHero event={event} lowestPrice={lowestPrice} soldOut={soldOut} registrationHref={registrationHref} />

      {event.descricao && !isShortDescription(event.descricao) && <EventDescription text={event.descricao} />}

      <SectionBand tone="muted" id="distancias" aria-labelledby="distancias-title">
        <SectionHeading
          id="distancias-title"
          eyebrow="Distâncias e preços"
          title="Escolha sua distância"
          description="Valores do lote vigente. Garanta sua vaga antes da virada de lote."
        />
        <DistanceList distances={event.distancias} eventStartTime={event.horarioLargada} />
      </SectionBand>

      <SectionBand aria-labelledby="kits-title">
        <SectionHeading
          id="kits-title"
          eyebrow="Kit do atleta"
          title={hasKitChoice ? "Escolha seu kit" : "Visualize o kit"}
          description={
            hasKitChoice ? "Você escolhe o kit e o tamanho da camisa na inscrição." : "Você escolhe o tamanho da camisa na inscrição."
          }
        />
        <KitList kits={event.kits} />
        <ShirtSizeList sizes={event.tamanhosCamisa} />
        <KitPickupCard pickup={event.retiradaKit} />
      </SectionBand>

      <SectionBand tone="muted" aria-labelledby="documentos-title">
        <SectionHeading
          id="documentos-title"
          eyebrow="Antes de se inscrever"
          title="Regulamento e documentos"
          description="Leia com atenção: na inscrição você confirma o aceite do regulamento e do termo de responsabilidade."
        />
        <EventDocuments documents={event.documentosVigentes} slug={event.slug} />
      </SectionBand>

      <SectionBand aria-labelledby="faq-title" containerClassName="lg:grid lg:grid-cols-[1fr_1.4fr] lg:items-start lg:gap-12">
        <SectionHeading
          id="faq-title"
          eyebrow="Dúvidas"
          title="Perguntas frequentes"
          description="Não encontrou sua resposta? Fale com a gente pelo WhatsApp."
        />
        <EventFaq />
      </SectionBand>

      {/* Sem preço (esgotado ou sem lote vigente) não há para onde convidar: a faixa final some. */}
      {lowestPrice !== null && <EventCtaBand eventName={event.nome} registrationHref={registrationHref} />}

      <MobileRegistrationBar lowestPrice={lowestPrice} soldOut={soldOut} registrationHref={registrationHref} />
    </>
  )
}
