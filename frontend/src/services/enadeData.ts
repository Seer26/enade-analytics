import { formatarLocalidade } from "../utils/municipios";
import { api } from "./apiClient";
import type { Ano, AnoEnade, CursoKey, FiltrosEnade, RegistroEnade } from "./types";

export const ANOS_OPCOES: Ano[] = [2017, 2021, "ambos"];
export const ANOS_ENADE: AnoEnade[] = [2017, 2021];

export const CURSOS_LABELS: Record<number, string> = {
  12710: "Ciência da Computação",
  82799: "Sistemas de Informação",
  90651: "Engenharia de Computação",
  1145037: "Licenciatura em Computação",
};

const CURSOS_LOCALIDADE: Record<number, { co_munic_curso: number; co_uf_curso: number }> = {
  12710: { co_munic_curso: 3303302, co_uf_curso: 33 },
  82799: { co_munic_curso: 3304524, co_uf_curso: 33 },
  90651: { co_munic_curso: 3303302, co_uf_curso: 33 },
  1145037: { co_munic_curso: 3304706, co_uf_curso: 33 },
};

export type CursoOption = {
  key: CursoKey;
  co_curso: number;
  co_munic_curso: number | null;
  co_uf_curso: number | null;
  nome: string;
  label: string;
};

export const CURSO_CORES: Record<string, string> = {
  "Ciência da Computação": "#6366f1",
  "Sistemas de Informação": "#10b981",
  "Engenharia da Computação": "#f59e0b",
  "Engenharia de Computação": "#f59e0b",
  "Licenciatura em Computação": "#ef4444",
  "Todos os cursos de Computação": "#1b4f72",
};

export const SEXO_CORES = {
  masculino: "#3b82f6",
  feminino: "#ec4899",
};

export const UF_LABELS: Record<number, string> = {
  11: "RO",
  12: "AC",
  13: "AM",
  14: "RR",
  15: "PA",
  16: "AP",
  17: "TO",
  21: "MA",
  22: "PI",
  23: "CE",
  24: "RN",
  25: "PB",
  26: "PE",
  27: "AL",
  28: "SE",
  29: "BA",
  31: "MG",
  32: "ES",
  33: "RJ",
  35: "SP",
  41: "PR",
  42: "SC",
  43: "RS",
  50: "MS",
  51: "MT",
  52: "GO",
  53: "DF",
};

const LARGE_PAGE_SIZE = 50000;

type RegistrosResponse = {
  registros: RegistroEnade[];
  total: number;
};

export type ResumoDashboard = {
  mediaGeral: number;
  totalAlunos: number;
  mediaFg: number;
  mediaEspecifica: number;
  totalCursos: number;
  anosDisponiveis: number[];
};

export function criarCursoKey({
  co_curso,
  co_munic_curso,
  co_uf_curso,
}: {
  co_curso?: number | string | null;
  co_munic_curso?: number | string | null;
  co_uf_curso?: number | string | null;
}) {
  return `${co_curso ?? ""}-${co_munic_curso ?? ""}-${co_uf_curso ?? ""}`;
}

export function parseCursoKey(key?: CursoKey | number | null) {
  if (key === null || key === undefined || key === "") return null;
  const [cursoRaw, municipioRaw, ufRaw] = String(key).split("-");
  const co_curso = Number(cursoRaw);
  const co_munic_curso = municipioRaw ? Number(municipioRaw) : null;
  const co_uf_curso = ufRaw ? Number(ufRaw) : null;

  if (!Number.isFinite(co_curso)) return null;
  return {
    co_curso,
    co_munic_curso: Number.isFinite(co_munic_curso) ? co_munic_curso : null,
    co_uf_curso: Number.isFinite(co_uf_curso) ? co_uf_curso : null,
  };
}

function normalizarAnos(f: FiltrosEnade) {
  if (f.anos?.length) return f.anos;
  if (f.ano && f.ano !== "ambos") return [f.ano];
  return ANOS_ENADE;
}

function filtrosToQuery(f: FiltrosEnade) {
  const params: Record<string, string | number> = {};
  const anos = normalizarAnos(f);
  if (anos.length) params.anos = anos.join(",");
  if (f.cursos?.length) params.cursos = f.cursos.join(",");
  if (f.sexo?.length) params.sexo = f.sexo.join(",");
  if (f.faixaIdade) {
    params.idadeMin = f.faixaIdade[0];
    params.idadeMax = f.faixaIdade[1];
  }
  if (f.anoIngresso) {
    params.anoIngressoMin = f.anoIngresso[0];
    params.anoIngressoMax = f.anoIngresso[1];
  }
  if (f.faixaNtGer) {
    params.ntGerMin = f.faixaNtGer[0];
    params.ntGerMax = f.faixaNtGer[1];
  }
  if (f.faixaNtFg) {
    params.ntFgMin = f.faixaNtFg[0];
    params.ntFgMax = f.faixaNtFg[1];
  }
  if (f.modalidade?.length) params.modalidade = f.modalidade.join(",");
  if (f.turno?.length) params.turno = f.turno.join(",");
  if (f.situacaoFinanceira?.length) params.qe_i09 = f.situacaoFinanceira.join(",");
  if (f.tipoEscola?.length) params.qe_i17 = f.tipoEscola.join(",");
  return params;
}

function media(values: Array<number | null | undefined>) {
  const validos = values.filter((value): value is number => typeof value === "number");
  if (!validos.length) return 0;
  const total = validos.reduce((acc, value) => acc + value, 0);
  return Number((total / validos.length).toFixed(2));
}

function aggregateBy<T extends string | number>(
  records: RegistroEnade[],
  keySelector: (record: RegistroEnade) => T
) {
  return records.reduce<Map<T, RegistroEnade[]>>((acc, record) => {
    const key = keySelector(record);
    const list = acc.get(key) ?? [];
    list.push(record);
    acc.set(key, list);
    return acc;
  }, new Map<T, RegistroEnade[]>());
}

export function getCursoLabel(cursoId?: number) {
  if (!cursoId) return "Todos os cursos de Computação";
  return CURSOS_LABELS[cursoId] ?? `Curso ${cursoId}`;
}

export function formatarNomeCurso(curso?: Partial<RegistroEnade> | CursoOption | null) {
  if (!curso) return "Todos os cursos de Computação";
  const cursoId = "co_curso" in curso ? curso.co_curso : undefined;
  const nome =
    ("nome" in curso ? curso.nome : undefined) ||
    ("no_curso" in curso ? curso.no_curso?.trim() : undefined) ||
    getCursoLabel(typeof cursoId === "number" ? cursoId : undefined);
  const localidade = formatarLocalidade({
    municipioCodigo: "co_munic_curso" in curso ? curso.co_munic_curso ?? null : null,
    ufSigla: getUfLabel("co_uf_curso" in curso ? curso.co_uf_curso ?? null : null),
  });

  return localidade === "Localidade não informada" ? nome : `${nome} (${localidade})`;
}

export function getUfLabel(ufCode?: number | null) {
  if (!ufCode) return null;
  return UF_LABELS[ufCode] ?? `UF ${ufCode}`;
}

export function formatarLocalidadeCurso(registro?: Partial<RegistroEnade> | null) {
  if (!registro) {
    return "Localidade não informada";
  }

  return formatarLocalidade({
    municipioCodigo: registro.co_munic_curso ?? null,
    ufSigla: getUfLabel(registro.co_uf_curso ?? null),
  });
}

export function getCursoLocationLabel(cursoId?: number, ufCode?: number | null) {
  const curso = getCursoLabel(cursoId ?? undefined);
  const uf = getUfLabel(ufCode);
  return uf ? `${curso} (${uf})` : curso;
}

export function getCursoLocationDetails(registro?: Partial<RegistroEnade> | null) {
  const localidade = formatarLocalidadeCurso(registro);
  return localidade === "Localidade não informada" ? null : localidade;
}

export function getCursoLabelComLocalidade(cursoId?: number | string | null): string {
  if (typeof cursoId === "string") {
    const option = getCursoOptionByKey(cursoId);
    return option?.label ?? getCursoLabelComLocalidade(parseCursoKey(cursoId)?.co_curso);
  }

  const curso = getCursoLabel(cursoId ?? undefined);
  if (!cursoId) return curso;

  const localidade = CURSOS_LOCALIDADE[cursoId];
  if (!localidade) return curso;

  return `${curso} (${formatarLocalidade({
    municipioCodigo: localidade.co_munic_curso,
    ufSigla: getUfLabel(localidade.co_uf_curso),
  })})`;
}

export const CURSOS_OPCOES: CursoOption[] = Object.entries(CURSOS_LABELS).map(
  ([id, nome]) => {
    const co_curso = Number(id);
    const localidade = CURSOS_LOCALIDADE[co_curso];
    const optionBase = {
      co_curso,
      co_munic_curso: localidade?.co_munic_curso ?? null,
      co_uf_curso: localidade?.co_uf_curso ?? null,
      nome,
    };

    return {
      ...optionBase,
      key: criarCursoKey(optionBase),
      label: formatarNomeCurso(optionBase),
    };
  }
);

export function getCursosOptions() {
  return CURSOS_OPCOES.map((curso) => [curso.key, curso.label] as [string, string]);
}

export function getCursoOptionByKey(key?: CursoKey | number | null) {
  const parsed = parseCursoKey(key);
  if (!parsed) return null;
  return (
    CURSOS_OPCOES.find(
      (curso) =>
        curso.co_curso === parsed.co_curso &&
        curso.co_munic_curso === parsed.co_munic_curso &&
        curso.co_uf_curso === parsed.co_uf_curso
    ) ?? CURSOS_OPCOES.find((curso) => curso.co_curso === parsed.co_curso) ?? null
  );
}

export function getCursoColor(cursoNome: string) {
  return CURSO_CORES[cursoNome] ?? "#6366f1";
}

export async function getRegistrosPaginados(
  filtros: FiltrosEnade,
  page: number,
  pageSize: number
) {
  const params = { ...filtrosToQuery(filtros), page, pageSize };
  const { data } = await api.get("/registros", { params });
  return data as RegistrosResponse;
}

export async function getTodosRegistrosFiltrados(filtros: FiltrosEnade) {
  const params = { ...filtrosToQuery(filtros), page: 1, pageSize: LARGE_PAGE_SIZE };
  const { data } = await api.get("/registros", { params });
  return (data as RegistrosResponse).registros;
}

export async function getResumoDashboard(filtros: FiltrosEnade): Promise<ResumoDashboard> {
  const registros = await getTodosRegistrosFiltrados(filtros);
  return {
    mediaGeral: media(registros.map((item) => item.nt_ger)),
    totalAlunos: registros.length,
    mediaFg: media(registros.map((item) => item.nt_fg)),
    mediaEspecifica: media(registros.map((item) => item.nt_ce)),
    totalCursos: new Set(registros.map((item) => item.co_curso)).size,
    anosDisponiveis: Array.from(new Set(registros.map((item) => item.ano))).sort(),
  };
}

export async function getDistribuicaoAlunosPorAno(filtros: FiltrosEnade) {
  const registros = await getTodosRegistrosFiltrados(filtros);
  return Array.from(aggregateBy(registros, (item) => item.ano).entries())
    .map(([ano, items]) => ({ ano, total: items.length }))
    .sort((a, b) => a.ano - b.ano);
}

export async function getMediaNtGerPorCurso(filtros: FiltrosEnade) {
  const registros = await getTodosRegistrosFiltrados(filtros);
  return Array.from(aggregateBy(registros, (item) => item.co_curso).entries())
    .map(([cursoId, items]) => ({
      cursoId,
      curso: formatarNomeCurso(items[0]),
      media_nt_ger: media(items.map((item) => item.nt_ger)),
      fill: getCursoColor(getCursoLabel(cursoId)),
    }))
    .sort((a, b) => a.curso.localeCompare(b.curso));
}

export async function getMediaNtFgPorAno(filtros: FiltrosEnade) {
  const registros = await getTodosRegistrosFiltrados(filtros);
  return Array.from(aggregateBy(registros, (item) => item.ano).entries())
    .map(([ano, items]) => ({
      ano,
      media_nt_fg: media(items.map((item) => item.nt_fg)),
    }))
    .sort((a, b) => a.ano - b.ano);
}

export async function getDistribuicaoSexoPorAno(filtros: FiltrosEnade) {
  const registros = await getTodosRegistrosFiltrados(filtros);
  return Array.from(aggregateBy(registros, (item) => item.ano).entries())
    .map(([ano, items]) => ({
      ano,
      M: items.filter((item) => item.tp_sexo === "M").length,
      F: items.filter((item) => item.tp_sexo === "F").length,
    }))
    .sort((a, b) => a.ano - b.ano);
}

export async function getDistribuicaoIdadePorFaixa(filtros: FiltrosEnade) {
  const registros = await getTodosRegistrosFiltrados(filtros);
  const faixas = [
    { label: "18-24", min: 18, max: 24 },
    { label: "25-29", min: 25, max: 29 },
    { label: "30-39", min: 30, max: 39 },
    { label: "40+", min: 40, max: 120 },
  ];

  return faixas.map((faixa) => {
    const dentroFaixa = registros.filter(
      (item) =>
        typeof item.nu_idade === "number" &&
        item.nu_idade >= faixa.min &&
        item.nu_idade <= faixa.max
    );

    return {
      faixa: faixa.label,
      total: dentroFaixa.length,
      ano2017: dentroFaixa.filter((item) => item.ano === 2017).length,
      ano2021: dentroFaixa.filter((item) => item.ano === 2021).length,
    };
  });
}
