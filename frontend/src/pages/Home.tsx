import { useEffect, useMemo, useState } from "react";
import { AnoCursoFilters } from "../components/AnoCursoFilters";
import { FiltrosAtivos } from "../components/FiltrosAtivos";
import { MetricCard } from "../components/MetricCard";
import { PageHeader } from "../components/PageHeader";
import { DataErrorNotice, DEFAULT_DATA_ERROR } from "../components/DataErrorNotice";
import { ChartCard } from "../components/charts/ChartCard";
import { ChartSection } from "../components/charts/ChartSection";
import { useFiltros } from "../context/FiltrosContext";
import { getTodosRegistrosFiltrados } from "../services/enadeData";
import type { RegistroEnade } from "../services/types";
import {
  buildAnoResumo,
  buildCursoBaseResumo,
  buildCursoResumo,
  buildCursoSexoResumo,
  buildFaixaEtariaCurso,
  buildFaixaEtariaPerfil,
  buildIngressoAnoResumo,
  buildIngressoCursoResumo,
  buildMediaGeralCursoAnoPivot,
  buildMetricasDesempenho,
  buildMunicipioResumo,
  buildRankingCursos,
  buildResumoGeral,
  buildSexoResumo,
  buildTempoAteGraduacaoFaixa,
  buildTempoNoCursoPorCurso,
  agruparRespostasSocioeconomicas,
  agruparRespostasSocioeconomicasPorCurso,
  SEXO_CORES,
} from "../utils/chartAggregations";
import {
  socioeconomicQuestions,
  type SocioeconomicQuestionKey,
} from "../utils/socioeconomicMappings";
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

const GRID_STROKE = "var(--chart-grid)";
const AXIS_TICK = { fontSize: 12, fill: "var(--chart-axis)" };
const TOOLTIP_CONTENT_STYLE = {
  borderRadius: "14px",
  border: "1px solid var(--chart-tooltip-border)",
  backgroundColor: "var(--chart-tooltip-bg)",
  color: "var(--chart-tooltip-text)",
};
const SOCIOECONOMIC_COLORS = ["#1b4f72", "#0f766e", "#f59e0b", "#ef4444", "#6366f1", "#64748b"];
const YEARS = ["2017", "2021"] as const;
const AGE_RANGES = ["Até 20 anos", "21 a 25 anos", "26 a 30 anos", "31 a 40 anos", "Acima de 40 anos"];

export default function Home() {
  const { filtros } = useFiltros();
  const [registros, setRegistros] = useState<RegistroEnade[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [questaoSocioeconomica, setQuestaoSocioeconomica] =
    useState<SocioeconomicQuestionKey>("qe_i09");

  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      setLoadError("");
      try {
        const dados = await getTodosRegistrosFiltrados(filtros);
        if (active) setRegistros(dados);
      } catch {
        if (active) {
          setRegistros([]);
          setLoadError(DEFAULT_DATA_ERROR);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [filtros]);

  const analytics = useMemo(() => {
    const cursosLocalidade = buildCursoResumo(registros);
    const rankingMedia = buildRankingCursos(cursosLocalidade, "mediaGeral");
    return {
      resumo: buildResumoGeral(registros),
      anoResumo: buildAnoResumo(registros),
      cursoBaseResumo: buildCursoBaseResumo(registros),
      cursosLocalidade,
      sexoResumo: buildSexoResumo(registros),
      mediaCursoAno: buildMediaGeralCursoAnoPivot(registros),
      metricasDesempenho: buildMetricasDesempenho(registros),
      sexoPorCurso: buildCursoSexoResumo(registros),
      faixaEtaria: buildFaixaEtariaPerfil(registros),
      faixaEtariaCurso: buildFaixaEtariaCurso(registros),
      ingressoAno: buildIngressoAnoResumo(registros),
      ingressoCurso: buildIngressoCursoResumo(registros).slice(0, 18),
      tempoNoCurso: buildTempoNoCursoPorCurso(registros),
      tempoAteGraduacao: buildTempoAteGraduacaoFaixa(registros),
      municipios: buildMunicipioResumo(registros),
      rankingMedia,
    };
  }, [registros]);

  const questoesSocioeconomicasDisponiveis = useMemo(() => {
    const temLicenciaturaSelecionada =
      filtros.cursos?.some((curso) => String(curso).startsWith("1145037")) ||
      registros.some(
        (registro) =>
          registro.co_curso === 1145037 ||
          registro.no_curso?.toLowerCase().includes("licenciatura")
      );
    const temRespostasValidasMagisterio = registros.some((registro) => {
      const value = registro.qe_i69;
      return (
        typeof value === "string" &&
        Boolean(value.trim()) &&
        !["null", "undefined"].includes(value.trim().toLowerCase())
      );
    });

    return (Object.keys(socioeconomicQuestions) as SocioeconomicQuestionKey[]).filter((key) => {
      const question = socioeconomicQuestions[key];
      return !("onlyLicenciatura" in question) || temLicenciaturaSelecionada || temRespostasValidasMagisterio;
    });
  }, [filtros.cursos, registros]);

  useEffect(() => {
    if (!questoesSocioeconomicasDisponiveis.includes(questaoSocioeconomica)) {
      setQuestaoSocioeconomica(questoesSocioeconomicasDisponiveis[0] ?? "qe_i09");
    }
  }, [questaoSocioeconomica, questoesSocioeconomicasDisponiveis]);

  const perfilSocioeconomico = useMemo(() => {
    const distribuicao = agruparRespostasSocioeconomicas(registros, questaoSocioeconomica)
      .sort((a, b) => a.codigo.localeCompare(b.codigo))
      .map((item) => ({ ...item, rotulo: `${item.codigo} — ${item.resposta}` }));
    const porCurso = agruparRespostasSocioeconomicasPorCurso(registros, questaoSocioeconomica);
    const respostasValidas = distribuicao.reduce((total, item) => total + item.total, 0);

    return {
      distribuicao,
      porCurso,
      porCursoPivot: buildSocioeconomicCoursePivot(porCurso),
      respostasValidas,
      cobertura: registros.length ? (respostasValidas / registros.length) * 100 : 0,
      codigos: Array.from(new Set(porCurso.map((item) => item.codigo))).sort(),
    };
  }, [registros, questaoSocioeconomica]);

  const comparativoIndicadoresData = useMemo(() => {
    if (!analytics.cursosLocalidade.length) return [];
    const mediaGeralRow: Record<string, unknown> = { indicador: "Média geral" };
    const mediaFgRow: Record<string, unknown> = { indicador: "Nota FG" };
    const mediaCeRow: Record<string, unknown> = { indicador: "Nota específica" };

    analytics.cursosLocalidade.forEach((c) => {
      mediaGeralRow[c.curso] = c.mediaGeral;
      mediaFgRow[c.curso] = c.mediaFg;
      mediaCeRow[c.curso] = c.mediaEspecifica;
    });

    return [mediaGeralRow, mediaFgRow, mediaCeRow];
  }, [analytics.cursosLocalidade]);

  const piorCurso = useMemo(() => {
    if (analytics.rankingMedia.length === 0) return null;
    return analytics.rankingMedia[analytics.rankingMedia.length - 1];
  }, [analytics.rankingMedia]);

  const showComparativeInsights = (filtros.cursos?.length ?? 0) >= 2;

  const totalAlunosStr = String(analytics.resumo.totalAlunos);
  const totalComNotaStr = String(analytics.resumo.totalComNotaValida);

  return (
    <div className="w-full min-w-0 flex flex-col gap-8 px-4 py-6 md:gap-10 md:px-6 xl:px-8">
      <PageHeader
        eyebrow="Dashboard"
        title="Painel analítico do ENADE em Computação"
        description="Leituras agregadas dos estudantes avaliados no ENADE em Computação."
        actions={<AnoCursoFilters />}
      />

      <FiltrosAtivos description="Todos os gráficos utilizam os anos, cursos e filtros ativos no recorte atual." />

      {/* Nota de Transparência Metodológica e Amostra Variável */}
      <div className="w-full rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-xs leading-6 text-blue-950 space-y-2">
        <p className="font-bold text-sm text-blue-900">
          Amostra e Metodologia de Análise por Módulo
        </p>
        <div className="flex flex-wrap gap-4 font-semibold text-slate-800">
          <span>Registros na base geral: {totalAlunosStr}</span>
          <span>Registros com nota geral válida: {totalComNotaStr}</span>
          <span>Cursos na amostra: {analytics.resumo.totalCursos}</span>
        </div>
        <p className="text-slate-700">
          As análises são produzidas a partir das variáveis correspondentes a cada indicador. A amostra de estudantes pode variar conforme o indicador analisado.
        </p>
      </div>

      {loading && (
        <div className="w-full rounded-[1.5rem] border border-dashed border-slate-300 bg-white px-4 py-6 text-sm text-slate-600 shadow-sm">
          Carregando dados...
        </div>
      )}

      <DataErrorNotice message={loadError} />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard label="Base geral" value={totalAlunosStr} helpText="Total de registros na base de dados." accentClassName="bg-enadeDarkBlue" />
        <MetricCard label="Notas válidas" value={totalComNotaStr} helpText="Registros com nota geral calculada." accentClassName="bg-slate-700" />
        <MetricCard label="Média geral" value={analytics.resumo.mediaGeral.toFixed(2)} helpText="Pontuação média consolidada." accentClassName="bg-blue-600" />
        <MetricCard label="Edições ENADE" value={analytics.resumo.anosDisponiveis.join(", ") || "-"} helpText="Anos no recorte ativo." accentClassName="bg-sky-500" />
      </section>

      {/* --- SEÇÃO 1: VISÃO GERAL DA AMOSTRA --- */}
      <ChartSection
        title="Visão geral da amostra"
        description="Volume de estudantes analisados por ano, curso, localidade e sexo."
      >
        <TwoColumnGrid>
          <ChartCard
            title="Total de estudantes por ano do ENADE"
            description="Quantidade de estudantes presentes na base de dados para cada edição do ENADE."
            hasData={analytics.anoResumo.length > 0}
            heightClassName="h-[22rem]"
          >
            <ResponsiveContainer>
              <BarChart data={analytics.anoResumo}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="ano" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                <Bar dataKey="totalAlunos" name="Estudantes" fill="#1b4f72" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Distribuição dos estudantes por sexo"
            description="Perfil geral dos estudantes avaliados na amostra considerando a variável sexo."
            hasData={analytics.sexoResumo.some((item) => item.total > 0)}
            heightClassName="h-[22rem]"
          >
            <ResponsiveContainer>
              <BarChart data={analytics.sexoResumo}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="sexo" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                <Bar dataKey="total" name="Estudantes" radius={[8, 8, 0, 0]}>
                  {analytics.sexoResumo.map((item) => (
                    <Cell key={item.sexo} fill={item.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <div className="xl:col-span-2">
            <HorizontalBarCard
              title="Total de estudantes por curso"
              description="Distribuição dos estudantes avaliados de acordo com o curso selecionado."
              data={analytics.cursoBaseResumo}
              dataKey="totalAlunos"
              nameKey="curso"
              heightClassName="h-[22rem]"
            />
          </div>

          <div className="xl:col-span-2">
            <HorizontalBarCard
              title="Estudantes por curso e localidade"
              description="Identificação dos cursos considerando o município vinculado."
              data={analytics.cursosLocalidade}
              dataKey="totalAlunos"
              nameKey="curso"
              heightClassName="h-[22rem]"
            />
          </div>
        </TwoColumnGrid>

        {showComparativeInsights && (
          <RankingPanel cursos={analytics.rankingMedia.slice(0, 3)} piorCurso={piorCurso} />
        )}
      </ChartSection>

      {/* --- SEÇÃO 2: ANÁLISE COMPARATIVA --- */}
      <ChartSection
        title="Análise comparativa"
        description="Comparação de notas e participação percentual entre os cursos no recorte ativo."
      >
        <TwoColumnGrid>
          <div className="xl:col-span-2">
            <ChartCard
              title="Médias principais por curso"
              description="Compara a média geral, a nota de Formação Geral (FG) e o Componente Específico (CE)."
              hasData={comparativoIndicadoresData.length > 0}
              heightClassName="h-[24rem]"
            >
              <ResponsiveContainer>
                <BarChart data={comparativoIndicadoresData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                  <XAxis dataKey="indicador" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                  <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                  <Legend />
                  {analytics.cursosLocalidade.map((curso) => (
                    <Bar
                      key={curso.curso}
                      dataKey={curso.curso}
                      name={curso.curso}
                      fill={curso.fill}
                      radius={[8, 8, 0, 0]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="xl:col-span-2">
            <ChartCard
              title="Participação percentual por curso"
              description="Participação relativa de cada curso no total de estudantes comparado."
              hasData={analytics.cursosLocalidade.length > 0}
              heightClassName="h-[22rem]"
            >
              <ResponsiveContainer>
                <BarChart data={analytics.cursosLocalidade}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                  <XAxis dataKey="curso" tick={<WrappedAxisTick maxLength={30} />} axisLine={false} tickLine={false} />
                  <YAxis unit="%" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                  <Bar dataKey="percentual" name="Percentual" radius={[8, 8, 0, 0]}>
                    {analytics.cursosLocalidade.map((curso) => (
                      <Cell key={curso.curso} fill={curso.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </TwoColumnGrid>
      </ChartSection>

      {/* --- SEÇÃO 3: DESEMPENHO ACADÊMICO --- */}
      <ChartSection
        title="Desempenho acadêmico"
        description="Comparações de notas médias calculadas com base nas avaliações do exame."
      >
        <TwoColumnGrid>
          <div className="xl:col-span-2">
            <ChartCard
              title="Média geral por curso e ano"
              description="Comparação da nota geral média dos estudantes por curso e edição do ENADE."
              hasData={analytics.mediaCursoAno.length > 0}
              heightClassName="h-[24rem]"
            >
              <ResponsiveContainer>
                <BarChart data={analytics.mediaCursoAno} layout="vertical" margin={{ left: 24, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
                  <XAxis type="number" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="curso" width={220} tick={<WrappedAxisTick maxLength={40} />} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                  <Legend />
                  {YEARS.map((ano, index) => (
                    <Bar key={ano} dataKey={ano} name={`ENADE ${ano}`} fill={index === 0 ? "#93c5fd" : "#1d4ed8"} radius={[0, 8, 8, 0]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="xl:col-span-2">
            <ChartCard
              title="Comparação entre nota geral, formação geral e componente específico"
              description="Análise entre as diferentes dimensões de desempenho avaliadas no exame."
              hasData={analytics.metricasDesempenho.some((item) => item.media > 0)}
              heightClassName="h-[22rem]"
            >
              <ResponsiveContainer>
                <BarChart data={analytics.metricasDesempenho}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                  <XAxis dataKey="indicador" tick={<ShortAxisTick />} axisLine={false} tickLine={false} />
                  <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                  <Bar dataKey="media" name="Média" fill="#2563eb" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </TwoColumnGrid>
      </ChartSection>

      {/* --- SEÇÃO 4: PERFIL DOS ESTUDANTES --- */}
      <ChartSection
        title="Perfil dos estudantes"
        description="Composição da amostra por sexo e faixa etária."
      >
        <TwoColumnGrid>
          <ChartCard
            title="Distribuição dos estudantes por faixa etária"
            description="Perfil etário consolidado dos estudantes avaliados."
            hasData={analytics.faixaEtaria.some((item) => item.total > 0)}
            heightClassName="h-[22rem]"
          >
            <ResponsiveContainer>
              <BarChart data={analytics.faixaEtaria}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="faixa" interval={0} tick={<ShortAxisTick />} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                <Bar dataKey="total" name="Estudantes" fill="#0f766e" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <div className="xl:col-span-2">
            <ChartCard
              title="Distribuição por sexo em cada curso (quantidade)"
              description="Número de estudantes masculinos e femininos em cada curso."
              hasData={analytics.sexoPorCurso.length > 0}
              heightClassName="h-[22rem]"
            >
              <ResponsiveContainer>
                <BarChart data={analytics.sexoPorCurso} layout="vertical" margin={{ left: 24, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
                  <XAxis type="number" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="curso" width={220} tick={<WrappedAxisTick maxLength={40} />} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                  <Legend />
                  <Bar dataKey="masculinoQtd" name="Masculino" fill={SEXO_CORES.masculino} radius={[0, 8, 8, 0]} />
                  <Bar dataKey="femininoQtd" name="Feminino" fill={SEXO_CORES.feminino} radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="xl:col-span-2">
            <ChartCard
              title="Distribuição percentual por sexo no curso"
              description="Proporção relativa de estudantes masculinos e femininos em cada curso."
              hasData={analytics.sexoPorCurso.length > 0}
              heightClassName="h-[22rem]"
            >
              <ResponsiveContainer>
                <BarChart data={analytics.sexoPorCurso}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                  <XAxis dataKey="curso" tick={<WrappedAxisTick maxLength={30} />} axisLine={false} tickLine={false} />
                  <YAxis unit="%" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                  <Legend />
                  <Bar dataKey="masculinoPct" name="Masculino" fill={SEXO_CORES.masculino} stackId="sexo" />
                  <Bar dataKey="femininoPct" name="Feminino" fill={SEXO_CORES.feminino} stackId="sexo" />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="xl:col-span-2">
            <ChartCard
              title="Faixa etária por curso"
              description="Comparação da composição etária dos estudantes por curso."
              hasData={analytics.faixaEtariaCurso.length > 0}
              heightClassName="h-[24rem]"
            >
              <ResponsiveContainer>
                <BarChart data={analytics.faixaEtariaCurso} layout="vertical" margin={{ left: 24, right: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
                  <XAxis type="number" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="curso" width={220} tick={<WrappedAxisTick maxLength={40} />} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                  <Legend />
                  {AGE_RANGES.map((faixa, index) => (
                    <Bar key={faixa} dataKey={faixa} name={faixa} stackId="idade" fill={["#bae6fd", "#7dd3fc", "#38bdf8", "#0284c7", "#0f172a"][index]} />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </TwoColumnGrid>
      </ChartSection>

      {/* --- SEÇÃO 5: TRAJETÓRIA ACADÊMICA --- */}
      <ChartSection
        title="Trajetória acadêmica"
        description="Leituras baseadas nas variáveis de ingresso e trajetória na graduação."
      >
        <TwoColumnGrid>
          <ChartCard
            title="Estudantes avaliados por ano de ingresso"
            description="Distribuição dos estudantes conforme o ano de ingresso na graduação."
            hasData={analytics.ingressoAno.length > 0}
            heightClassName="h-[22rem]"
          >
            <ResponsiveContainer>
              <BarChart data={analytics.ingressoAno}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="anoIngresso" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                <Bar dataKey="total" name="Estudantes" fill="#1b4f72" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Tempo entre conclusão do ensino médio e ingresso na graduação"
            description="Intervalo estimado entre a conclusão do ensino médio e o ingresso na graduação."
            hasData={analytics.tempoAteGraduacao.some((item) => item.total > 0)}
            heightClassName="h-[22rem]"
          >
            <ResponsiveContainer>
              <BarChart data={analytics.tempoAteGraduacao}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
                <XAxis dataKey="faixa" tick={<ShortAxisTick />} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                <Bar dataKey="total" name="Estudantes" fill="#0f766e" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <div className="xl:col-span-2">
            <HorizontalBarCard
              title="Perfil dos estudantes avaliados por ano de ingresso e curso"
              description="Distribuição do ano de entrada na graduação por curso."
              data={analytics.ingressoCurso}
              dataKey="total"
              nameKey="label"
              heightClassName="h-[24rem]"
            />
          </div>

          <div className="xl:col-span-2">
            <HorizontalBarCard
              title="Tempo estimado entre ingresso e participação no ENADE"
              description="Tempo médio estimado no curso entre o ingresso e a realização do exame."
              data={analytics.tempoNoCurso}
              dataKey="tempoMedio"
              nameKey="grupo"
              heightClassName="h-[22rem]"
            />
          </div>
        </TwoColumnGrid>
      </ChartSection>

      {/* --- SEÇÃO 6: LOCALIDADE DOS CURSOS --- */}
      <ChartSection
        title="Localidade dos cursos"
        description="Distribuição e desempenho médio por município vinculado ao curso."
      >
        <TwoColumnGrid>
          <div className="xl:col-span-2">
            <HorizontalBarCard
              title="Total de estudantes por município do curso"
              description="Distribuição dos estudantes conforme o município do curso."
              data={analytics.municipios}
              dataKey="total"
              nameKey="localidade"
              heightClassName="h-[22rem]"
            />
          </div>

          <div className="xl:col-span-2">
            <HorizontalBarCard
              title="Média geral por município"
              description="Nota geral média agregada por município do curso."
              data={analytics.municipios.filter((item) => item.mediaGeral > 0)}
              dataKey="mediaGeral"
              nameKey="localidade"
              heightClassName="h-[22rem]"
            />
          </div>
        </TwoColumnGrid>
      </ChartSection>

      {/* --- SEÇÃO 7: PERFIL SOCIOECONÔMICO --- */}
      <ChartSection
        title="Perfil socioeconômico dos estudantes"
        description="Análise das respostas do Questionário do Estudante."
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)]">
          <label className="space-y-2">
            <span className="text-sm font-medium text-slate-700">Questão analisada</span>
            <select
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none transition focus:border-enadeDarkBlue focus:ring-2 focus:ring-blue-100"
              value={questaoSocioeconomica}
              onChange={(event) =>
                setQuestaoSocioeconomica(event.target.value as SocioeconomicQuestionKey)
              }
            >
              {questoesSocioeconomicasDisponiveis.map((key) => (
                <option key={key} value={key}>
                  {socioeconomicQuestions[key].label}
                </option>
              ))}
            </select>
          </label>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600">
            <p className="font-semibold text-slate-900">
              {socioeconomicQuestions[questaoSocioeconomica].label}
            </p>
            <p>{socioeconomicQuestions[questaoSocioeconomica].description}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-white px-3 py-1 font-medium text-slate-700 shadow-sm">
                {perfilSocioeconomico.respostasValidas} respostas válidas
              </span>
              <span className="rounded-full bg-white px-3 py-1 font-medium text-slate-700 shadow-sm">
                Cobertura: {formatPercent(perfilSocioeconomico.cobertura)}
              </span>
            </div>
          </div>
        </div>

        <TwoColumnGrid>
          <div className="xl:col-span-2">
            <ChartCard
              title="Percentual de respostas na amostra"
              description="Participação das alternativas entre as respostas válidas da questão selecionada."
              hasData={perfilSocioeconomico.distribuicao.length > 0}
              heightClassName="h-[28rem]"
            >
              <ResponsiveContainer>
                <BarChart
                  data={perfilSocioeconomico.distribuicao}
                  layout="vertical"
                  margin={{ left: 28, right: 64, top: 4, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} unit="%" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="rotulo" width={260} tick={<WrappedAxisTick maxLength={45} />} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                  <Bar dataKey="percentual" name="Percentual" fill="#2563eb" radius={[0, 8, 8, 0]}>
                    <LabelList dataKey="percentual" position="right" formatter={formatPercentLabel} fill="var(--chart-axis)" fontSize={11} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="xl:col-span-2">
            <ChartCard
              title="Composição percentual das respostas por curso"
              description="Distribuição percentual das alternativas dentro de cada curso."
              hasData={perfilSocioeconomico.porCursoPivot.length > 0}
              heightClassName="h-[28rem]"
              footer={
                <SocioeconomicLegend
                  questionKey={questaoSocioeconomica}
                  codes={perfilSocioeconomico.codigos}
                />
              }
            >
              <ResponsiveContainer>
                <BarChart
                  data={perfilSocioeconomico.porCursoPivot}
                  layout="vertical"
                  stackOffset="expand"
                  margin={{ left: 28, right: 16, top: 4, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
                  <XAxis type="number" domain={[0, 1]} tickFormatter={(val) => `${Math.round(Number(val) * 100)}%`} tick={AXIS_TICK} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="curso" width={240} tick={<WrappedAxisTick maxLength={45} />} axisLine={false} tickLine={false} />
                  <Tooltip content={<SocioeconomicCourseTooltip />} />
                  {perfilSocioeconomico.codigos.map((codigo, index) => (
                    <Bar
                      key={codigo}
                      dataKey={codigo}
                      name={`Alternativa ${codigo}`}
                      stackId="respostas"
                      fill={SOCIOECONOMIC_COLORS[index % SOCIOECONOMIC_COLORS.length]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </TwoColumnGrid>
      </ChartSection>
    </div>
  );
}

function TwoColumnGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 w-full min-w-0">{children}</div>;
}

function HorizontalBarCard({
  title,
  description,
  data,
  dataKey,
  nameKey,
  heightClassName = "h-[20rem]",
}: {
  title: string;
  description: string;
  data: Array<Record<string, unknown>>;
  dataKey: string;
  nameKey: string;
  heightClassName?: string;
}) {
  return (
    <ChartCard title={title} description={description} hasData={data.length > 0} heightClassName={heightClassName}>
      <ResponsiveContainer>
        <BarChart data={data} layout="vertical" margin={{ left: 24, right: 54, top: 8, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
          <XAxis type="number" tick={AXIS_TICK} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey={nameKey} width={220} tick={<WrappedAxisTick maxLength={40} />} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
          <Bar dataKey={dataKey} name="Valor" fill="#1b4f72" radius={[0, 8, 8, 0]}>
            <LabelList dataKey={dataKey} position="right" fill="var(--chart-axis)" fontSize={11} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

function RankingPanel({
  cursos,
  piorCurso,
}: {
  cursos: Array<{ curso: string; mediaGeral: number; totalAlunos: number; fill?: string }>;
  piorCurso: { curso: string; mediaGeral: number; totalAlunos: number } | null;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-4 w-full">
      <div className="lg:col-span-3 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Cursos em destaque (Maior média geral)
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {cursos.map((c, i) => (
            <div key={c.curso} className="rounded-2xl border border-slate-100 bg-slate-50 p-4 space-y-1">
              <span className="text-[10px] font-bold uppercase text-blue-800 bg-blue-100 px-2 py-0.5 rounded-md">
                #{i + 1} Lugar
              </span>
              <p className="text-sm font-semibold text-slate-900 line-clamp-2">{c.curso}</p>
              <p className="text-lg font-extrabold text-blue-900">{c.mediaGeral.toFixed(2)} pts</p>
            </div>
          ))}
        </div>
      </div>
      {piorCurso && (
        <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-5 shadow-sm space-y-2 flex flex-col justify-between">
          <span className="text-[10px] font-bold uppercase text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded-md w-fit">
            Atenção metodológica
          </span>
          <div>
            <p className="text-xs font-semibold text-amber-950">Menor média geral no recorte</p>
            <p className="text-sm font-bold text-slate-900 mt-1">{piorCurso.curso}</p>
            <p className="text-xl font-extrabold text-amber-900">{piorCurso.mediaGeral.toFixed(2)} pts</p>
          </div>
          <p className="text-[11px] leading-4 text-amber-800">Calculado com base nas notas válidas do exame.</p>
        </div>
      )}
    </div>
  );
}

function ShortAxisTick({ x, y, payload }: { x?: number; y?: number; payload?: { value?: string } }) {
  if (x === undefined || y === undefined || !payload?.value) return null;
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={0} dy={12} textAnchor="middle" fill="var(--chart-axis)" fontSize={11}>
        {payload.value}
      </text>
    </g>
  );
}

function WrappedAxisTick({
  x,
  y,
  payload,
  maxLength = 26,
}: {
  x?: number;
  y?: number;
  payload?: { value?: string };
  maxLength?: number;
}) {
  if (x === undefined || y === undefined || !payload?.value) return null;

  const value = String(payload.value);
  const words = value.split(" ");
  const lines: string[] = [];
  let current = "";

  words.forEach((word) => {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxLength) {
      if (current) lines.push(current);
      current = word;
    } else {
      current = next;
    }
  });
  if (current) lines.push(current);

  return (
    <g transform={`translate(${x},${y})`}>
      {lines.map((line, index) => (
        <text
          key={index}
          x={-6}
          y={index * 13}
          dy={4}
          textAnchor="end"
          fill="var(--chart-axis)"
          fontSize={11}
        >
          {line}
        </text>
      ))}
    </g>
  );
}

function SocioeconomicLegend({
  questionKey,
  codes,
}: {
  questionKey: SocioeconomicQuestionKey;
  codes: string[];
}) {
  const question = socioeconomicQuestions[questionKey];
  return (
    <div className="mt-3 space-y-1.5 border-t border-slate-200 pt-3 text-xs text-slate-600">
      <p className="font-semibold text-slate-800">Legenda das alternativas:</p>
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {codes.map((code) => (
          <div key={code} className="flex items-start gap-1.5">
            <span className="font-bold text-slate-800 shrink-0">{code}:</span>
            <span>{question?.options?.[code as keyof typeof question.options] ?? code}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SocioeconomicCourseTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; dataKey: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-slate-900 shadow-md space-y-1">
      <p className="font-bold text-slate-900">{label}</p>
      {payload.map((item) => (
        <div key={item.dataKey} className="flex justify-between gap-4">
          <span className="font-medium text-slate-700">{item.name}:</span>
          <span className="font-bold text-blue-900">{formatPercent(Number(item.value))}</span>
        </div>
      ))}
    </div>
  );
}

function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

function formatPercentLabel(value: unknown) {
  return typeof value === "number" && value > 0 ? `${value.toFixed(1)}%` : "";
}

function buildSocioeconomicCoursePivot(
  rows: Array<{
    curso: string;
    codigo: string;
    alternativa: string;
    total: number;
    percentual: number;
  }>
) {
  const grouped = rows.reduce<Map<string, Record<string, number | string>>>((acc, item) => {
    const row = acc.get(item.curso) ?? { curso: item.curso };
    row[item.codigo] = item.total;
    row[`${item.codigo}_percentual`] = item.percentual;
    row[`${item.codigo}_alternativa`] = item.alternativa;
    acc.set(item.curso, row);
    return acc;
  }, new Map<string, Record<string, number | string>>());

  return Array.from(grouped.values());
}
