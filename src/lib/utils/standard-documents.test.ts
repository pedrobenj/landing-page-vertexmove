import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { DOCUMENT_SOURCE } from "@/enums/document-source.enum"
import { DOCUMENT_TYPE } from "@/enums/document-type.enum"

import { applyStandardDocument, getPublishedStandardTypes, getStandardDocumentUrl, STANDARD_DOCUMENTS } from "./standard-documents"

describe("STANDARD_DOCUMENTS", () => {
  it.each(Object.values(STANDARD_DOCUMENTS))("o hash de $path confere com o arquivo em public/", (document) => {
    const file = readFileSync(join(process.cwd(), "public", document.path))
    expect(createHash("sha256").update(file).digest("hex")).toBe(document.hashSha256)
  })

  it("tem a versão no nome do arquivo (o arquivo de uma versão nunca é sobrescrito)", () => {
    for (const document of Object.values(STANDARD_DOCUMENTS)) {
      expect(document.path).toContain(`-v${document.versao}.pdf`)
    }
  })
})

describe("getStandardDocumentUrl", () => {
  it("monta a URL absoluta a partir do site", () => {
    expect(getStandardDocumentUrl(STANDARD_DOCUMENTS[DOCUMENT_TYPE.REGULATION], "https://vertex.example/")).toBe(
      "https://vertex.example/documentos/regulamento-geral-vertex-v1.3.pdf",
    )
  })
})

describe("applyStandardDocument", () => {
  it("preenche versão, título, URL e hash do tipo escolhido e mantém a vigência", () => {
    const form = { tipo: DOCUMENT_TYPE.LIABILITY_TERM, versao: "x", titulo: "", url: "", hashSha256: "", vigenteEm: "2026-12-20T00:00" }
    expect(applyStandardDocument(form, "https://vertex.example")).toEqual({
      tipo: DOCUMENT_TYPE.LIABILITY_TERM,
      fonte: DOCUMENT_SOURCE.FILE,
      versao: "1.2",
      titulo: "Termo de Responsabilidade",
      url: "https://vertex.example/documentos/termo-de-responsabilidade-vertex-v1.2.pdf",
      hashSha256: STANDARD_DOCUMENTS[DOCUMENT_TYPE.LIABILITY_TERM].hashSha256,
      vigenteEm: "2026-12-20T00:00",
    })
  })
})

describe("getPublishedStandardTypes", () => {
  it("só conta o tipo com o mesmo hash da versão padrão", () => {
    const regulation = STANDARD_DOCUMENTS[DOCUMENT_TYPE.REGULATION]
    expect(
      getPublishedStandardTypes([
        { tipo: DOCUMENT_TYPE.REGULATION, hashSha256: regulation.hashSha256 },
        { tipo: DOCUMENT_TYPE.LIABILITY_TERM, hashSha256: regulation.hashSha256 },
      ]),
    ).toEqual([DOCUMENT_TYPE.REGULATION])
    expect(getPublishedStandardTypes([])).toEqual([])
  })
})
