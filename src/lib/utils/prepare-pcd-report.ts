import { detectPcdReportType, MAX_PCD_REPORT_BYTES } from "./pcd-report"
import { resizeImage } from "./resize-image"

/**
 * Arquivo escolhido → arquivo a enviar: o PDF vai como está e a foto é reduzida no navegador (JPEG, sem
 * metadados como a localização). `null` = não é PDF nem foto, ou passa do limite.
 */
export async function preparePcdReport(file: File): Promise<File | null> {
  const head = new Uint8Array(await file.slice(0, 8).arrayBuffer())
  const isPdf = detectPcdReportType(head) === "application/pdf"
  const report = isPdf ? file : await resizeImage(file).catch(() => null)
  return report && report.size > 0 && report.size <= MAX_PCD_REPORT_BYTES ? report : null
}
