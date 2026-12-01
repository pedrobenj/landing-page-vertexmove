/**
 * Caminho de um arquivo do site (`/store/camisa.jpeg`) → URL absoluta em `siteUrl`, porque a API só guarda
 * endereço completo nas fotos. Endereços completos ficam como vieram. Inverso de `toLocalImageSrc`.
 */
export function toAbsoluteImageUrl(src: string, siteUrl: string): string {
  if (!src.startsWith("/") || src.startsWith("//")) return src
  return `${siteUrl.replace(/\/+$/, "")}${src}`
}
