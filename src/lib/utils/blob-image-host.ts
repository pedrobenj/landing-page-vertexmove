/**
 * Host público das fotos enviadas pelo admin (Vercel Blob), para o `images.remotePatterns` e a validação das URLs.
 * O id da loja vem do token (`vercel_blob_rw_<id>_<segredo>`) ou de `BLOB_STORE_ID` (`store_<id>`); as duas
 * variáveis são criadas pela Vercel ao conectar a loja ao projeto. Só este host é liberado, não `*.blob…`.
 */
export function getBlobImageHost(variables: { BLOB_READ_WRITE_TOKEN?: string; BLOB_STORE_ID?: string }): string | null {
  const fromToken = /^vercel_blob_rw_([a-z0-9]+)_/i.exec(variables.BLOB_READ_WRITE_TOKEN ?? "")?.[1]
  const storeId = fromToken ?? /^(?:store_)?([a-z0-9]+)$/i.exec(variables.BLOB_STORE_ID ?? "")?.[1]
  return storeId ? `${storeId.toLowerCase()}.public.blob.vercel-storage.com` : null
}
