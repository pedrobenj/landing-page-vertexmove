import { ArrowRight } from "lucide-react"
import type { Metadata } from "next"
import Link from "next/link"

import { CommunityStatsBand } from "@/components/community"
import { PageHero } from "@/components/sections"
import { Button } from "@/components/ui/button"
import { SITE_TAGLINE } from "@/lib/utils"
import { getCommunityStats } from "@/server/content/community-stats"

import { AboutCoordinator, AboutFounders, AboutSections } from "./components"

export const metadata: Metadata = {
  title: "O Vertex",
  description: "Conheça o Vertex Grupo de Corrida: comunidade de corredores de Fortaleza que organiza treinos de corrida de rua abertos a todos.",
  alternates: { canonical: "/sobre" },
}

export default function AboutPage() {
  return (
    <>
      <PageHero
        id="sobre-title"
        eyebrow="Vertex Grupo de Corrida"
        title="O Vertex"
        description={`${SITE_TAGLINE} Corridas de rua em Fortaleza para quem quer subir mais um, no próprio ritmo.`}
        actions={
          <Button asChild variant="cta" size="xl" className="w-full normal-case tracking-normal sm:w-auto">
            <Link href="/#corridas">
              Ver os próximos topos
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        }
      />
      <AboutSections />
      <AboutFounders />
      <AboutCoordinator />
      <CommunityStatsBand stats={getCommunityStats()} />
    </>
  )
}
