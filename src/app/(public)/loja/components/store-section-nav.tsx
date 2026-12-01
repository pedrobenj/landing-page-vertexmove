import type { PRODUCT_TYPE } from "@/enums/product-type.enum"
import type { StoreFilterOption } from "@/lib/utils"

import { StoreSectionNavItem } from "./store-section-nav-item"

interface StoreSectionNavProps {
  options: readonly StoreFilterOption[]
  /** `null` = "Todos". */
  activeType: PRODUCT_TYPE | null
}

/** Filtro por categoria ("Todos" + tipos), via `?tipo=` (ex.: `/loja?tipo=camisas`). */
export function StoreSectionNav({ options, activeType }: StoreSectionNavProps) {
  return (
    <nav aria-label="Categorias da loja">
      <ul className="flex flex-wrap gap-2">
        {options.map((option) => (
          <StoreSectionNavItem key={option.href} option={option} isActive={option.type === activeType} />
        ))}
      </ul>
    </nav>
  )
}
