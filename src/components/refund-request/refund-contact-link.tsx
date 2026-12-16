import { Button } from "@/components/ui/button"
import { CONTACT_INFO } from "@/lib/utils/contact-info"
import { whatsappLink } from "@/lib/utils/whatsapp-link"

interface RefundContactLinkProps {
  code: string
}

/** WhatsApp do Vertex com a mensagem pronta sobre o estorno da compra. */
export function RefundContactLink({ code }: RefundContactLinkProps) {
  return (
    <Button asChild variant="outline">
      <a
        href={whatsappLink(CONTACT_INFO.whatsappNumber, `Olá, Vertex! Quero falar sobre o estorno de ${code}.`)}
        target="_blank"
        rel="noopener noreferrer"
      >
        Falar no WhatsApp
      </a>
    </Button>
  )
}
