import { describe, expect, it } from "vitest"

import { PRODUCT_TYPE } from "@/enums/product-type.enum"

import { getStoreFilterOptions, parseStoreFilter } from "./store-filter"

describe("store filter", () => {
  it("lista Todos e um filtro por tipo com produto, na ordem do enum", () => {
    const options = getStoreFilterOptions([PRODUCT_TYPE.ACCESSORY, PRODUCT_TYPE.SHIRT, PRODUCT_TYPE.VISOR])
    expect(options.map((option) => [option.label, option.href])).toEqual([
      ["Todos", "/loja"],
      ["Camisas", "/loja?tipo=camisas"],
      ["Viseiras", "/loja?tipo=viseiras"],
      ["Acessórios", "/loja?tipo=acessorios"],
    ])
  })

  it("omite os tipos sem produto", () => {
    const options = getStoreFilterOptions([PRODUCT_TYPE.SHIRT, PRODUCT_TYPE.SHIRT])
    expect(options.map((option) => option.label)).toEqual(["Todos", "Camisas"])
  })

  it("lê o tipo da query", () => {
    expect(parseStoreFilter("camisas")).toBe(PRODUCT_TYPE.SHIRT)
    expect(parseStoreFilter(["camisas", "viseiras"])).toBe(PRODUCT_TYPE.SHIRT)
    expect(parseStoreFilter("viseiras")).toBe(PRODUCT_TYPE.VISOR)
    expect(parseStoreFilter("acessorios")).toBe(PRODUCT_TYPE.ACCESSORY)
  })

  it("ausente ou desconhecido = todos", () => {
    expect(parseStoreFilter(undefined)).toBeNull()
    expect(parseStoreFilter("medalhas")).toBeNull()
  })
})
