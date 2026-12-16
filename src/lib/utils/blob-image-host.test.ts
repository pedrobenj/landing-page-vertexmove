import { describe, expect, it } from "vitest"

import { getBlobImageHost } from "./blob-image-host"

describe("getBlobImageHost", () => {
  it("tira o id da loja do token ou de BLOB_STORE_ID", () => {
    expect(getBlobImageHost({ BLOB_READ_WRITE_TOKEN: "vercel_blob_rw_AbC123_segredo" })).toBe("abc123.public.blob.vercel-storage.com")
    expect(getBlobImageHost({ BLOB_STORE_ID: "store_AbC123" })).toBe("abc123.public.blob.vercel-storage.com")
  })

  it("sem configuração ou com valor estranho não libera nada", () => {
    expect(getBlobImageHost({})).toBeNull()
    expect(getBlobImageHost({ BLOB_READ_WRITE_TOKEN: "", BLOB_STORE_ID: "" })).toBeNull()
    expect(getBlobImageHost({ BLOB_STORE_ID: "*.evil.com/" })).toBeNull()
  })
})
