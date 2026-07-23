import {
  CURSO_CORES,
  SEXO_CORES,
  criarCursoKey,
  getCursoLabel,
  getCursoLocationDetails,
  getCursoLocationLabel,
  getUfLabel,
} from "../services/enadeData";
import type { RegistroEnade } from "../services/types";
import {
  getSocioeconomicAnswer,
  isValidSocioeconomicCode,
  type SocioeconomicQuestionKey,
} from "./socioeconomicMappings";

export const ANO_CORES = {
  2017: "#93c5fd",
  2021: "#1d4ed8",
} as const;

export const FAIXAS_ETARIAS = [
  { key: "18-24", min: 18, max: 24 },
  { key: "25-29", min: 25, max: 29 },
  { key: "30-39", min: 30, max: 39 },
  { key: "40+", min: 40, max: 120 },
] as const;

export type CursoResumo = {
  cursoId: number;
  curso: string;
  cursoBase: string;
  localidade: string | null;
  mediaGeral: number;
  mediaFg: number;
  mediaEspecifica: number;
  totalAlunos: number;
  percentual: number;
  fill: string;
};

export type SexoResumo = {
  sexo: string;
  total: number;
  percentual: number;
  mediaGeral: number;
  mediaFg: number;
  mediaEspecifica: number;
  fill: string;
};

export type CursoSexoResumo = {
  curso: string;
  masculinoQtd: number;
  femininoQtd: number;
  masculinoPct: number;
  femininoPct: number;
  masculinoMediaGeral: number;
  femininoMediaGeral: number;
  masculinoMediaFg: number;
  femininoMediaFg: number;
  masculinoMediaEspecifica: number;
  femininoMediaEspecifica: number;
};

export type AnoResumo = {
  ano: number;
  mediaGeral: number;
  mediaFg: number;
  mediaEspecifica: number;
  totalAlunos: number;
};

export type FaixaResumo = {
  faixa: string;
  total: number;
  mediaGeral: number;
  mediaFg: number;
  mediaEspecifica: number;
  masculino: number;
  feminino: number;
  ano2017: number;
  ano2021: number;
};

export type CursoFaixaResumo = {
  curso: string;
  predominante: string;
  "18-24": number;
  "25-29": number;
  "30-39": number;
  "40+": number;
};

export type VariacaoResumo = {
  value: number;
  label: string;
  positive: boolean;
};

export type PermanenciaSexoResumo = {
  sexo: string;
  ate3Anos: number;
  entre4e6Anos: number;
  seteOuMaisAnos: number;
  permanenciaEstimadaPct: number;
  tempoMedioAteEnade: number;
  fill: string;
};

export type IngressoAnoResumo = {
  anoIngresso: number;
  masculino: number;
  feminino: number;
  total: number;
};

export type IngressoAnoCursoSexoResumo = {
  anoIngresso: number;
  cursoId: number;
  curso: string;
  localidade: string | null;
  masculino: number;
  feminino: number;
  total: number;
};

export type MediaCursoAnoResumo = {
  curso: string;
  ano: number;
  mediaGeral: number;
  total: number;
};

export type MetricaDesempenhoResumo = {
  indicador: string;
  media: number;
};

export type FaixaEtariaPerfilResumo = {
  faixa: string;
  total: number;
};

export type LocalidadeResumo = {
  localidade: string;
  total: number;
  mediaGeral: number;
};

export type TempoEstimadoResumo = {
  grupo: string;
  tempoMedio: number;
  total: number;
};

export type RespostaSocioeconomicaResumo = {
  codigo: string;
  resposta: string;
  total: number;
  percentual: number;
};

export type RespostaSocioeconomicaCursoResumo = {
  curso: string;
  alternativa: string;
  codigo: string;
  total: number;
  percentual: number;
};

export type MediaNotaSocioeconomicaResumo = {
  codigo: string;
  resposta: string;
  mediaNtGer: number;
  total: number;
};

function media(values: Array<number | null | undefined>) {
  const validos = values.filter((value): value is number => typeof value === "number");
  if (!validos.length) return 0;
  const total = validos.reduce((acc, value) => acc + value, 0);
  return Number((total / validos.length).toFixed(2));
}

function percentual(value: number, total: number) {
  if (!total) return 0;
  return Number(((value / total) * 100).toFixed(2));
}

function groupBy<T extends string | number>(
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

function getFaixaKey(idade: number | null) {
  if (typeof idade !== "number") return null;
  return FAIXAS_ETARIAS.find((faixa) => idade >= faixa.min && idade <= faixa.max)?.key ?? null;
}

function getFaixaEtariaTcc(idade: number | null) {
  if (typeof idade !== "number") return null;
  if (idade <= 20) return "Até 20 anos";
  if (idade <= 25) return "21 a 25 anos";
  if (idade <= 30) return "26 a 30 anos";
  if (idade <= 40) return "31 a 40 anos";
  return "Acima de 40 anos";
}

function getCursoLocalidade(items: RegistroEnade[]) {
  const ufMaisFrequente = Array.from(
    items.reduce<Map<number, number>>((acc, item) => {
      if (!item.co_uf_curso) return acc;
      acc.set(item.co_uf_curso, (acc.get(item.co_uf_curso) ?? 0) + 1);
      return acc;
    }, new Map<number, number>())
  ).sort((a, b) => b[1] - a[1])[0]?.[0];

  return getUfLabel(ufMaisFrequente);
}

function getCursoDisplayLabel(cursoId: number, items: RegistroEnade[]) {
  const curso = items.find((item) => item.no_curso)?.no_curso?.trim() || getCursoLabel(cursoId);
  const referencia = items.find(
    (item) => item.co_uf_curso || item.co_munic_curso || item.co_ies || item.co_regiao_curso
  );
  const localidade = getCursoLocationDetails(referencia);

  if (!localidade) {
    const uf = Array.from(
      items.reduce<Map<number, number>>((acc, item) => {
        if (!item.co_uf_curso) return acc;
        acc.set(item.co_uf_curso, (acc.get(item.co_uf_curso) ?? 0) + 1);
        return acc;
      }, new Map<number, number>())
    ).sort((a, b) => b[1] - a[1])[0]?.[0];

    return getCursoLocationLabel(cursoId, uf ?? null);
  }

  return `${curso} (${localidade})`;
}

function getSocioeconomicCode(record: RegistroEnade, campo: SocioeconomicQuestionKey) {
  const value = record[campo];
  if (!isValidSocioeconomicCode(value)) return null;
  return String(value).trim().toUpperCase();
}

function getAnosAteEnade(record: RegistroEnade) {
  if (typeof record.ano_ingresso !== "number") return null;
  return record.ano - record.ano_ingresso;
}

function getTempoNoCurso(record: RegistroEnade) {
  const tempo = getAnosAteEnade(record);
  if (typeof tempo !== "number" || tempo < 0 || tempo > 30) return null;
  return tempo;
}

function getTempoAteGraduacao(record: RegistroEnade) {
  if (typeof record.ano_ingresso !== "number" || typeof record.ano_fim_em !== "number") {
    return null;
  }
  const tempo = record.ano_ingresso - record.ano_fim_em;
  if (tempo < 0 || tempo > 40) return null;
  return tempo;
}

function getTempoAteGraduacaoFaixa(tempo: number | null) {
  if (typeof tempo !== "number") return null;
  if (tempo <= 1) return "0 a 1 ano";
  if (tempo <= 3) return "2 a 3 anos";
  if (tempo <= 5) return "4 a 5 anos";
  return "Mais de 5 anos";
}

function isIngressoRecente(record: RegistroEnade) {
  const anos = getAnosAteEnade(record);
  return typeof anos === "number" && anos >= 0 && anos <= 2;
}

function isConclusaoEstimada(record: RegistroEnade) {
  const anos = getAnosAteEnade(record);
  return typeof anos === "number" && anos >= 3 && anos <= 6;
}

function isTrajetoriaProlongada(record: RegistroEnade) {
  const anos = getAnosAteEnade(record);
  return typeof anos === "number" && anos >= 7;
}

export function getCursoColor(cursoNome: string) {
  return CURSO_CORES[cursoNome] ?? "#6366f1";
}

export function buildResumoGeral(records: RegistroEnade[]) {
  const comNota = records.filter((item) => typeof item.nt_ger === "number");
  return {
    mediaGeral: media(records.map((item) => item.nt_ger)),
    mediaFg: media(records.map((item) => item.nt_fg)),
    mediaEspecifica: media(records.map((item) => item.nt_ce)),
    totalAlunos: records.length,
    totalComNotaValida: comNota.length,
    totalCursos: new Set(records.map((item) => item.co_curso)).size,
    anosDisponiveis: Array.from(new Set(records.map((item) => item.ano))).sort(),
  };
}

export function buildCursoResumo(records: RegistroEnade[]): CursoResumo[] {
  const total = records.length;

  return Array.from(groupBy(records, (item) => criarCursoKey(item)).entries())
    .map(([, items]) => {
      const cursoId = items[0]?.co_curso ?? 0;
      const cursoBase = getCursoLabel(cursoId);
      const curso = getCursoDisplayLabel(cursoId, items);
      return {
        cursoId,
        curso,
        cursoBase,
        localidade: getCursoLocalidade(items),
        mediaGeral: media(items.map((item) => item.nt_ger)),
        mediaFg: media(items.map((item) => item.nt_fg)),
        mediaEspecifica: media(items.map((item) => item.nt_ce)),
        totalAlunos: items.length,
        percentual: percentual(items.length, total),
        fill: getCursoColor(cursoBase),
      };
    })
    .sort((a, b) => b.mediaGeral - a.mediaGeral);
}

export function buildCursoBaseResumo(records: RegistroEnade[]): CursoResumo[] {
  const total = records.length;

  return Array.from(groupBy(records, (item) => item.co_curso).entries())
    .map(([cursoId, items]) => {
      const cursoBase = getCursoLabel(cursoId);
      return {
        cursoId,
        curso: cursoBase,
        cursoBase,
        localidade: null,
        mediaGeral: media(items.map((item) => item.nt_ger)),
        mediaFg: media(items.map((item) => item.nt_fg)),
        mediaEspecifica: media(items.map((item) => item.nt_ce)),
        totalAlunos: items.length,
        percentual: percentual(items.length, total),
        fill: getCursoColor(cursoBase),
      };
    })
    .sort((a, b) => b.totalAlunos - a.totalAlunos);
}

export function buildSexoResumo(records: RegistroEnade[]): SexoResumo[] {
  const masculinos = records.filter((item) => item.tp_sexo === "M");
  const femininos = records.filter((item) => item.tp_sexo === "F");
  const totalSexo = masculinos.length + femininos.length;

  return [
    {
      sexo: "Masculino",
      total: masculinos.length,
      percentual: percentual(masculinos.length, totalSexo),
      mediaGeral: media(masculinos.map((item) => item.nt_ger)),
      mediaFg: media(masculinos.map((item) => item.nt_fg)),
      mediaEspecifica: media(masculinos.map((item) => item.nt_ce)),
      fill: SEXO_CORES.masculino,
    },
    {
      sexo: "Feminino",
      total: femininos.length,
      percentual: percentual(femininos.length, totalSexo),
      mediaGeral: media(femininos.map((item) => item.nt_ger)),
      mediaFg: media(femininos.map((item) => item.nt_fg)),
      mediaEspecifica: media(femininos.map((item) => item.nt_ce)),
      fill: SEXO_CORES.feminino,
    },
  ];
}

export function buildRankingCursos(
  cursos: CursoResumo[],
  metric: "mediaGeral" | "mediaFg" | "mediaEspecifica" | "totalAlunos"
) {
  return [...cursos].sort((a, b) => Number(b[metric]) - Number(a[metric]));
}

export function buildCursoSexoResumo(records: RegistroEnade[]): CursoSexoResumo[] {
  return Array.from(groupBy(records, (item) => criarCursoKey(item)).entries())
    .map(([, items]) => {
      const cursoId = items[0]?.co_curso ?? 0;
      const masculinos = items.filter((item) => item.tp_sexo === "M");
      const femininos = items.filter((item) => item.tp_sexo === "F");
      const totalSexo = masculinos.length + femininos.length;

      return {
        curso: getCursoDisplayLabel(cursoId, items),
        masculinoQtd: masculinos.length,
        femininoQtd: femininos.length,
        masculinoPct: percentual(masculinos.length, totalSexo),
        femininoPct: percentual(femininos.length, totalSexo),
        masculinoMediaGeral: media(masculinos.map((item) => item.nt_ger)),
        femininoMediaGeral: media(femininos.map((item) => item.nt_ger)),
        masculinoMediaFg: media(masculinos.map((item) => item.nt_fg)),
        femininoMediaFg: media(femininos.map((item) => item.nt_fg)),
        masculinoMediaEspecifica: media(masculinos.map((item) => item.nt_ce)),
        femininoMediaEspecifica: media(femininos.map((item) => item.nt_ce)),
      };
    })
    .sort((a, b) => a.curso.localeCompare(b.curso));
}

export function buildAnoResumo(records: RegistroEnade[]): AnoResumo[] {
  return Array.from(groupBy(records, (item) => item.ano).entries())
    .map(([ano, items]) => ({
      ano,
      mediaGeral: media(items.map((item) => item.nt_ger)),
      mediaFg: media(items.map((item) => item.nt_fg)),
      mediaEspecifica: media(items.map((item) => item.nt_ce)),
      totalAlunos: items.length,
    }))
    .sort((a, b) => a.ano - b.ano);
}

export function buildFaixaResumo(records: RegistroEnade[]): FaixaResumo[] {
  return FAIXAS_ETARIAS.map((faixa) => {
    const items = records.filter((item) => getFaixaKey(item.nu_idade) === faixa.key);
    return {
      faixa: faixa.key,
      total: items.length,
      mediaGeral: media(items.map((item) => item.nt_ger)),
      mediaFg: media(items.map((item) => item.nt_fg)),
      mediaEspecifica: media(items.map((item) => item.nt_ce)),
      masculino: items.filter((item) => item.tp_sexo === "M").length,
      feminino: items.filter((item) => item.tp_sexo === "F").length,
      ano2017: items.filter((item) => item.ano === 2017).length,
      ano2021: items.filter((item) => item.ano === 2021).length,
    };
  });
}

export function buildCursoFaixaResumo(records: RegistroEnade[]): CursoFaixaResumo[] {
  return Array.from(groupBy(records, (item) => criarCursoKey(item)).entries())
    .map(([, items]) => {
      const cursoId = items[0]?.co_curso ?? 0;
      const faixaTotals = FAIXAS_ETARIAS.reduce<Record<string, number>>((acc, faixa) => {
        acc[faixa.key] = items.filter((item) => getFaixaKey(item.nu_idade) === faixa.key).length;
        return acc;
      }, {});

      const predominante =
        Object.entries(faixaTotals).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Sem faixa";

      return {
        curso: getCursoDisplayLabel(cursoId, items),
        predominante,
        "18-24": faixaTotals["18-24"] ?? 0,
        "25-29": faixaTotals["25-29"] ?? 0,
        "30-39": faixaTotals["30-39"] ?? 0,
        "40+": faixaTotals["40+"] ?? 0,
      };
    })
    .sort((a, b) => a.curso.localeCompare(b.curso));
}

export function buildCursoAnoSerie(
  records: RegistroEnade[],
  metric: "mediaGeral" | "totalAlunos"
) {
  const cursos = buildCursoResumo(records).map((item) => ({
    id: item.cursoId,
    label: item.curso,
  }));
  const grouped = Array.from(groupBy(records, (item) => item.ano).entries()).sort(
    (a, b) => a[0] - b[0]
  );

  return grouped.map(([ano, items]) => {
    const row: Record<string, number | string> = { ano };

    cursos.forEach((curso) => {
      const cursoItems = items.filter((item) => item.co_curso === curso.id);
      row[curso.label] =
        metric === "totalAlunos"
          ? cursoItems.length
          : media(cursoItems.map((item) => item.nt_ger));
    });

    return row;
  });
}

export function buildMediaGeralCursoAno(records: RegistroEnade[]): MediaCursoAnoResumo[] {
  return Array.from(groupBy(records, (item) => `${criarCursoKey(item)}-${item.ano}`).entries())
    .map(([, items]) => {
      const first = items[0];
      const cursoId = first?.co_curso ?? 0;
      return {
        curso: getCursoDisplayLabel(cursoId, items),
        ano: first?.ano ?? 0,
        mediaGeral: media(items.map((item) => item.nt_ger)),
        total: items.filter((item) => typeof item.nt_ger === "number").length,
      };
    })
    .filter((item) => item.total > 0)
    .sort((a, b) => a.curso.localeCompare(b.curso) || a.ano - b.ano);
}

export function buildMediaGeralCursoAnoPivot(records: RegistroEnade[]) {
  const rows = new Map<string, Record<string, number | string>>();
  buildMediaGeralCursoAno(records).forEach((item) => {
    const row = rows.get(item.curso) ?? { curso: item.curso };
    row[String(item.ano)] = item.mediaGeral;
    rows.set(item.curso, row);
  });
  return Array.from(rows.values());
}

export function buildMetricasDesempenho(records: RegistroEnade[]): MetricaDesempenhoResumo[] {
  return [
    { indicador: "Nota geral", media: media(records.map((item) => item.nt_ger)) },
    { indicador: "Formação geral", media: media(records.map((item) => item.nt_fg)) },
    { indicador: "Componente específico", media: media(records.map((item) => item.nt_ce)) },
  ];
}

export function buildDesempenhoSexo(records: RegistroEnade[]) {
  return buildSexoResumo(records).map((item) => ({
    sexo: item.sexo,
    mediaGeral: item.mediaGeral,
    mediaFg: item.mediaFg,
    mediaEspecifica: item.mediaEspecifica,
    total: item.total,
  }));
}

export function buildFaixaEtariaPerfil(records: RegistroEnade[]): FaixaEtariaPerfilResumo[] {
  const ordem = ["Até 20 anos", "21 a 25 anos", "26 a 30 anos", "31 a 40 anos", "Acima de 40 anos"];
  return ordem.map((faixa) => ({
    faixa,
    total: records.filter((item) => getFaixaEtariaTcc(item.nu_idade) === faixa).length,
  }));
}

export function buildFaixaEtariaCurso(records: RegistroEnade[]) {
  const faixas = ["Até 20 anos", "21 a 25 anos", "26 a 30 anos", "31 a 40 anos", "Acima de 40 anos"];
  return Array.from(groupBy(records, (item) => criarCursoKey(item)).entries())
    .map(([, items]) => {
      const cursoId = items[0]?.co_curso ?? 0;
      const row: Record<string, number | string> = { curso: getCursoDisplayLabel(cursoId, items) };
      faixas.forEach((faixa) => {
        row[faixa] = items.filter((item) => getFaixaEtariaTcc(item.nu_idade) === faixa).length;
      });
      return row;
    })
    .sort((a, b) => String(a.curso).localeCompare(String(b.curso)));
}

export function buildIngressoCursoResumo(records: RegistroEnade[]) {
  return Array.from(
    groupBy(
      records.filter((item) => typeof item.ano_ingresso === "number"),
      (item) => `${criarCursoKey(item)}-${item.ano_ingresso}`
    ).entries()
  )
    .map(([, items]) => {
      const first = items[0];
      const cursoId = first?.co_curso ?? 0;
      const curso = getCursoDisplayLabel(cursoId, items);
      return {
        curso,
        anoIngresso: first?.ano_ingresso ?? 0,
        label: `${first?.ano_ingresso ?? "-"} - ${curso}`,
        total: items.length,
      };
    })
    .sort((a, b) => a.anoIngresso - b.anoIngresso || a.curso.localeCompare(b.curso));
}

export function buildIngressoSexoResumo(records: RegistroEnade[]) {
  return Array.from(
    groupBy(
      records.filter((item) => typeof item.ano_ingresso === "number" && item.tp_sexo),
      (item) => `${item.ano_ingresso}-${item.tp_sexo}`
    ).entries()
  )
    .map(([, items]) => ({
      anoIngresso: items[0]?.ano_ingresso ?? 0,
      sexo: items[0]?.tp_sexo === "F" ? "Feminino" : "Masculino",
      total: items.length,
    }))
    .sort((a, b) => a.anoIngresso - b.anoIngresso || a.sexo.localeCompare(b.sexo));
}

export function buildIngressoSexoPivot(records: RegistroEnade[]) {
  const rows = new Map<number, Record<string, number | string>>();
  buildIngressoSexoResumo(records).forEach((item) => {
    const row = rows.get(item.anoIngresso) ?? { anoIngresso: item.anoIngresso };
    row[item.sexo] = item.total;
    rows.set(item.anoIngresso, row);
  });
  return Array.from(rows.values()).sort(
    (a, b) => Number(a.anoIngresso) - Number(b.anoIngresso)
  );
}

export function buildTempoNoCursoPorCurso(records: RegistroEnade[]): TempoEstimadoResumo[] {
  return Array.from(groupBy(records, (item) => criarCursoKey(item)).entries())
    .map(([, items]) => {
      const cursoId = items[0]?.co_curso ?? 0;
      const tempos = items.map(getTempoNoCurso).filter((value): value is number => typeof value === "number");
      return {
        grupo: getCursoDisplayLabel(cursoId, items),
        tempoMedio: media(tempos),
        total: tempos.length,
      };
    })
    .filter((item) => item.total > 0)
    .sort((a, b) => b.tempoMedio - a.tempoMedio);
}

export function buildTempoAteGraduacaoFaixa(records: RegistroEnade[]) {
  const ordem = ["0 a 1 ano", "2 a 3 anos", "4 a 5 anos", "Mais de 5 anos"];
  return ordem.map((faixa) => ({
    faixa,
    total: records.filter(
      (item) => getTempoAteGraduacaoFaixa(getTempoAteGraduacao(item)) === faixa
    ).length,
  }));
}

export function buildMunicipioResumo(records: RegistroEnade[]): LocalidadeResumo[] {
  return Array.from(
    groupBy(records, (item) => getCursoLocationDetails(item) ?? "Localidade não informada").entries()
  )
    .map(([localidade, items]) => ({
      localidade,
      total: items.length,
      mediaGeral: media(items.map((item) => item.nt_ger)),
    }))
    .sort((a, b) => b.total - a.total);
}

export function agruparRespostasSocioeconomicas(
  registros: RegistroEnade[],
  campo: SocioeconomicQuestionKey
): RespostaSocioeconomicaResumo[] {
  const validos = registros
    .map((registro) => getSocioeconomicCode(registro, campo))
    .filter((codigo): codigo is string => Boolean(codigo));
  const total = validos.length;
  const counts = validos.reduce<Map<string, number>>((acc, codigo) => {
    acc.set(codigo, (acc.get(codigo) ?? 0) + 1);
    return acc;
  }, new Map<string, number>());

  return Array.from(counts.entries())
    .map(([codigo, count]) => ({
      codigo,
      resposta: getSocioeconomicAnswer(campo, codigo),
      total: count,
      percentual: percentual(count, total),
    }))
    .sort((a, b) => b.total - a.total || a.codigo.localeCompare(b.codigo));
}

export function agruparRespostasSocioeconomicasPorCurso(
  registros: RegistroEnade[],
  campo: SocioeconomicQuestionKey
): RespostaSocioeconomicaCursoResumo[] {
  return Array.from(groupBy(registros, (item) => criarCursoKey(item)).entries())
    .flatMap(([, items]) => {
      const cursoId = items[0]?.co_curso ?? 0;
      const curso = getCursoDisplayLabel(cursoId, items);
      const validos = items
        .map((registro) => getSocioeconomicCode(registro, campo))
        .filter((codigo): codigo is string => Boolean(codigo));
      const totalCurso = validos.length;
      const counts = validos.reduce<Map<string, number>>((acc, codigo) => {
        acc.set(codigo, (acc.get(codigo) ?? 0) + 1);
        return acc;
      }, new Map<string, number>());

      return Array.from(counts.entries()).map(([codigo, total]) => ({
        curso,
        alternativa: getSocioeconomicAnswer(campo, codigo),
        codigo,
        total,
        percentual: percentual(total, totalCurso),
      }));
    })
    .sort((a, b) => a.curso.localeCompare(b.curso) || a.codigo.localeCompare(b.codigo));
}

export function calcularMediaNotaPorRespostaSocioeconomica(
  registros: RegistroEnade[],
  campo: SocioeconomicQuestionKey
): MediaNotaSocioeconomicaResumo[] {
  const validos = registros.filter(
    (registro) =>
      Boolean(getSocioeconomicCode(registro, campo)) && typeof registro.nt_ger === "number"
  );

  return Array.from(groupBy(validos, (item) => getSocioeconomicCode(item, campo) ?? "").entries())
    .filter(([codigo]) => Boolean(codigo))
    .map(([codigo, items]) => ({
      codigo,
      resposta: getSocioeconomicAnswer(campo, codigo),
      mediaNtGer: media(items.map((item) => item.nt_ger)),
      total: items.length,
    }))
    .sort((a, b) => b.mediaNtGer - a.mediaNtGer || a.codigo.localeCompare(b.codigo));
}

export function buildVariacaoEntreAnos(records: RegistroEnade[]) {
  const anos = buildAnoResumo(records);
  if (anos.length < 2) {
    return {
      mediaGeral: null,
      mediaFg: null,
      mediaEspecifica: null,
      totalAlunos: null,
    };
  }

  const primeiro = anos[0];
  const ultimo = anos[anos.length - 1];

  const build = (start: number, end: number): VariacaoResumo => {
    const base = start === 0 ? 0 : ((end - start) / start) * 100;
    const rounded = Number(base.toFixed(2));
    return {
      value: rounded,
      label: `${rounded >= 0 ? "+" : ""}${rounded.toFixed(2)}%`,
      positive: rounded >= 0,
    };
  };

  return {
    mediaGeral: build(primeiro.mediaGeral, ultimo.mediaGeral),
    mediaFg: build(primeiro.mediaFg, ultimo.mediaFg),
    mediaEspecifica: build(primeiro.mediaEspecifica, ultimo.mediaEspecifica),
    totalAlunos: build(primeiro.totalAlunos, ultimo.totalAlunos),
  };
}

export function buildPermanenciaSexoResumo(records: RegistroEnade[]): PermanenciaSexoResumo[] {
  const groups = [
    {
      sexo: "Masculino",
      items: records.filter((item) => item.tp_sexo === "M"),
      fill: SEXO_CORES.masculino,
    },
    {
      sexo: "Feminino",
      items: records.filter((item) => item.tp_sexo === "F"),
      fill: SEXO_CORES.feminino,
    },
  ];

  return groups.map(({ sexo, items, fill }) => {
    const ate3Anos = items.filter(isIngressoRecente).length;
    const entre4e6Anos = items.filter(isConclusaoEstimada).length;
    const seteOuMaisAnos = items.filter(isTrajetoriaProlongada).length;
    const comAnoIngresso = items.filter((item) => typeof item.ano_ingresso === "number").length;

    return {
      sexo,
      ate3Anos,
      entre4e6Anos,
      seteOuMaisAnos,
      permanenciaEstimadaPct: percentual(seteOuMaisAnos, comAnoIngresso),
      tempoMedioAteEnade: media(items.map((item) => getAnosAteEnade(item))),
      fill,
    };
  });
}

export function buildIngressoAnoResumo(records: RegistroEnade[]): IngressoAnoResumo[] {
  return Array.from(
    groupBy(
      records.filter((item) => typeof item.ano_ingresso === "number"),
      (item) => item.ano_ingresso as number
    ).entries()
  )
    .map(([anoIngresso, items]) => ({
      anoIngresso,
      masculino: items.filter((item) => item.tp_sexo === "M").length,
      feminino: items.filter((item) => item.tp_sexo === "F").length,
      total: items.length,
    }))
    .sort((a, b) => a.anoIngresso - b.anoIngresso);
}

export function buildIngressoAnoSexoCursoResumo(
  records: RegistroEnade[]
): IngressoAnoCursoSexoResumo[] {
  return Array.from(
    groupBy(records, (item) => `${item.ano_ingresso}-${criarCursoKey(item)}`).entries()
  )
    .map(([compositeKey, items]) => {
      const [anoIngressoRaw, cursoIdRaw] = compositeKey.split("-");
      const anoIngresso = Number(anoIngressoRaw);
      const cursoId = Number(cursoIdRaw);
      const masculinos = items.filter((item) => item.tp_sexo === "M").length;
      const femininos = items.filter((item) => item.tp_sexo === "F").length;

      return {
        anoIngresso,
        cursoId,
        curso: getCursoDisplayLabel(cursoId, items),
        localidade: getCursoLocalidade(items),
        masculino: masculinos,
        feminino: femininos,
        total: items.length,
      };
    })
    .filter((item) => Number.isFinite(item.anoIngresso))
    .sort((a, b) => a.anoIngresso - b.anoIngresso || a.curso.localeCompare(b.curso));
}

export const PALETA_FAIXA_ETARIA: Record<string, string> = {
  "18-24": "#38bdf8",
  "25-29": "#60a5fa",
  "30-39": "#818cf8",
  "40+": "#a78bfa",
};

export { SEXO_CORES };
