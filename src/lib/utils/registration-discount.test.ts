import { describe, expect, it } from "vitest"

import { DISCOUNT_TYPE } from "@/enums/discount-type.enum"

import { getDiscountCents, getRegistrationDiscountType, isSeniorOnDate } from "./registration-discount"

describe("registration-discount", () => {
  it("considera a idade na data da prova", () => {
    expect(isSeniorOnDate("06/12/1966", "2026-12-06")).toBe(true)
    expect(isSeniorOnDate("07/12/1966", "2026-12-06")).toBe(false)
    expect(isSeniorOnDate("", "2026-12-06")).toBe(false)
  })

  it("idoso tem precedência sobre PCD e não acumula", () => {
    expect(getRegistrationDiscountType("01/01/1950", "2026-12-06", true)).toBe(DISCOUNT_TYPE.SENIOR)
    expect(getRegistrationDiscountType("01/01/1990", "2026-12-06", true)).toBe(DISCOUNT_TYPE.PCD)
    expect(getRegistrationDiscountType("01/01/1990", "2026-12-06", false)).toBeNull()
  })

  it("acompanhante de PCD só sem desconto de idoso ou PCD", () => {
    expect(getRegistrationDiscountType("01/01/1990", "2026-12-06", false, true)).toBe(DISCOUNT_TYPE.PCD_COMPANION)
    expect(getRegistrationDiscountType("01/01/1990", "2026-12-06", true, true)).toBe(DISCOUNT_TYPE.PCD)
    expect(getRegistrationDiscountType("01/01/1950", "2026-12-06", false, true)).toBe(DISCOUNT_TYPE.SENIOR)
  })

  it("50% do lote, meio centavo para cima", () => {
    expect(getDiscountCents(10000)).toBe(5000)
    expect(getDiscountCents(8001)).toBe(4001)
  })
})
