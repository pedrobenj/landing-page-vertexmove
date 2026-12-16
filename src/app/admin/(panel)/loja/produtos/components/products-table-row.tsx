import { Eye, Pencil } from "lucide-react"
import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { TableCell, TableRow } from "@/components/ui/table"
import { PRODUCT_TYPE_LABEL } from "@/enums/product-type.enum"
import { formatCurrency, getTotalStock } from "@/lib/utils"
import type { StoreProduct } from "@/types/store-product.interface"

import { ProductLinkPendingIndicator } from "./product-link-pending-indicator"

interface ProductsTableRowProps {
  product: StoreProduct
  /** `false` para papéis só de leitura: o botão abre o produto sem editar. */
  canManage: boolean
}

/** Um só link por linha ("Editar <nome>"), como na lista de corridas. */
export function ProductsTableRow({ product, canManage }: ProductsTableRowProps) {
  const Icon = canManage ? Pencil : Eye
  const actionLabel = canManage ? "Editar" : "Ver"
  const totalStock = getTotalStock(product)
  return (
    <TableRow>
      <TableCell className="whitespace-normal">
        <p className="font-semibold text-brand-navy">{product.name}</p>
        <p className="text-xs break-words text-muted-foreground">/{product.slug}</p>
        {/* No celular, preço e estoque entram aqui no lugar das colunas escondidas: o botão cabe na tela. */}
        <p className="text-xs text-muted-foreground tabular-nums sm:hidden">
          {formatCurrency(product.price)} · {totalStock === 0 ? "Esgotado" : `${totalStock} em estoque`}
        </p>
      </TableCell>
      <TableCell className="hidden sm:table-cell">{PRODUCT_TYPE_LABEL[product.type]}</TableCell>
      <TableCell className="hidden tabular-nums sm:table-cell">{formatCurrency(product.price)}</TableCell>
      <TableCell className="hidden tabular-nums sm:table-cell">{totalStock === 0 ? <Badge variant="secondary">Esgotado</Badge> : totalStock}</TableCell>
      <TableCell>
        <div className="flex flex-col items-start gap-1 sm:flex-row">
          <Badge variant={product.isActive ? "default" : "outline"}>{product.isActive ? "Ativo" : "Inativo"}</Badge>
          {product.isFeatured && <Badge className="bg-cta text-cta-foreground">Destaque</Badge>}
        </div>
      </TableCell>
      <TableCell className="text-right">
        <Button asChild variant="outline" size="sm">
          <Link href={`/admin/loja/produtos/${product.id}`} aria-label={`${actionLabel} ${product.name}`}>
            <Icon aria-hidden="true" /> {actionLabel}
            <ProductLinkPendingIndicator />
          </Link>
        </Button>
      </TableCell>
    </TableRow>
  )
}
