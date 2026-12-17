/** `descontoTipo` da inscrição (backend, migrations 0026, 0027 e 0033): 50% sobre lote + kit. */
export enum DISCOUNT_TYPE {
  SENIOR = "idoso",
  PCD = "pcd",
  /** Acompanhante de pessoa com deficiência (Lei nº 12.933/2013), vinculado a uma inscrição PCD. */
  PCD_COMPANION = "acompanhante_pcd",
}
