import { publicEnv } from "@/lib/public-env"
import type { KitFormInput, KitPhotoFormInput } from "@/lib/validations/kit.schema"
import type { ProductFormInput } from "@/lib/validations/product.schema"

import { slugify } from "./slugify"
import { toAbsoluteImageUrl } from "./to-absolute-image-url"
import { toLocalImageSrc } from "./to-local-image-src"

/**
 * Fotos prontas do Vertex, servidas pelo próprio site (`public/store/`), que o admin escolhe pela miniatura.
 * Nova cor ou novo kit = novo arquivo + nova entrada aqui (o teste confere se o arquivo existe).
 */
export interface PhotoPreset {
  /** Nome na miniatura: a cor da camisa ou o estilo do kit. */
  label: string
  /** Caminho a partir da raiz do site. */
  path: string
}

export interface ShirtPhotoPreset extends PhotoPreset {
  /** Nome sugerido para o produto. */
  productName: string
}

export interface KitPhotoPreset extends PhotoPreset {
  kitName: string
  description: string
  alt: string
}

export const SHIRT_PHOTO_PRESETS: readonly ShirtPhotoPreset[] = [
  { label: "Azul royal", path: "/store/vertex-camisa-azul-royal.jpeg", productName: "Camisa Vertex Azul Royal" },
  { label: "Branca", path: "/store/vertex-camisa-branca.jpeg", productName: "Camisa Vertex Branca" },
  { label: "Laranja", path: "/store/vertex-camisa-laranja.jpeg", productName: "Camisa Vertex Laranja" },
  { label: "Magenta", path: "/store/vertex-camisa-magenta.jpeg", productName: "Camisa Vertex Magenta" },
  { label: "Preta", path: "/store/vertex-camisa-preta.jpeg", productName: "Camisa Vertex Preta" },
]

export const KIT_PHOTO_PRESETS: readonly KitPhotoPreset[] = [
  {
    label: "Etapa Cumbuco",
    path: "/store/vertex-kit-etapa-cumbuco.jpeg",
    kitName: "Kit Etapa Cumbuco",
    description: "Camisa da etapa, medalha, número de peito e sacola.",
    alt: "Kit Vertex na Orla, etapa Cumbuco: camisa, medalha, número de peito e sacola",
  },
]

/** A foto do formulário (caminho ou URL completa do site) é a da opção? */
export function isPresetPhoto(url: string, preset: PhotoPreset, siteUrl: string = publicEnv.siteUrl): boolean {
  return toLocalImageSrc(url.trim(), siteUrl) === preset.path
}

/**
 * Campos do produto ao escolher a cor: a foto e, se o admin ainda não escreveu os seus, nome e slug sugeridos
 * (a sugestão de outra cor é trocada). Escolher de novo a cor marcada só tira a foto.
 */
export function applyShirtPreset(
  form: Pick<ProductFormInput, "name" | "slug" | "imageUrl">,
  preset: ShirtPhotoPreset,
): Pick<ProductFormInput, "name" | "slug" | "imageUrl"> {
  const { name, slug, imageUrl } = form
  if (isPresetPhoto(imageUrl ?? "", preset)) return { name, slug, imageUrl: "" }
  const suggestedNames = SHIRT_PHOTO_PRESETS.map((item) => item.productName)
  const canSuggestName = !name.trim() || suggestedNames.includes(name)
  const canSuggestSlug = canSuggestName && (!slug.trim() || suggestedNames.map(slugify).includes(slug))
  return {
    name: canSuggestName ? preset.productName : name,
    slug: canSuggestSlug ? slugify(preset.productName) : slug,
    imageUrl: preset.path,
  }
}

/** Foto da opção nos campos do kit: a API só guarda URL completa. */
export function toKitPresetPhoto(preset: KitPhotoPreset, siteUrl: string = publicEnv.siteUrl): KitPhotoFormInput {
  return { url: toAbsoluteImageUrl(preset.path, siteUrl), alt: preset.alt }
}

/** Nome e descrição do kit ao escolher o estilo: só preenche o que está vazio. */
export function suggestKitTexts(form: Pick<KitFormInput, "nome" | "descricao">, preset: KitPhotoPreset): Pick<KitFormInput, "nome" | "descricao"> {
  return {
    nome: form.nome.trim() ? form.nome : preset.kitName,
    descricao: form.descricao.trim() ? form.descricao : preset.description,
  }
}
