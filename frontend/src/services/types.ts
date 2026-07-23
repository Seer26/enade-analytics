export type Ano = 2017 | 2021 | "ambos";
export type AnoEnade = 2017 | 2021;
export type CursoKey = string;

export type FiltrosEnade = {
  anos: AnoEnade[];
  cursos?: CursoKey[];
  ano?: Ano;
  sexo?: ("M" | "F")[];
  faixaIdade?: [number, number];
  situacaoFinanceira?: string[];
  tipoEscola?: string[];
  modalidade?: string[];
  turno?: string[];
  anoIngresso?: [number, number];
  faixaNtGer?: [number, number];
  faixaNtFg?: [number, number];
};

export type RegistroEnade = {
  id: number;
  ano: number;
  co_curso: number;
  no_curso?: string | null;
  tp_sexo: "M" | "F" | null;
  nu_idade: number | null;
  nt_ce: number | null;
  nt_fg: number | null;
  nt_ger: number | null;
  nt_obj_fg: number | null;
  modalidade: string | null;
  turno: string | null;
  ano_ingresso: number | null;
  ano_fim_em: number | null;
  co_ies?: number | null;
  co_munic_curso?: number | null;
  co_uf_curso?: number | null;
  co_regiao_curso?: number | null;
  qe_i09?: string | null;
  qe_i10?: string | null;
  qe_i15?: string | null;
  qe_i17?: string | null;
  qe_i18?: string | null;
  qe_i69?: string | null;
};
