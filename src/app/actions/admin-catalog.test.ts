import { createHash } from "node:crypto"

import { beforeEach, describe, expect, it, vi } from "vitest"

import { ADMIN_ROLE } from "@/enums/admin-role.enum"
import { DOCUMENT_SOURCE } from "@/enums/document-source.enum"
import { DOCUMENT_TYPE } from "@/enums/document-type.enum"
import type { DocumentFormInput } from "@/lib/validations/document.schema"

const mocks = vi.hoisted(() => ({
  requireAdminSession: vi.fn(),
  getAdminEvent: vi.fn(),
  createDocument: vi.fn(),
  deleteDocument: vi.fn(),
  isFileStorageConfigured: vi.fn(),
  saveDocumentPdf: vi.fn(),
  discardFile: vi.fn(),
  createShirtSize: vi.fn(),
  updateShirtSize: vi.fn(),
  updateTag: vi.fn(),
}))

vi.mock("next/navigation", () => ({ unstable_rethrow: () => {} }))
vi.mock("next/cache", () => ({ updateTag: mocks.updateTag }))
vi.mock("@/server/api/require-admin-session", () => ({ requireAdminSession: mocks.requireAdminSession }))
vi.mock("@/server/api/endpoints/admin-events", () => ({ getAdminEvent: mocks.getAdminEvent }))
vi.mock("@/server/api/endpoints/documents", () => ({ createDocument: mocks.createDocument, deleteDocument: mocks.deleteDocument }))
vi.mock("@/server/storage/file-storage", () => ({
  isFileStorageConfigured: mocks.isFileStorageConfigured,
  saveDocumentPdf: mocks.saveDocumentPdf,
  discardFile: mocks.discardFile,
}))
vi.mock("@/server/api/endpoints/shirt-sizes", () => ({
  createShirtSize: mocks.createShirtSize,
  updateShirtSize: mocks.updateShirtSize,
}))

const { createDocumentAction, deleteDocumentAction, previewDocumentAction } = await import("./admin-documents")
const { createShirtSizeAction, updateShirtSizeAction } = await import("./admin-shirt-sizes")

const document: DocumentFormInput = {
  tipo: DOCUMENT_TYPE.LIABILITY_TERM,
  versao: "2.0",
  titulo: "Termo",
  url: "https://cdn.example.com/termo.pdf",
  hashSha256: "f".repeat(64),
  vigenteEm: "2026-11-10T00:00",
}
const tags = () => mocks.updateTag.mock.calls.map(([tag]) => tag)

describe("documentos e tamanhos de camisa", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.requireAdminSession.mockResolvedValue({ id: 1, papel: ADMIN_ROLE.ORGANIZATION })
    mocks.getAdminEvent.mockResolvedValue({ id: 4, slug: "corrida-x" })
  })

  it("nova versão usa o eventoId da corrida lida no servidor e revalida o slug", async () => {
    mocks.createDocument.mockResolvedValue({ id: 50 })
    const response = await createDocumentAction(4, document)
    expect(response.status).toBe(201)
    expect(mocks.createDocument).toHaveBeenCalledWith(
      expect.objectContaining({ eventoId: 4, tipo: DOCUMENT_TYPE.LIABILITY_TERM, vigenteEm: "2026-11-10T00:00:00-03:00" }),
    )
    // Documentos só aparecem na página da corrida: a lista não é invalidada.
    expect(tags()).toEqual(["event:corrida-x"])
  })

  it("hash inválido → 422 no campo", async () => {
    const response = await createDocumentAction(4, { ...document, hashSha256: "123" })
    expect(response).toMatchObject({ status: 422, field: "hashSha256" })
    expect(mocks.createDocument).not.toHaveBeenCalled()
  })

  describe("texto escrito no admin", () => {
    const PDF_URL = "https://loja.public.blob.vercel-storage.com/documentos/a.pdf"
    const written = { ...document, fonte: DOCUMENT_SOURCE.TEXT, url: "", hashSha256: "", texto: "1. DA PROVA\nO atleta declara que leu." }

    beforeEach(() => {
      mocks.isFileStorageConfigured.mockReturnValue(true)
      mocks.saveDocumentPdf.mockResolvedValue(PDF_URL)
      mocks.createDocument.mockResolvedValue({ id: 51 })
    })

    it("guarda o PDF e publica com a URL e o hash dos mesmos bytes, sem mandar o texto à API", async () => {
      expect((await createDocumentAction(4, written)).status).toBe(201)
      const pdf = mocks.saveDocumentPdf.mock.calls[0][0] as Uint8Array
      const body = mocks.createDocument.mock.calls[0][0]
      expect(body).toMatchObject({ eventoId: 4, url: PDF_URL, hashSha256: createHash("sha256").update(pdf).digest("hex") })
      expect(body).not.toHaveProperty("texto")
      expect(body).not.toHaveProperty("fonte")
      expect(mocks.discardFile).not.toHaveBeenCalled()
    })

    it("API recusou (ex.: versão repetida): apaga o PDF que ficaria sem uso", async () => {
      const { ApiError } = await import("@/server/api/api-error")
      mocks.createDocument.mockRejectedValue(new ApiError(409, "CONFLITO_DE_ESTADO", "repetida"))
      expect((await createDocumentAction(4, written)).status).toBe(409)
      expect(mocks.discardFile).toHaveBeenCalledWith(PDF_URL)
    })

    it("sem espaço de arquivos avisa; emoji é recusado no campo; nada é guardado", async () => {
      mocks.isFileStorageConfigured.mockReturnValue(false)
      expect(await createDocumentAction(4, written)).toMatchObject({ status: 503 })
      mocks.isFileStorageConfigured.mockReturnValue(true)
      expect(await createDocumentAction(4, { ...written, texto: `${written.texto} 🏃` })).toMatchObject({ status: 422, field: "texto" })
      expect(await createDocumentAction(4, { ...written, titulo: "Termo 🏃" })).toMatchObject({ status: 422, field: "titulo" })
      expect(mocks.saveDocumentPdf).not.toHaveBeenCalled()
    })

    it("a prévia devolve o PDF sem guardar nem publicar; operador não gera", async () => {
      const response = await previewDocumentAction(written)
      expect(Buffer.from(response.data!.pdfBase64, "base64").subarray(0, 5).toString()).toBe("%PDF-")
      expect(mocks.saveDocumentPdf).not.toHaveBeenCalled()
      expect(mocks.createDocument).not.toHaveBeenCalled()
      mocks.requireAdminSession.mockResolvedValue({ id: 2, papel: ADMIN_ROLE.OPERATOR })
      expect((await previewDocumentAction(written)).status).toBe(403)
    })
  })

  it("exclui a versão sem aceite e revalida a página da corrida", async () => {
    mocks.deleteDocument.mockResolvedValue(undefined)
    const response = await deleteDocumentAction(4, 50)
    expect(response).toMatchObject({ status: 204, title: "Versão excluída" })
    expect(mocks.deleteDocument).toHaveBeenCalledWith(50)
    expect(tags()).toEqual(["event:corrida-x"])
  })

  it("versão com aceite (409) vira mensagem amigável e não revalida", async () => {
    const { ApiError } = await import("@/server/api/api-error")
    mocks.deleteDocument.mockRejectedValue(new ApiError(409, "DOCUMENTO_COM_ACEITE", "aceita"))
    const response = await deleteDocumentAction(4, 50)
    expect(response).toMatchObject({
      status: 409,
      code: "DOCUMENTO_COM_ACEITE",
      title: "Não foi possível excluir a versão",
      error: "Esta versão já foi aceita por atletas e não pode ser excluída. Publique uma nova versão.",
    })
    expect(tags()).toEqual([])
  })

  it("exclusão com id inválido não chama a API; operador não exclui", async () => {
    expect((await deleteDocumentAction(4, 0)).status).toBe(422)
    mocks.requireAdminSession.mockResolvedValue({ id: 2, papel: ADMIN_ROLE.OPERATOR })
    expect((await deleteDocumentAction(4, 50)).status).toBe(403)
    expect(mocks.deleteDocument).not.toHaveBeenCalled()
  })

  it("tamanho: cria em maiúsculas e revalida todas as corridas", async () => {
    mocks.createShirtSize.mockResolvedValue({ id: 9 })
    const response = await createShirtSizeAction({ codigo: "xxgg", descricao: "", ordem: "7", ativo: true })
    expect(response.status).toBe(201)
    expect(mocks.createShirtSize).toHaveBeenCalledWith({ codigo: "XXGG", descricao: null, ordem: 7, ativo: true })
    expect(tags()).toEqual(["events"])
  })

  it("código duplicado (409) aponta para o campo codigo", async () => {
    const { ApiError } = await import("@/server/api/api-error")
    mocks.createShirtSize.mockRejectedValue(new ApiError(409, "CONFLITO_DE_ESTADO", "duplicado"))
    const response = await createShirtSizeAction({ codigo: "GG", descricao: "", ordem: "1", ativo: true })
    expect(response).toMatchObject({ status: 409, field: "codigo", error: "Já existe um tamanho com este código." })
  })

  it("operador não altera tamanhos", async () => {
    mocks.requireAdminSession.mockResolvedValue({ id: 2, papel: ADMIN_ROLE.OPERATOR })
    const response = await updateShirtSizeAction(1, { codigo: "P", descricao: "", ordem: "1", ativo: true })
    expect(response.status).toBe(403)
    expect(mocks.updateShirtSize).not.toHaveBeenCalled()
  })
})
