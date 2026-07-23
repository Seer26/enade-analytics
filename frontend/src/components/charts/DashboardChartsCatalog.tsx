import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { SEXO_CORES, getCursoColor } from "../../utils/chartAggregations";
import { socioeconomicQuestions, type SocioeconomicQuestionKey } from "../../utils/socioeconomicMappings";
import { ResponsiveAxisTick } from "./ResponsiveAxisTick";

const GRID_STROKE = "#dbe4f0";
const TOOLTIP_CONTENT_STYLE = {
  borderRadius: "12px",
  border: "1px solid #cbd5e1",
  backgroundColor: "#ffffff",
  color: "#0f172a",
};
const YEARS = ["2017", "2021"] as const;
const AGE_RANGES = ["Até 20 anos", "21 a 25 anos", "26 a 30 anos", "31 a 40 anos", "Acima de 40 anos"];

export interface ExportableChartDef {
  id: string;
  title: string;
  section: string;
  description: string;
  sampleNote: string;
  available: boolean;
  orientation?: "portrait" | "landscape";
  render: () => ReactNode;
  renderExtraLegend?: () => ReactNode;
}

export interface CatalogAnalyticsData {
  resumo: { totalAlunos: number; totalComNotaValida: number; totalCursos: number; mediaGeral: number; mediaFg: number; mediaEspecifica: number; anosDisponiveis: number[] };
  anoResumo: Array<{ ano: number; totalAlunos: number; mediaGeral: number; mediaFg: number; mediaEspecifica: number }>;
  cursoBaseResumo: Array<{ curso: string; totalAlunos: number }>;
  cursosLocalidade: Array<{ curso: string; mediaGeral: number; mediaFg: number; mediaEspecifica: number; totalAlunos: number; fill: string; percentual: number }>;
  sexoResumo: Array<{ sexo: string; total: number; fill: string }>;
  mediaCursoAno: Array<Record<string, unknown>>;
  metricasDesempenho: Array<{ indicador: string; media: number }>;
  sexoPorCurso: Array<{ curso: string; masculinoQtd: number; femininoQtd: number; masculinoPct: number; femininoPct: number }>;
  faixaEtaria: Array<{ faixa: string; total: number }>;
  faixaEtariaCurso: Array<Record<string, unknown>>;
  ingressoAno: Array<{ anoIngresso: number; total: number }>;
  ingressoCurso: Array<{ label: string; total: number }>;
  tempoNoCurso: Array<{ grupo: string; tempoMedio: number }>;
  tempoAteGraduacao: Array<{ faixa: string; total: number }>;
  municipios: Array<{ localidade: string; total: number; mediaGeral: number }>;
  rankingMedia: Array<{ curso: string; mediaGeral: number; totalAlunos: number; cursoBase: string; fill?: string }>;
}

export interface PerfilSocioeconomicoData {
  distribuicao: Array<{ codigo: string; resposta: string; total: number; percentual: number; rotulo: string }>;
  porCursoPivot: Array<Record<string, unknown>>;
  codigos: string[];
}

export function getDashboardChartsCatalog(
  analytics: CatalogAnalyticsData,
  comparativoIndicadoresData: Array<Record<string, unknown>>,
  perfilSocioeconomico: PerfilSocioeconomicoData,
  questaoSocioeconomica: SocioeconomicQuestionKey,
  isExportMode = false
): ExportableChartDef[] {
  const questionObj = socioeconomicQuestions[questaoSocioeconomica];
  const questaoLabel = questionObj?.label ?? "Situação financeira";
  const isAnim = !isExportMode;

  const formatScore = (val: unknown) => (typeof val === "number" && val > 0 ? val.toFixed(2) : "");
  const formatPct = (val: unknown) => (typeof val === "number" && val > 0 ? `${val.toFixed(1)}%` : "");
  const formatCount = (val: unknown) => (typeof val === "number" && val > 0 ? String(val) : "");

  const totalGeralNote = `${analytics.resumo.totalAlunos} registros`;
  const notaValidaNote = `${analytics.resumo.totalComNotaValida} notas válidas`;

  // Dynamic axis width and tick settings depending on export vs screen mode
  const yWidthCat = isExportMode ? 180 : 100;
  const yWidthShort = isExportMode ? 45 : 35;
  const maxTickLen = isExportMode ? 32 : 14;
  const tickFontSz = isExportMode ? 11 : 9.5;
  const chartMargin = isExportMode
    ? { top: 16, right: 16, bottom: 8, left: 16 }
    : { top: 12, right: 12, bottom: 8, left: 4 };
  const horizMargin = isExportMode
    ? { left: 24, right: 48, top: 8, bottom: 8 }
    : { left: 4, right: 32, top: 6, bottom: 6 };

  const axisTickStyle = { fontSize: tickFontSz, fill: "#334155" };

  const renderCategoryYTick = (props: { x?: number; y?: number; payload?: { value?: string | number } }) => (
    <ResponsiveAxisTick
      {...props}
      maxLength={maxTickLen}
      maxLines={2}
      fontSize={tickFontSz}
    />
  );

  const renderCategoryXTick = (props: { x?: number; y?: number; payload?: { value?: string | number } }) => (
    <ResponsiveAxisTick
      {...props}
      orientation="category-x"
      maxLength={isExportMode ? 25 : 10}
      maxLines={2}
      fontSize={tickFontSz}
    />
  );

  const SocioeconomicOptionLegend = () => (
    <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-700">
      <p className="mb-1 font-semibold uppercase tracking-wider text-slate-500 text-[10px]">
        Legenda das alternativas — {questaoLabel}
      </p>
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {perfilSocioeconomico.codigos.map((cod) => {
          const text = questionObj?.options?.[cod as keyof typeof questionObj.options] ?? cod;
          return (
            <div key={cod} className="flex items-start gap-1.5">
              <span className="font-bold text-slate-900 shrink-0">{cod}:</span>
              <span className="break-words">{text}</span>
            </div>
          );
        })}
      </div>
    </div>
  );

  return [
    // --- 1. Visão geral da amostra ---
    {
      id: "total-alunos-ano",
      title: "Total de estudantes por ano do ENADE",
      section: "Visão geral da amostra",
      description: "Quantidade de estudantes na base de dados para cada edição do ENADE.",
      sampleNote: totalGeralNote,
      available: analytics.anoResumo.length > 0,
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.anoResumo} margin={chartMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="ano" tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis width={yWidthShort} tick={axisTickStyle} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Bar dataKey="totalAlunos" name="Estudantes" fill="#1b4f72" radius={[8, 8, 0, 0]} isAnimationActive={isAnim}>
              <LabelList dataKey="totalAlunos" position="top" formatter={formatCount} fill="#334155" fontSize={11} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      id: "total-alunos-curso",
      title: "Total de estudantes por curso",
      section: "Visão geral da amostra",
      description: "Distribuição dos estudantes avaliados por curso.",
      sampleNote: totalGeralNote,
      available: analytics.cursoBaseResumo.length > 0,
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.cursoBaseResumo} layout="vertical" margin={horizMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
            <XAxis type="number" tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="curso" width={yWidthCat} tick={renderCategoryYTick} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Bar dataKey="totalAlunos" name="Estudantes" fill="#1b4f72" radius={[0, 8, 8, 0]} isAnimationActive={isAnim}>
              {isExportMode && <LabelList dataKey="totalAlunos" position="right" formatter={formatCount} fill="#334155" fontSize={11} />}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      id: "estudantes-curso-localidade",
      title: "Estudantes por curso e localidade",
      section: "Visão geral da amostra",
      description: "Identificação dos cursos associados aos seus respectivos municípios.",
      sampleNote: totalGeralNote,
      available: analytics.cursosLocalidade.length > 0,
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.cursosLocalidade} layout="vertical" margin={horizMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
            <XAxis type="number" tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="curso" width={yWidthCat} tick={renderCategoryYTick} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Bar dataKey="totalAlunos" name="Estudantes" fill="#1b4f72" radius={[0, 8, 8, 0]} isAnimationActive={isAnim}>
              {isExportMode && <LabelList dataKey="totalAlunos" position="right" formatter={formatCount} fill="#334155" fontSize={11} />}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      id: "distribuicao-sexo",
      title: "Distribuição dos estudantes por sexo",
      section: "Visão geral da amostra",
      description: "Perfil geral dos estudantes avaliados considerando a variável sexo.",
      sampleNote: totalGeralNote,
      available: analytics.sexoResumo.some((item) => item.total > 0),
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.sexoResumo} margin={chartMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="sexo" tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis width={yWidthShort} tick={axisTickStyle} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Bar dataKey="total" name="Estudantes" radius={[8, 8, 0, 0]} isAnimationActive={isAnim}>
              {analytics.sexoResumo.map((item) => (
                <Cell key={item.sexo} fill={item.fill} />
              ))}
              <LabelList dataKey="total" position="top" formatter={formatCount} fill="#334155" fontSize={11} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },

    // --- 2. Análise comparativa ---
    {
      id: "medias-principais-curso",
      title: "Médias principais por curso",
      section: "Análise comparativa",
      description: "Compara a média geral, a nota de Formação Geral (FG) e o Componente Específico (CE).",
      sampleNote: notaValidaNote,
      available: comparativoIndicadoresData.length > 0,
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={comparativoIndicadoresData} margin={chartMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="indicador" tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} width={yWidthShort} tick={axisTickStyle} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Legend iconSize={8} wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
            {analytics.cursosLocalidade.map((curso) => (
              <Bar key={curso.curso} dataKey={curso.curso} name={curso.curso} fill={curso.fill} radius={[8, 8, 0, 0]} isAnimationActive={isAnim}>
                {isExportMode && <LabelList dataKey={curso.curso} position="top" formatter={formatScore} fill="#334155" fontSize={10} />}
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      id: "participacao-percentual-curso",
      title: "Participação percentual por curso",
      section: "Análise comparativa",
      description: "Participação relativa de cada curso no total de estudantes.",
      sampleNote: totalGeralNote,
      available: analytics.cursosLocalidade.length > 0,
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.cursosLocalidade} margin={chartMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="curso" interval={0} tick={renderCategoryXTick} axisLine={false} tickLine={false} />
            <YAxis unit="%" domain={[0, 100]} width={yWidthShort} tick={axisTickStyle} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Bar dataKey="percentual" name="Percentual" radius={[8, 8, 0, 0]} isAnimationActive={isAnim}>
              {analytics.cursosLocalidade.map((curso) => (
                <Cell key={curso.curso} fill={curso.fill} />
              ))}
              {isExportMode && <LabelList dataKey="percentual" position="top" formatter={formatPct} fill="#334155" fontSize={10} />}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      id: "ranking-media-geral",
      title: "Ranking por média geral",
      section: "Análise comparativa",
      description: "Cursos ordenados do maior para o menor desempenho médio com base nas notas válidas.",
      sampleNote: notaValidaNote,
      available: analytics.rankingMedia.length > 0,
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.rankingMedia} layout="vertical" margin={horizMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
            <XAxis type="number" domain={[0, 100]} tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="curso" width={yWidthCat} tick={renderCategoryYTick} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Bar dataKey="mediaGeral" name="Média geral" radius={[0, 8, 8, 0]} isAnimationActive={isAnim}>
              {analytics.rankingMedia.map((curso) => (
                <Cell key={curso.curso} fill={curso.fill ?? getCursoColor(curso.cursoBase)} />
              ))}
              {isExportMode && <LabelList dataKey="mediaGeral" position="right" formatter={formatScore} fill="#334155" fontSize={11} />}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },

    // --- 3. Desempenho acadêmico ---
    {
      id: "media-curso-ano",
      title: "Média geral por curso e ano",
      section: "Desempenho acadêmico",
      description: "Comparação da nota geral média por curso e edição do ENADE.",
      sampleNote: notaValidaNote,
      available: analytics.mediaCursoAno.length > 0,
      orientation: "landscape",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.mediaCursoAno} layout="vertical" margin={horizMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
            <XAxis type="number" domain={[0, 100]} tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="curso" width={yWidthCat} tick={renderCategoryYTick} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Legend iconSize={8} wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
            {YEARS.map((ano, index) => (
              <Bar key={ano} dataKey={ano} name={`ENADE ${ano}`} fill={index === 0 ? "#93c5fd" : "#1d4ed8"} radius={[0, 8, 8, 0]} isAnimationActive={isAnim}>
                {isExportMode && <LabelList dataKey={ano} position="right" formatter={formatScore} fill="#334155" fontSize={10} />}
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      id: "comparacao-metricas-desempenho",
      title: "Comparação entre nota geral, formação geral e componente específico",
      section: "Desempenho acadêmico",
      description: "Média das dimensões de desempenho avaliadas no exame.",
      sampleNote: notaValidaNote,
      available: analytics.metricasDesempenho.some((item) => item.media > 0),
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.metricasDesempenho} margin={chartMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="indicador" interval={0} tick={renderCategoryXTick} axisLine={false} tickLine={false} />
            <YAxis domain={[0, 100]} width={yWidthShort} tick={axisTickStyle} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Bar dataKey="media" name="Média" fill="#2563eb" radius={[8, 8, 0, 0]} isAnimationActive={isAnim}>
              <LabelList dataKey="media" position="top" formatter={formatScore} fill="#334155" fontSize={11} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },

    // --- 4. Perfil dos estudantes ---
    {
      id: "sexo-por-curso-qtd",
      title: "Distribuição por sexo em cada curso (quantidade)",
      section: "Perfil dos estudantes",
      description: "Número de estudantes masculinos e femininos em cada curso.",
      sampleNote: totalGeralNote,
      available: analytics.sexoPorCurso.length > 0,
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.sexoPorCurso} layout="vertical" margin={horizMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
            <XAxis type="number" tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="curso" width={yWidthCat} tick={renderCategoryYTick} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Legend iconSize={8} wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
            <Bar dataKey="masculinoQtd" name="Masculino" fill={SEXO_CORES.masculino} radius={[0, 8, 8, 0]} isAnimationActive={isAnim}>
              {isExportMode && <LabelList dataKey="masculinoQtd" position="right" formatter={formatCount} fill="#334155" fontSize={10} />}
            </Bar>
            <Bar dataKey="femininoQtd" name="Feminino" fill={SEXO_CORES.feminino} radius={[0, 8, 8, 0]} isAnimationActive={isAnim}>
              {isExportMode && <LabelList dataKey="femininoQtd" position="right" formatter={formatCount} fill="#334155" fontSize={10} />}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      id: "distribuicao-sexo-curso-pct",
      title: "Distribuição percentual por sexo no curso",
      section: "Perfil dos estudantes",
      description: "Proporção relativa de estudantes masculinos e femininos em cada curso.",
      sampleNote: totalGeralNote,
      available: analytics.sexoPorCurso.length > 0,
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.sexoPorCurso} margin={chartMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="curso" interval={0} tick={renderCategoryXTick} axisLine={false} tickLine={false} />
            <YAxis unit="%" domain={[0, 100]} width={yWidthShort} tick={axisTickStyle} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Legend iconSize={8} wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
            <Bar dataKey="masculinoPct" name="Masculino" fill={SEXO_CORES.masculino} stackId="sexo" isAnimationActive={isAnim} />
            <Bar dataKey="femininoPct" name="Feminino" fill={SEXO_CORES.feminino} stackId="sexo" isAnimationActive={isAnim} />
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      id: "faixa-etaria-perfil",
      title: "Distribuição dos estudantes por faixa etária",
      section: "Perfil dos estudantes",
      description: "Perfil etário consolidado dos estudantes avaliados.",
      sampleNote: totalGeralNote,
      available: analytics.faixaEtaria.some((item) => item.total > 0),
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.faixaEtaria} margin={chartMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="faixa" interval={0} tick={renderCategoryXTick} axisLine={false} tickLine={false} />
            <YAxis width={yWidthShort} tick={axisTickStyle} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Bar dataKey="total" name="Estudantes" fill="#0f766e" radius={[8, 8, 0, 0]} isAnimationActive={isAnim}>
              <LabelList dataKey="total" position="top" formatter={formatCount} fill="#334155" fontSize={11} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      id: "faixa-etaria-curso",
      title: "Faixa etária por curso",
      section: "Perfil dos estudantes",
      description: "Comparação da composição etária dos estudantes por curso.",
      sampleNote: totalGeralNote,
      available: analytics.faixaEtariaCurso.length > 0,
      orientation: "landscape",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.faixaEtariaCurso} layout="vertical" margin={horizMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
            <XAxis type="number" tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="curso" width={yWidthCat} tick={renderCategoryYTick} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Legend iconSize={8} wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
            {AGE_RANGES.map((faixa, index) => (
              <Bar key={faixa} dataKey={faixa} name={faixa} stackId="idade" fill={["#bae6fd", "#7dd3fc", "#38bdf8", "#0284c7", "#0f172a"][index]} isAnimationActive={isAnim} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      ),
    },

    // --- 5. Trajetória acadêmica ---
    {
      id: "ingresso-ano",
      title: "Estudantes avaliados por ano de ingresso",
      section: "Trajetória acadêmica",
      description: "Distribuição dos estudantes conforme o ano de ingresso na graduação.",
      sampleNote: totalGeralNote,
      available: analytics.ingressoAno.length > 0,
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.ingressoAno} margin={chartMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="anoIngresso" tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis width={yWidthShort} tick={axisTickStyle} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Bar dataKey="total" name="Estudantes" fill="#1b4f72" radius={[8, 8, 0, 0]} isAnimationActive={isAnim}>
              <LabelList dataKey="total" position="top" formatter={formatCount} fill="#334155" fontSize={11} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      id: "ingresso-curso",
      title: "Perfil por ano de ingresso e curso",
      section: "Trajetória acadêmica",
      description: "Distribuição do ano de entrada na graduação por curso.",
      sampleNote: totalGeralNote,
      available: analytics.ingressoCurso.length > 0,
      orientation: "landscape",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.ingressoCurso} layout="vertical" margin={horizMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
            <XAxis type="number" tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="label" width={yWidthCat} tick={renderCategoryYTick} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Bar dataKey="total" name="Estudantes" fill="#1b4f72" radius={[0, 8, 8, 0]} isAnimationActive={isAnim}>
              {isExportMode && <LabelList dataKey="total" position="right" formatter={formatCount} fill="#334155" fontSize={11} />}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      id: "tempo-no-curso",
      title: "Tempo estimado entre ingresso e participação no ENADE",
      section: "Trajetória acadêmica",
      description: "Tempo médio estimado no curso entre o ingresso e a realização do exame.",
      sampleNote: totalGeralNote,
      available: analytics.tempoNoCurso.length > 0,
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.tempoNoCurso} layout="vertical" margin={horizMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
            <XAxis type="number" tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="grupo" width={yWidthCat} tick={renderCategoryYTick} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Bar dataKey="tempoMedio" name="Tempo médio (anos)" fill="#1b4f72" radius={[0, 8, 8, 0]} isAnimationActive={isAnim}>
              {isExportMode && <LabelList dataKey="tempoMedio" position="right" formatter={(v: unknown) => (typeof v === "number" ? `${v.toFixed(1)} anos` : "")} fill="#334155" fontSize={11} />}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      id: "tempo-ate-graduacao",
      title: "Tempo entre conclusão do ensino médio e ingresso",
      section: "Trajetória acadêmica",
      description: "Intervalo estimado entre a conclusão do ensino médio e o ingresso na graduação.",
      sampleNote: totalGeralNote,
      available: analytics.tempoAteGraduacao.some((item) => item.total > 0),
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.tempoAteGraduacao} margin={chartMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
            <XAxis dataKey="faixa" interval={0} tick={renderCategoryXTick} axisLine={false} tickLine={false} />
            <YAxis width={yWidthShort} tick={axisTickStyle} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Bar dataKey="total" name="Estudantes" fill="#0f766e" radius={[8, 8, 0, 0]} isAnimationActive={isAnim}>
              <LabelList dataKey="total" position="top" formatter={formatCount} fill="#334155" fontSize={11} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },

    // --- 6. Localidade dos cursos ---
    {
      id: "estudantes-municipio",
      title: "Total de estudantes por município do curso",
      section: "Localidade dos cursos",
      description: "Distribuição dos estudantes conforme o município vinculado ao curso.",
      sampleNote: totalGeralNote,
      available: analytics.municipios.length > 0,
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.municipios} layout="vertical" margin={horizMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
            <XAxis type="number" tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="localidade" width={yWidthCat} tick={renderCategoryYTick} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Bar dataKey="total" name="Estudantes" fill="#1b4f72" radius={[0, 8, 8, 0]} isAnimationActive={isAnim}>
              {isExportMode && <LabelList dataKey="total" position="right" formatter={formatCount} fill="#334155" fontSize={11} />}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      id: "media-municipio",
      title: "Média geral por município",
      section: "Localidade dos cursos",
      description: "Nota geral média agregada por município do curso.",
      sampleNote: notaValidaNote,
      available: analytics.municipios.some((item) => item.mediaGeral > 0),
      orientation: "portrait",
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={analytics.municipios.filter((item) => item.mediaGeral > 0)} layout="vertical" margin={horizMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
            <XAxis type="number" domain={[0, 100]} tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="localidade" width={yWidthCat} tick={renderCategoryYTick} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Bar dataKey="mediaGeral" name="Média geral" fill="#1b4f72" radius={[0, 8, 8, 0]} isAnimationActive={isAnim}>
              {isExportMode && <LabelList dataKey="mediaGeral" position="right" formatter={formatScore} fill="#334155" fontSize={11} />}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },

    // --- 7. Perfil socioeconômico ---
    {
      id: "socioeconomico-distribuicao",
      title: `Percentual de respostas — ${questaoLabel}`,
      section: "Perfil socioeconômico",
      description: "Participação das alternativas entre todas as respostas válidas da questão selecionada.",
      sampleNote: totalGeralNote,
      available: perfilSocioeconomico.distribuicao.length > 0,
      orientation: "portrait",
      renderExtraLegend: SocioeconomicOptionLegend,
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={perfilSocioeconomico.distribuicao} layout="vertical" margin={horizMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
            <XAxis type="number" domain={[0, 100]} unit="%" tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="codigo" width={yWidthShort} tick={{ fontSize: tickFontSz, fontWeight: "bold", fill: "#1e293b" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Bar dataKey="percentual" name="Percentual" fill="#2563eb" radius={[0, 8, 8, 0]} isAnimationActive={isAnim}>
              {isExportMode && <LabelList dataKey="percentual" position="right" formatter={formatPct} fill="#334155" fontSize={11} />}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      ),
    },
    {
      id: "socioeconomico-curso",
      title: `Composição por curso — ${questaoLabel}`,
      section: "Perfil socioeconômico",
      description: "Distribuição percentual das respostas dentro de cada curso.",
      sampleNote: totalGeralNote,
      available: perfilSocioeconomico.porCursoPivot.length > 0,
      orientation: "landscape",
      renderExtraLegend: SocioeconomicOptionLegend,
      render: () => (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={perfilSocioeconomico.porCursoPivot} layout="vertical" stackOffset="expand" margin={horizMargin}>
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
            <XAxis type="number" domain={[0, 1]} tickFormatter={(val) => `${Math.round(val * 100)}%`} tick={axisTickStyle} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="curso" width={yWidthCat} tick={renderCategoryYTick} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} wrapperStyle={{ zIndex: 50 }} />
            <Legend iconSize={8} wrapperStyle={{ fontSize: "11px", paddingTop: "6px" }} />
            {perfilSocioeconomico.codigos.map((codigo, idx) => (
              <Bar key={codigo} dataKey={codigo} name={`Alt. ${codigo}`} stackId="respostas" fill={["#1b4f72", "#0f766e", "#f59e0b", "#ef4444", "#6366f1", "#64748b"][idx % 6]} isAnimationActive={isAnim} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      ),
    },
  ];
}
