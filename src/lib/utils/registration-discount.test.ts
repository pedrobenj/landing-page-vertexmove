import { describe, expect, it } from "vitest"

import { DISCOUNT_TYPE } from "@/enums/discount-type.enum"

import { getDiscountCents, getRegistrationDiscount, isSeniorOnDate } from "./registration-discount"

describe("registration-discount", () => {
  it("considera a idade na data da prova", () => {
    expect(isSeniorOnDate("06/12/1966", "2026-12-06")).toBe(true)
    expect(isSeniorOnDate("07/12/1966", "2026-12-06")).toBe(false)
    expect(isSeniorOnDate("", "2026-12-06")).toBe(false)
  })

  const EVENT_DATE = "2026-12-06"
  const senior = { dataNascimento: "01/01/1950" }
  const adult = { dataNascimento: "01/01/1990" }

  it("não acumula: idoso, depois PCD", () => {
    expect(getRegistrationDiscount({ ...senior, pcd: true }, EVENT_DATE).type).toBe(DISCOUNT_TYPE.SENIOR)
    expect(getRegistrationDiscount({ ...adult, pcd: true }, EVENT_DATE).type).toBe(DISCOUNT_TYPE.PCD)
    expect(getRegistrationDiscount(adult, EVENT_DATE)).toEqual({ type: null, soldOut: false })
  })

  it("vagas com desconto esgotadas: valor integral, com cada grupo no seu limite", () => {
    const pcdSoldOut = { pcd: true, idoso: false }
    const seniorSoldOut = { pcd: false, idoso: true }
    expect(getRegistrationDiscount({ ...adult, pcd: true }, EVENT_DATE, pcdSoldOut)).toEqual({ type: null, soldOut: true })
    expect(getRegistrationDiscount(senior, EVENT_DATE, pcdSoldOut).type).toBe(DISCOUNT_TYPE.SENIOR)
    expect(getRegistrationDiscount(senior, EVENT_DATE, seniorSoldOut)).toEqual({ type: null, soldOut: true })
    expect(getRegistrationDiscount({ ...senior, pcd: true }, EVENT_DATE, seniorSoldOut).type).toBe(DISCOUNT_TYPE.PCD)
    // Sem direito a desconto, o esgotamento não interessa.
    expect(getRegistrationDiscount(adult, EVENT_DATE, pcdSoldOut).soldOut).toBe(false)
  })

  it("50% do total, meio centavo para cima", () => {
    expect(getDiscountCents(10000)).toBe(5000)
    expect(getDiscountCents(8001)).toBe(4001)
  })
})
