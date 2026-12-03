"use server"

import { z } from "zod"

import { invalidInputResponse } from "@/lib/utils/invalid-input-response"
import { toAuditRows } from "@/lib/utils/to-audit-rows"
import { listManagedAdmins } from "@/server/api/endpoints/admin-management"
import { listAudit } from "@/server/api/endpoints/audit"
import { toErrorResponse } from "@/server/api/to-error-response"
import type { CursorPage } from "@/types/api/cursor-page.interface"
import type { AuditRow } from "@/types/audit-row.interface"
import type { HttpResponse } from "@/types/http-response.interface"

const AUDIT_ERROR_TITLE = "Não foi possível carregar a auditoria"

const listAuditSchema = z.object({ cursor: z.string().min(1).max(200).nullable() })

/**
 * `GET /admin/auditoria?cursor` (o `adminFetch` exige a sessão). A API só manda o `adminId`; o nome vem de
 * `GET /admin/admins`, buscado junto. Se a lista de admins falhar, a auditoria aparece com "Admin #id".
 */
export async function listAuditAction(input: z.input<typeof listAuditSchema>): Promise<HttpResponse<CursorPage<AuditRow>>> {
  const parsed = listAuditSchema.safeParse(input)
  if (!parsed.success) return invalidInputResponse(AUDIT_ERROR_TITLE)

  try {
    const [page, admins] = await Promise.all([
      listAudit({ cursor: parsed.data.cursor ?? undefined }),
      listManagedAdmins().catch(() => []),
    ])
    return { status: 200, data: { items: toAuditRows(page.items, admins), nextCursor: page.nextCursor } }
  } catch (error) {
    return toErrorResponse(error, { title: AUDIT_ERROR_TITLE, context: "listAuditAction" })
  }
}
