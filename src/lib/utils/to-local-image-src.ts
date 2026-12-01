/**
 * A API só guarda URL absoluta (`http(s)://`) nas fotos. Quando a foto é um arquivo de `public/` do próprio
 * site (mesma origem de `siteUrl`), devolve só o caminho: o `next/image` serve o arquivo local sem precisar
 * do host em `IMAGE_REMOTE_HOSTS`. Outros hosts e valores que não são URL ficam como vieram.
 */
export function toLocalImageSrc(url: string, siteUrl: string): string {
  let image: URL
  let site: URL
  try {
    image = new URL(url)
    site = new URL(siteUrl)
  } catch {
    return url
  }
  return image.origin === site.origin ? `${image.pathname}${image.search}` : url
}
