import { unstable_rethrow } from "next/navigation"
import type { NextRequest } from "next/server"

import { parseIdParam } from "@/lib/utils/parse-id-param"
import { isApiError } from "@/server/api/api-error"
import { getAdminRegistrationReport } from "@/server/api/endpoints/admin-registrations"

function textResponse(status: number, message: string): Response {
  return new Response(message, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } })
}

/**
 * Laudo PCD da inscrição: repassa o arquivo do backend, com o Bearer só no servidor e sem cache. O backend
 * registra cada abertura (auditoria e acesso a dado pessoal).
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ inscricaoId: string }> }) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return textResponse(403, "Acesso negado.")
  const registrationId = parseIdParam((await params).inscricaoId)
  if (registrationId === null) return textResponse(404, "Inscrição não encontrada.")

  try {
    const upstream = await getAdminRegistrationReport(registrationId)
    return new Response(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": upstream.headers.get("Content-Type") ?? "application/octet-stream",
        "Content-Disposition": upstream.headers.get("Content-Disposition") ?? "attachment",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error) {
    unstable_rethrow(error)
    if (isApiError(error) && error.status === 404) return textResponse(404, "Esta inscrição não tem laudo, ou ele já foi apagado.")
    if (isApiError(error) && error.status === 403) return textResponse(403, "Acesso negado.")
    console.error("[laudo]", error instanceof Error ? error.name : "erro desconhecido")
    return textResponse(502, "Não foi possível abrir o laudo. Tente de novo em instantes.")
  }
}
