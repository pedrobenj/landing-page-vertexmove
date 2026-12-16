import { Eye, Pencil } from "lucide-react"
import Link from "next/link"

import { LinkPendingIndicator } from "@/components/admin"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TableCell, TableRow } from "@/components/ui/table"
import { formatApiDate } from "@/lib/utils"
import type { AdminPartnerRace } from "@/types/api/partner-race.interface"

import { PartnerRaceActiveToggle } from "./partner-race-active-toggle"

interface PartnerRacesTableRowProps {
  race: AdminPartnerRace
  /** Data já passou: some do site mesmo ativa. */
  isPast: boolean
  canManage: boolean
}

/** Um só link por linha ("Editar <nome>"), como nas listas de corridas e de produtos. */
export function PartnerRacesTableRow({ race, isPast, canManage }: PartnerRacesTableRowProps) {
  const Icon = canManage ? Pencil : Eye
  const actionLabel = canManage ? "Editar" : "Ver"
  return (
    <TableRow>
      <TableCell className="whitespace-normal">
        <p className="font-semibold text-brand-navy">{race.nome}</p>
        <p className="text-xs text-muted-foreground">
          {race.localNome} • {race.cidade}/{race.uf}
        </p>
        {/* No celular, data e cupom entram aqui no lugar das colunas escondidas: os botões cabem na tela. */}
        <p className="text-xs text-muted-foreground tabular-nums sm:hidden">
          {formatApiDate(race.dataEvento)} · {race.cupom} · {race.descontoPercentual}%
        </p>
      </TableCell>
      <TableCell className="hidden whitespace-nowrap tabular-nums sm:table-cell">{formatApiDate(race.dataEvento)}</TableCell>
      <TableCell className="hidden whitespace-nowrap sm:table-cell">
        <span className="font-mono font-semibold">{race.cupom}</span>
        <span className="text-muted-foreground"> · {race.descontoPercentual}%</span>
      </TableCell>
      <TableCell className="hidden tabular-nums sm:table-cell">{race.ordem}</TableCell>
      <TableCell>
        <div className="flex flex-wrap gap-1">
          <Badge variant={race.ativo ? "default" : "outline"}>{race.ativo ? "Ativa" : "Inativa"}</Badge>
          {isPast && <Badge variant="secondary">Já aconteceu</Badge>}
        </div>
      </TableCell>
      <TableCell>
        <div className="flex flex-col items-end justify-end gap-2 sm:flex-row sm:items-center">
          {canManage && <PartnerRaceActiveToggle id={race.id} name={race.nome} active={race.ativo} />}
          <Button asChild variant="outline" size="sm">
            <Link href={`/admin/corridas-parceiras/${race.id}`} aria-label={`${actionLabel} ${race.nome}`}>
              <Icon aria-hidden="true" /> {actionLabel}
              <LinkPendingIndicator />
            </Link>
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )
}
