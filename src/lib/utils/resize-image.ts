/** Largura máxima da foto enviada: sobra para a capa em tela cheia e deixa o arquivo leve. */
const MAX_WIDTH = 1920
const MAX_HEIGHT = 1920
const JPEG_QUALITY = 0.85

/**
 * Reduz a foto no navegador antes do envio (a do celular tem vários MB) e devolve um JPEG. Redesenhar também
 * tira os metadados, inclusive a localização. Lança se o arquivo não for uma imagem que o navegador abre.
 */
export async function resizeImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
  try {
    const scale = Math.min(1, MAX_WIDTH / bitmap.width, MAX_HEIGHT / bitmap.height)
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    const context = canvas.getContext("2d")
    if (!context) throw new Error("canvas indisponível")
    // JPEG não tem transparência: PNG transparente fica com fundo branco, não preto.
    context.fillStyle = "#fff"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY))
    if (!blob) throw new Error("conversão falhou")
    return new File([blob], "foto.jpg", { type: "image/jpeg" })
  } finally {
    bitmap.close()
  }
}
