import { beforeEach, describe, expect, it, vi } from "vitest"

import { ADMIN_ROLE } from "@/enums/admin-role.enum"

const mocks = vi.hoisted(() => ({ requireAdminSession: vi.fn(), isImageStorageConfigured: vi.fn(), saveImage: vi.fn() }))

vi.mock("next/navigation", () => ({ unstable_rethrow: () => {} }))
vi.mock("@/server/api/require-admin-session", () => ({ requireAdminSession: mocks.requireAdminSession }))
vi.mock("@/server/storage/image-storage", () => ({
  isImageStorageConfigured: mocks.isImageStorageConfigured,
  saveImage: mocks.saveImage,
}))

const { uploadAdminImageAction } = await import("./admin-images")

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3])

function form(content: BlobPart | null, type = "image/jpeg"): FormData {
  const data = new FormData()
  if (content !== null) data.set("foto", new File([content], "foto.jpg", { type }))
  return data
}

describe("uploadAdminImageAction", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.requireAdminSession.mockResolvedValue({ id: 1, papel: ADMIN_ROLE.ADMIN })
    mocks.isImageStorageConfigured.mockReturnValue(true)
    mocks.saveImage.mockResolvedValue("https://loja.public.blob.vercel-storage.com/corridas/a.jpg")
  })

  it("guarda a foto e devolve a URL", async () => {
    expect(await uploadAdminImageAction("produtos", form(JPEG))).toEqual({
      status: 201,
      data: { url: "https://loja.public.blob.vercel-storage.com/corridas/a.jpg" },
    })
    expect(mocks.saveImage).toHaveBeenCalledWith("produtos", JPEG, "image/jpeg")
  })

  it("recusa arquivo ausente, grande demais ou que não é foto (mesmo com tipo falso)", async () => {
    expect(await uploadAdminImageAction("produtos", form(null))).toMatchObject({ status: 422 })
    expect(await uploadAdminImageAction("produtos", form(new Uint8Array(3_500_001)))).toMatchObject({ status: 413 })
    expect(await uploadAdminImageAction("produtos", form("<svg onload=alert(1)>"))).toMatchObject({ status: 422 })
    expect(mocks.saveImage).not.toHaveBeenCalled()
  })

  it("cadastro desconhecido não vira pasta", async () => {
    expect(await uploadAdminImageAction("../x" as never, form(JPEG))).toMatchObject({ status: 422 })
    expect(mocks.saveImage).not.toHaveBeenCalled()
  })

  it("operador não envia foto", async () => {
    mocks.requireAdminSession.mockResolvedValue({ id: 2, papel: ADMIN_ROLE.OPERATOR })
    expect(await uploadAdminImageAction("produtos", form(JPEG))).toMatchObject({ status: 403 })
  })

  it("sem armazenamento configurado avisa, e falha do armazenamento não vaza detalhe", async () => {
    mocks.isImageStorageConfigured.mockReturnValue(false)
    expect(await uploadAdminImageAction("produtos", form(JPEG))).toMatchObject({ status: 503 })
    mocks.isImageStorageConfigured.mockReturnValue(true)
    mocks.saveImage.mockRejectedValue(new Error("token vercel_blob_rw_x"))
    const failed = await uploadAdminImageAction("produtos", form(JPEG))
    expect(failed.status).toBe(500)
    expect(JSON.stringify(failed)).not.toContain("vercel_blob")
  })
})
