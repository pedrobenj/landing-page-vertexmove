import { ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { getConnectionsContactHref } from "@/lib/utils"

/** "Quero participar": WhatsApp com mensagem pronta (nova aba) ou, sem número configurado, e-mail. */
export function ConnectionsCta() {
  const href = getConnectionsContactHref()
  const external = href.startsWith("https://")

  return (
    <Button asChild variant="cta" size="xl" className="w-full normal-case tracking-normal sm:w-auto">
      <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        Quero participar
        <ArrowRight aria-hidden="true" />
      </a>
    </Button>
  )
}
