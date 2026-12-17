import { describe, expect, it } from "vitest"

import { detectPcdReportType } from "./pcd-report"

describe("detectPcdReportType", () => {
  it("reconhece PDF, JPG e PNG pelos bytes e recusa o resto", () => {
    expect(detectPcdReportType(new TextEncoder().encode("%PDF-1.7"))).toBe("application/pdf")
    expect(detectPcdReportType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg")
    expect(detectPcdReportType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("image/png")
    expect(detectPcdReportType(new TextEncoder().encode("<html>"))).toBeNull()
    expect(detectPcdReportType(new Uint8Array())).toBeNull()
  })
})
