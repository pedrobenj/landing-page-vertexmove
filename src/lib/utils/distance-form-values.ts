import type { DistanceFormInput } from "@/lib/validations/distance.schema"
import type { Distance } from "@/types/api/distance.interface"

/** Regra do Vertex (2026-12-17): 5 vagas com desconto para PCD e 5 para idosos; editável em cada distância. */
const DEFAULT_DISCOUNT_SPOTS = "5"

/** Formulário vazio de nova distância; a ordem sugerida vem depois das existentes. */
export function getEmptyDistanceForm(nextOrder: number): DistanceFormInput {
  return {
    nome: "",
    descricao: "",
    distanciaMetros: "",
    capacidadeTotal: "",
    vagasPcd: DEFAULT_DISCOUNT_SPOTS,
    vagasIdoso: DEFAULT_DISCOUNT_SPOTS,
    horarioLargada: "",
    percursoUrl: "",
    ordem: String(nextOrder),
    ativo: true,
  }
}

/** Distância da API → valores do formulário. */
export function toDistanceFormValues(distance: Distance): DistanceFormInput {
  return {
    nome: distance.nome,
    descricao: distance.descricao ?? "",
    distanciaMetros: String(distance.distanciaMetros),
    capacidadeTotal: String(distance.capacidadeTotal),
    vagasPcd: distance.vagasPcd == null ? "" : String(distance.vagasPcd),
    vagasIdoso: distance.vagasIdoso == null ? "" : String(distance.vagasIdoso),
    horarioLargada: distance.horarioLargada ?? "",
    percursoUrl: distance.percursoUrl ?? "",
    ordem: String(distance.ordem),
    ativo: distance.ativo,
  }
}
