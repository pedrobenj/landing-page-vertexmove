import { PRODUCT_TYPE } from "@/enums/product-type.enum"
import type { ProductFormInput } from "@/lib/validations/product.schema"
import type { StoreProduct } from "@/types/store-product.interface"

import { formatCentsInput } from "./currency-input"

export const EMPTY_PRODUCT_FORM: ProductFormInput = {
  name: "",
  slug: "",
  description: "",
  type: PRODUCT_TYPE.SHIRT,
  price: "",
  pickupInfo: "",
  isActive: true,
  isFeatured: false,
  imageUrl: "",
  variants: [
    { label: "P", stock: "0" },
    { label: "M", stock: "0" },
    { label: "G", stock: "0" },
    { label: "GG", stock: "0" },
  ],
}

export function toProductFormValues(product: StoreProduct): ProductFormInput {
  return {
    name: product.name,
    slug: product.slug,
    description: product.description,
    type: product.type,
    price: formatCentsInput(product.price),
    pickupInfo: product.pickupInfo,
    isActive: product.isActive,
    isFeatured: product.isFeatured,
    // Edita só a primeira foto; as demais ficam como estão enquanto ela não mudar.
    imageUrl: product.imageUrls[0] ?? "",
    originalImageUrl: product.imageUrls[0] ?? "",
    // originalStock: o servidor aplica só a diferença editada, sem apagar reservas feitas durante a edição.
    variants: product.variants.map((variant) => ({
      id: variant.id,
      label: variant.label,
      stock: String(variant.stock),
      originalStock: String(variant.stock),
    })),
  }
}
