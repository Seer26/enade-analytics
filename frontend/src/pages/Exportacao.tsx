import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { FiltrosAtivos } from "../components/FiltrosAtivos";
import { MetricCard } from "../components/MetricCard";
import { PageHeader } from "../components/PageHeader";
import { DataErrorNotice, DEFAULT_DATA_ERROR } from "../components/DataErrorNotice";
import { useFiltros } from "../context/FiltrosContext";
import { getCursoLabelComLocalidade, getTodosRegistrosFiltrados } from "../services/enadeData";
import type { RegistroEnade } from "../services/types";
import { downloadCsvFile } from "../utils/exportCSV";
import { captureElementAsJpegData, captureElementAsPng } from "../utils/exportImage";
import { downloadPdfReport, downloadSelectedChartsPdf, type PdfPageImageInput } from "../utils/exportPDF";
import {
  SEXO_CORES,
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
  buildTempoAteGraduacaoFaixa,
  buildTempoNoCursoPorCurso,
  agruparRespostasSocioeconomicas,
  agruparRespostasSocioeconomicasPorCurso,
} from "../utils/chartAggregations";
import {
  getDashboardChartsCatalog,
  type CatalogAnalyticsData,
  type PerfilSocioeconomicoData,
} from "../components/charts/DashboardChartsCatalog";
import { socioeconomicQuestions, type SocioeconomicQuestionKey } from "../utils/socioeconomicMappings";
import { ResponsiveAxisTick } from "../components/charts/ResponsiveAxisTick";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function Exportacao() {
  const navigate = useNavigate();
  const { filtros } = useFiltros();
  const [registros, setRegistros] = useState<RegistroEnade[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [status, setStatus] = useState("");
  const [busyAction, setBusyAction] = useState<"csv" | "png" | "pdf" | "charts-pdf" | "charts-png" | null>(null);
  const [questaoSocioeconomica] = useState<SocioeconomicQuestionKey>("qe_i09");
  const [selectedChartIds, setSelectedChartIds] = useState<string[]>([]);

  const reportRef = useRef<HTMLDivElement | null>(null);
  const capaExportRef = useRef<HTMLDivElement | null>(null);
  const chartExportRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      setStatus("");
      setLoadError("");
      try {
        const result = await getTodosRegistrosFiltrados(filtros);
        if (!active) return;
        setRegistros(result);
      } catch {
        if (active) {
          setRegistros([]);
          setLoadError(DEFAULT_DATA_ERROR);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [filtros]);

  const semFiltros = (filtros.anos.length === 0) || (!filtros.cursos || filtros.cursos.length === 0);

  const resumoFiltros = useMemo(() => {
    const ano = filtros.anos.join("-") || "todos-anos";
    const curso = sanitizeFilename(
      (filtros.cursos ?? []).map((item) => getCursoLabelComLocalidade(item)).join("-")
    ) || "todos-cursos";
    return { ano, curso };
  }, [filtros]);

  const filtrosLegiveis = useMemo(() => {
    const ano = filtros.anos.join(", ") || "Nenhum ano";
    const curso = (filtros.cursos ?? []).map((item) => getCursoLabelComLocalidade(item)).join("; ") || "Nenhum curso";
    return `Anos: ${ano} | Cursos: ${curso}`;
  }, [filtros]);

  const listaCursosLegiveis = useMemo(() => {
    return (filtros.cursos ?? []).map((c) => getCursoLabelComLocalidade(c));
  }, [filtros.cursos]);

  const analytics: CatalogAnalyticsData = useMemo(() => {
    const resumo = buildResumoGeral(registros);
    const cursosLocalidade = buildCursoResumo(registros);
    const rankingMedia = buildRankingCursos(cursosLocalidade, "mediaGeral");

    return {
      resumo,
      anoResumo: buildAnoResumo(registros),
      cursoBaseResumo: buildCursoBaseResumo(registros),
      cursosLocalidade,
      sexoResumo: buildCursoSexoResumo(registros).length
        ? [
            { sexo: "Masculino", total: registros.filter((r) => r.tp_sexo === "M").length, fill: SEXO_CORES.masculino },
            { sexo: "Feminino", total: registros.filter((r) => r.tp_sexo === "F").length, fill: SEXO_CORES.feminino },
          ]
        : [],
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

  const perfilSocioeconomico: PerfilSocioeconomicoData = useMemo(() => {
    const distribuicao = agruparRespostasSocioeconomicas(registros, questaoSocioeconomica)
      .sort((a, b) => a.codigo.localeCompare(b.codigo))
      .map((item) => ({ ...item, rotulo: `${item.codigo} — ${item.resposta}` }));
    const porCurso = agruparRespostasSocioeconomicasPorCurso(registros, questaoSocioeconomica);

    return {
      distribuicao,
      porCursoPivot: buildSocioeconomicCoursePivot(porCurso),
      codigos: Array.from(new Set(porCurso.map((item) => item.codigo))).sort(),
    };
  }, [registros, questaoSocioeconomica]);

  // Catalog for Screen UI
  const uiCatalog = useMemo(() => {
    return getDashboardChartsCatalog(
      analytics,
      comparativoIndicadoresData,
      perfilSocioeconomico,
      questaoSocioeconomica,
      false
    );
  }, [analytics, comparativoIndicadoresData, perfilSocioeconomico, questaoSocioeconomica]);

  // Catalog for PDF Export
  const exportCatalog = useMemo(() => {
    return getDashboardChartsCatalog(
      analytics,
      comparativoIndicadoresData,
      perfilSocioeconomico,
      questaoSocioeconomica,
      true
    );
  }, [analytics, comparativoIndicadoresData, perfilSocioeconomico, questaoSocioeconomica]);

  const availableCharts = useMemo(() => uiCatalog.filter((c) => c.available), [uiCatalog]);

  useEffect(() => {
    setSelectedChartIds(availableCharts.map((c) => c.id));
  }, [availableCharts]);

  const toggleChartSelection = (id: string) => {
    setSelectedChartIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selecionarTodos = () => {
    setSelectedChartIds(availableCharts.map((c) => c.id));
  };

  const limparSelecao = () => {
    setSelectedChartIds([]);
  };

  const selectedExportCharts = useMemo(() => {
    return exportCatalog.filter((c) => c.available && selectedChartIds.includes(c.id));
  }, [exportCatalog, selectedChartIds]);

  const sumarioPorSecao = useMemo(() => {
    const map = new Map<string, Array<{ title: string; pageNum: number }>>();
    let currentPage = 2;

    selectedExportCharts.forEach((chart) => {
      const list = map.get(chart.section) ?? [];
      list.push({ title: chart.title, pageNum: currentPage });
      map.set(chart.section, list);
      currentPage += 1;
    });

    return Array.from(map.entries()).map(([section, items]) => ({ section, items }));
  }, [selectedExportCharts]);

  const exportarGraficosSelecionadosPdf = async () => {
    if (selectedChartIds.length === 0) return;
    setBusyAction("charts-pdf");
    setStatus("Preparando exportação...");

    try {
      await new Promise((resolve) => setTimeout(resolve, 250));

      const pdfPages: PdfPageImageInput[] = [];

      // 1. Capture Capa
      if (capaExportRef.current) {
        const capaImg = await captureElementAsJpegData(capaExportRef.current, "#ffffff");
        pdfPages.push({
          dataUrl: capaImg.dataUrl,
          width: capaImg.width,
          height: capaImg.height,
          orientation: "portrait",
        });
      }

      // 2. Capture Each Selected Chart Page
      for (const chartDef of selectedExportCharts) {
        const el = chartExportRefs.current[chartDef.id];
        if (el) {
          const img = await captureElementAsJpegData(el, "#ffffff");
          pdfPages.push({
            dataUrl: img.dataUrl,
            width: img.width,
            height: img.height,
            orientation: chartDef.orientation ?? "portrait",
          });
        }
      }

      if (pdfPages.length > 0) {
        downloadSelectedChartsPdf({
          filename: `enade-analytics-graficos-${resumoFiltros.ano}.pdf`,
          pages: pdfPages,
        });
        setStatus("Os gráficos selecionados foram exportados com sucesso.");
      } else {
        setStatus("Não foi possível exportar os gráficos. Tente novamente.");
      }
    } catch {
      setStatus("Não foi possível exportar os gráficos. Tente novamente.");
    } finally {
      setBusyAction(null);
    }
  };

  const exportarGraficosSelecionadosPng = async () => {
    if (selectedChartIds.length === 0) return;
    setBusyAction("charts-png");
    setStatus("Preparando exportação...");

    try {
      await new Promise((resolve) => setTimeout(resolve, 200));
      let exportedCount = 0;

      for (const chartDef of selectedExportCharts) {
        const el = chartExportRefs.current[chartDef.id];
        if (el) {
          const safeName = sanitizeFilename(`enade-${chartDef.id}-${resumoFiltros.ano}`);
          await captureElementAsPng(el, `${safeName}.png`, "#ffffff");
          exportedCount += 1;
          await new Promise((resolve) => setTimeout(resolve, 250));
        }
      }

      if (exportedCount > 0) {
        setStatus("Os gráficos selecionados foram exportados com sucesso.");
      } else {
        setStatus("Não foi possível exportar os gráficos. Tente novamente.");
      }
    } catch {
      setStatus("Não foi possível exportar os gráficos. Tente novamente.");
    } finally {
      setBusyAction(null);
    }
  };

  const linhasTabela = useMemo(
    () =>
      registros.slice(0, 15).map((registro) => [
        getCursoLabelComLocalidade(
          `${registro.co_curso}-${registro.co_munic_curso ?? ""}-${registro.co_uf_curso ?? ""}`
        ),
        String(registro.ano),
        formatSexo(registro.tp_sexo),
        formatNumero(registro.nu_idade),
        formatNota(registro.nt_ger),
        formatNota(registro.nt_fg),
        formatNota(registro.nt_ce),
      ]),
    [registros]
  );

  const disabled = loading || registros.length === 0 || busyAction !== null;

  const exportarCsv = async () => {
    setBusyAction("csv");
    setStatus("Preparando exportação...");
    try {
      downloadCsvFile(
        `enade-dados-${resumoFiltros.ano}-${resumoFiltros.curso}.csv`,
        [
          ["Curso", "Ano", "Sexo", "Idade", "Nota geral", "Nota FG", "Nota específica"],
          ...registros.map((registro) => [
            getCursoLabelComLocalidade(
              `${registro.co_curso}-${registro.co_munic_curso ?? ""}-${registro.co_uf_curso ?? ""}`
            ),
            String(registro.ano),
            formatSexo(registro.tp_sexo),
            formatNumero(registro.nu_idade),
            formatNota(registro.nt_ger),
            formatNota(registro.nt_fg),
            formatNota(registro.nt_ce),
          ]),
        ]
      );
      setStatus("Os gráficos selecionados foram exportados com sucesso.");
    } catch {
      setStatus("Não foi possível exportar os gráficos. Tente novamente.");
    } finally {
      setBusyAction(null);
    }
  };

  const exportarGraficos = async () => {
    if (!reportRef.current) return;
    setBusyAction("png");
    setStatus("Preparando exportação...");
    try {
      await captureElementAsPng(
        reportRef.current,
        `enade-graficos-${resumoFiltros.ano}-${resumoFiltros.curso}.png`,
        "#ffffff"
      );
      setStatus("Os gráficos selecionados foram exportados com sucesso.");
    } catch {
      setStatus("Não foi possível exportar os gráficos. Tente novamente.");
    } finally {
      setBusyAction(null);
    }
  };

  const exportarRelatorio = async () => {
    if (!reportRef.current) return;
    setBusyAction("pdf");
    setStatus("Preparando exportação...");
    try {
      const image = await captureElementAsJpegData(reportRef.current, "#ffffff");
      downloadPdfReport({
        filename: `enade-relatorio-${resumoFiltros.ano}-${resumoFiltros.curso}.pdf`,
        title: "Relatório ENADE Analytics",
        filtersLabel: filtrosLegiveis,
        summary: [
          { label: "Média geral", value: analytics.resumo.mediaGeral.toFixed(2) },
          { label: "Nota FG", value: analytics.resumo.mediaFg.toFixed(2) },
          { label: "Nota específica", value: analytics.resumo.mediaEspecifica.toFixed(2) },
          { label: "Total de alunos", value: String(analytics.resumo.totalAlunos) },
        ],
        tableHeaders: [
          "Curso",
          "Ano",
          "Sexo",
          "Idade",
          "Nota geral",
          "Nota FG",
          "Nota específica",
        ],
        tableRows: linhasTabela,
        chartImage: image,
      });
      setStatus("Os gráficos selecionados foram exportados com sucesso.");
    } catch {
      setStatus("Não foi possível exportar os gráficos. Tente novamente.");
    } finally {
      setBusyAction(null);
    }
  };

  const totalPdfPages = 1 + selectedExportCharts.length;
  const dataHoje = new Date().toLocaleDateString("pt-BR");

  return (
    <div className="w-full min-w-0 flex flex-col gap-8 px-4 py-6 md:gap-10 md:px-6 xl:px-8">
      <PageHeader
        eyebrow="Exportação"
        title="Exporte dados, gráficos e relatórios"
        description="A página concentra os arquivos do recorte atual em um fluxo simples, direto e consistente com o restante do sistema."
      />

      <FiltrosAtivos description="Ano e curso ativos são aplicados automaticamente em todos os arquivos exportados." />

      {loading && (
        <div className="w-full rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-6 text-sm text-slate-600 shadow-sm">
          Carregando dados para exportação...
        </div>
      )}

      <DataErrorNotice message={loadError} />

      {semFiltros && (
        <div className="w-full rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900 shadow-sm space-y-3">
          <p className="font-semibold text-base">
            Selecione os anos e cursos no Dashboard antes de exportar os gráficos.
          </p>
          <p className="text-sm text-amber-800">
            Nenhum filtro está ativo no momento. Retorne ao Dashboard para selecionar o recorte desejado.
          </p>
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="inline-flex rounded-xl bg-enadeDarkBlue px-4 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Voltar ao Dashboard
          </button>
        </div>
      )}

      <section className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
          Recorte ativo
        </p>
        <h2 className="text-lg font-semibold text-enadeDarkBlue">{filtrosLegiveis}</h2>
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
          <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">
            {availableCharts.length} gráficos disponíveis no recorte
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">
            {registros.length} estudantes na base geral
          </span>
          <span className="rounded-full bg-slate-100 px-3 py-1 font-medium">
            {analytics.resumo.totalComNotaValida} notas válidas
          </span>
        </div>
        {status && (
          <p className="mt-2 text-sm font-medium text-blue-700 transition" role="status">
            {status}
          </p>
        )}
      </section>

      {/* --- SEÇÃO EXPORTAR GRÁFICOS DO DASHBOARD --- */}
      <section className="w-full rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-enadeDarkBlue">
            Exportação seletiva
          </p>
          <h2 className="text-2xl font-bold text-slate-900">
            Exportar gráficos do Dashboard
          </h2>
          <p className="text-sm text-slate-600">
            Selecione os gráficos da análise atual que deseja incluir na exportação.
          </p>
        </div>

        {/* Controles de Seleção */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={selecionarTodos}
              disabled={disabled || availableCharts.length === 0}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-enadeDarkBlue hover:text-enadeDarkBlue disabled:opacity-40"
            >
              Selecionar todos
            </button>
            <button
              type="button"
              onClick={limparSelecao}
              disabled={disabled || selectedChartIds.length === 0}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-amber-600 hover:text-amber-700 disabled:opacity-40"
            >
              Limpar seleção
            </button>
            <span className="text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl px-3 py-2">
              {selectedChartIds.length} de {availableCharts.length} selecionados
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={exportarGraficosSelecionadosPdf}
              disabled={disabled || selectedChartIds.length === 0}
              aria-label="Exportar gráficos selecionados em formato PDF"
              className="inline-flex items-center gap-2 rounded-xl bg-enadeDarkBlue px-4 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-blue-900 focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {busyAction === "charts-pdf" ? "Preparando exportação..." : "Exportar PDF"}
            </button>
            <button
              type="button"
              onClick={exportarGraficosSelecionadosPng}
              disabled={disabled || selectedChartIds.length === 0}
              aria-label="Exportar gráficos selecionados em imagens PNG individuais"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-enadeDarkBlue hover:text-enadeDarkBlue focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {busyAction === "charts-png" ? "Preparando exportação..." : "Exportar PNG"}
            </button>
          </div>
        </div>

        {availableCharts.length === 0 && !loading && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
            Nenhum gráfico disponível para o recorte selecionado.
          </div>
        )}

        {availableCharts.length > 0 && selectedChartIds.length === 0 && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-800">
            Nenhum gráfico selecionado. Marque pelo menos um gráfico para habilitar a exportação.
          </div>
        )}

        {/* Grid de Seleção UI */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 w-full">
          {availableCharts.map((chart) => {
            const isSelected = selectedChartIds.includes(chart.id);

            return (
              <div
                key={chart.id}
                className={`group flex flex-col justify-between rounded-2xl border p-4 transition-all ${
                  isSelected
                    ? "border-enadeDarkBlue bg-blue-50/30 shadow-md ring-2 ring-blue-500/20"
                    : "border-slate-200 bg-white hover:border-slate-300 shadow-sm"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <label className="flex cursor-pointer items-start gap-3 flex-1">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleChartSelection(chart.id)}
                        className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                        aria-label={`Selecionar gráfico: ${chart.title}`}
                      />
                      <div>
                        <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          {chart.section}
                        </span>
                        <h3 className="mt-1 text-sm font-semibold text-slate-900 group-hover:text-enadeDarkBlue">
                          {chart.title}
                        </h3>
                      </div>
                    </label>
                  </div>
                  <p className="text-xs leading-5 text-slate-600">{chart.description}</p>
                  <div className="text-[10px] font-medium text-slate-500 flex justify-end border-t border-slate-100 pt-1.5">
                    <span>{chart.sampleNote}</span>
                  </div>
                </div>

                <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-white p-2">
                  <div className="h-44 w-full bg-white text-slate-900">
                    {chart.render()}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* --- SEÇÃO EXPORTAÇÕES CONSOLIDADAS --- */}
      <section className="w-full space-y-3">
        <h2 className="text-xl font-bold text-slate-900">Exportações consolidadas</h2>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3 w-full">
          <ExportOptionCard
            title="Exportar dados (CSV)"
            description="Baixa os registros filtrados em formato tabular para análise externa."
            onClick={exportarCsv}
            disabled={disabled}
            actionLabel={busyAction === "csv" ? "Preparando exportação..." : "Baixar CSV"}
          />
          <ExportOptionCard
            title="Exportar gráficos do painel (PNG)"
            description="Salva a prévia visual exibida no relatório em uma única imagem PNG."
            onClick={exportarGraficos}
            disabled={disabled}
            actionLabel={busyAction === "png" ? "Preparando exportação..." : "Salvar PNG"}
          />
          <ExportOptionCard
            title="Exportar relatório completo (PDF)"
            description="Gera um PDF consolidado com filtros, resumo, gráficos e tabela de dados."
            onClick={exportarRelatorio}
            disabled={disabled}
            actionLabel={busyAction === "pdf" ? "Preparando exportação..." : "Gerar PDF"}
          />
        </div>
      </section>

      {/* --- SEÇÃO PRÉVIA DO RELATÓRIO CONSOLIDADO --- */}
      <section
        ref={reportRef}
        className="w-full space-y-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
      >
        <div className="space-y-2 border-b border-slate-200 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
              Prévia do relatório
            </p>
            <span className="text-xs font-medium text-slate-500">
              Data de geração: {dataHoje}
            </span>
          </div>
          <h2 className="text-2xl font-bold text-enadeDarkBlue">Relatório ENADE Analytics</h2>
          <p className="text-sm text-slate-700">{filtrosLegiveis}</p>
          <div className="flex flex-wrap gap-4 text-xs text-slate-500">
            <span><strong>Fonte:</strong> Microdados do ENADE / INEP</span>
            <span><strong>Finalidade:</strong> Análise exploratória e acadêmica</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 w-full">
          <MetricCard
            label="Média geral"
            value={analytics.resumo.mediaGeral.toFixed(2)}
            helpText="Pontuação média consolidada."
            accentClassName="bg-blue-600"
          />
          <MetricCard
            label="Nota FG"
            value={analytics.resumo.mediaFg.toFixed(2)}
            helpText="Média de formação geral."
            accentClassName="bg-sky-500"
          />
          <MetricCard
            label="Nota específica"
            value={analytics.resumo.mediaEspecifica.toFixed(2)}
            helpText="Média do componente específico."
            accentClassName="bg-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 w-full">
          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-enadeDarkBlue">Média geral por curso</h3>
              <p className="text-sm text-slate-500">
                Gráfico de desempenho por curso usado na prévia do relatório.
              </p>
            </div>
            {analytics.cursosLocalidade.length > 0 ? (
              <div className="h-72 w-full min-w-0 bg-white rounded-xl p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.cursosLocalidade} margin={{ top: 12, right: 12, bottom: 8, left: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe4f0" />
                    <XAxis
                      dataKey="curso"
                      interval={0}
                      tick={<ResponsiveAxisTick orientation="category-x" maxLength={10} maxLines={2} fontSize={10} />}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis width={35} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Bar dataKey="mediaGeral" name="Média geral" radius={[8, 8, 0, 0]}>
                      {analytics.cursosLocalidade.map((curso) => (
                        <Cell key={curso.curso} fill={curso.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState>Nenhum gráfico disponível para este recorte.</EmptyState>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-enadeDarkBlue">
                Distribuição por sexo por curso
              </h3>
              <p className="text-sm text-slate-500">
                Proporção masculina e feminina por curso.
              </p>
            </div>
            {analytics.sexoPorCurso.length > 0 ? (
              <div className="h-72 w-full min-w-0 bg-white rounded-xl p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.sexoPorCurso} margin={{ top: 12, right: 12, bottom: 8, left: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#dbe4f0" />
                    <XAxis
                      dataKey="curso"
                      interval={0}
                      tick={<ResponsiveAxisTick orientation="category-x" maxLength={10} maxLines={2} fontSize={10} />}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis unit="%" width={35} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: "10px", paddingTop: "4px" }} />
                    <Bar
                      dataKey="masculinoPct"
                      name="Masculino"
                      fill={SEXO_CORES.masculino}
                      stackId="sexo"
                    />
                    <Bar
                      dataKey="femininoPct"
                      name="Feminino"
                      fill={SEXO_CORES.feminino}
                      stackId="sexo"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState>Nenhum gráfico disponível para este recorte.</EmptyState>
            )}
          </section>
        </div>

        <section className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-enadeDarkBlue">Evolução por ano</h3>
            <p className="text-sm text-slate-500">
              Evolução anual do desempenho médio dos estudantes.
            </p>
          </div>
          {analytics.anoResumo.length > 0 ? (
            <div className="h-72 w-full min-w-0 bg-white rounded-xl p-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.anoResumo} margin={{ top: 12, right: 12, bottom: 8, left: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dbe4f0" />
                  <XAxis dataKey="ano" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis width={35} tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: "10px", paddingTop: "4px" }} />
                  <Line
                    type="monotone"
                    dataKey="mediaGeral"
                    name="Média geral"
                    stroke="#1d4ed8"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="mediaFg"
                    name="Nota FG"
                    stroke="#0ea5e9"
                    strokeWidth={3}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState>Nenhum gráfico disponível para este recorte.</EmptyState>
          )}
        </section>

        <section className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-enadeDarkBlue">Tabela de dados</h3>
            <p className="text-sm text-slate-500">
              Prévia usada no relatório PDF para manter a leitura organizada.
            </p>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-white text-left text-slate-600">
                  <th className="px-3 py-3">Curso</th>
                  <th className="px-3 py-3">Ano</th>
                  <th className="px-3 py-3">Sexo</th>
                  <th className="px-3 py-3">Idade</th>
                  <th className="px-3 py-3">Nota geral</th>
                  <th className="px-3 py-3">Nota FG</th>
                  <th className="px-3 py-3">Nota específica</th>
                </tr>
              </thead>
              <tbody>
                {linhasTabela.map((linha, index) => (
                  <tr key={`${linha[0]}-${index}`} className="border-b border-slate-100">
                    {linha.map((valor) => (
                      <td key={`${valor}-${index}`} className="px-3 py-3 text-slate-700">
                        {valor}
                      </td>
                    ))}
                  </tr>
                ))}
                {!loading && linhasTabela.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-3 py-3 text-slate-700">
                      Nenhum dado disponível para exportação.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </section>

      {/* --- TEMPLATES DOM OFFSCREEN PARA CAPTURA EM EXPORT-MODE --- */}
      <div className="export-container fixed -left-[9999px] top-0 pointer-events-none z-[-9999]">
        {/* TEMPLATE DA CAPA (A4 PORTRAIT) */}
        <div
          ref={capaExportRef}
          className="export-mode flex h-[1123px] w-[794px] flex-col justify-between bg-white p-10 font-sans text-slate-900"
        >
          <div className="space-y-6">
            {/* Header da Capa */}
            <div className="border-b-2 border-slate-900 pb-5 space-y-2">
              <span className="inline-block rounded-md bg-blue-900 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                ENADE Analytics · Relatório Acadêmico
              </span>
              <h1 className="text-3xl font-extrabold text-slate-900">
                Gráficos selecionados
              </h1>
              <p className="text-sm font-medium text-slate-600">
                Documento de análise descritiva gerado a partir dos microdados do ENADE
              </p>
            </div>

            {/* Painel de Metadados e Filtros Compactos */}
            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-xs text-slate-800">
              <div className="space-y-1.5">
                <p className="font-bold text-slate-900 uppercase tracking-wider text-[10px]">
                  Informações da exportação
                </p>
                <p><strong>Data de geração:</strong> {dataHoje}</p>
                <p><strong>Anos analisados:</strong> {filtros.anos.join(" e ") || "Nenhum"}</p>
                <p><strong>Gráficos exportados:</strong> {selectedExportCharts.length} de {availableCharts.length}</p>
                <p><strong>Registros na base geral:</strong> {registros.length}</p>
                <p><strong>Notas válidas:</strong> {analytics.resumo.totalComNotaValida}</p>
              </div>
              <div className="space-y-1.5">
                <p className="font-bold text-slate-900 uppercase tracking-wider text-[10px]">
                  Cursos selecionados ({listaCursosLegiveis.length})
                </p>
                <ol className="list-decimal pl-4 space-y-0.5 font-medium text-slate-700">
                  {listaCursosLegiveis.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Sumário Organizado por Seção */}
            <div className="space-y-4">
              <h2 className="text-base font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-2">
                Sumário do Documento
              </h2>

              <div className="grid grid-cols-1 gap-4 text-xs">
                {sumarioPorSecao.map(({ section, items }) => (
                  <div key={section} className="space-y-1">
                    <p className="font-bold text-blue-900 text-xs uppercase tracking-wide">
                      {section}
                    </p>
                    <ul className="space-y-1 pl-3">
                      {items.map((item) => (
                        <li key={item.pageNum} className="flex items-center justify-between border-b border-dashed border-slate-200 py-1">
                          <span className="font-medium text-slate-800">{item.title}</span>
                          <span className="font-semibold text-slate-500">Página {item.pageNum}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Rodapé da Capa */}
          <div className="border-t border-slate-200 pt-4 flex justify-between items-center text-xs text-slate-500">
            <span>Página 1 de {totalPdfPages}</span>
            <span>Fonte: Microdados do ENADE / INEP · Análise Acadêmica</span>
          </div>
        </div>

        {/* TEMPLATES DAS PÁGINAS DE GRÁFICOS (PORTRAIT OU LANDSCAPE) */}
        {selectedExportCharts.map((chart, idx) => {
          const isLandscape = chart.orientation === "landscape";
          const pageIndex = idx + 2;

          return (
            <div
              key={chart.id}
              ref={(el) => {
                chartExportRefs.current[chart.id] = el;
              }}
              className={`export-mode flex bg-white font-sans text-slate-900 flex-col justify-between ${
                isLandscape ? "h-[794px] w-[1123px] p-8" : "h-[1123px] w-[794px] p-10"
              }`}
            >
              <div className="space-y-4">
                {/* Header da Página */}
                <div className="flex items-center justify-between border-b border-slate-200 pb-3 text-xs text-slate-500">
                  <span className="font-bold uppercase tracking-wider text-blue-900">
                    ENADE Analytics · Relatório de Gráficos
                  </span>
                  <span className="font-semibold">
                    Página {pageIndex} de {totalPdfPages}
                  </span>
                </div>

                {/* Título e Identificação da Seção */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="inline-block rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-700">
                      Seção: {chart.section}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500">
                      Amostra: {chart.sampleNote}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">{chart.title}</h2>
                  <p className="text-xs text-slate-600">{chart.description}</p>
                </div>

                {/* Caixa de Recorte Resumido */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-700 flex flex-wrap justify-between items-center gap-2">
                  <span><strong>Anos:</strong> {filtros.anos.join(", ")}</span>
                  <span><strong>Cursos:</strong> {listaCursosLegiveis.length} curso(s) selecionado(s)</span>
                  <span><strong>Data:</strong> {dataHoje}</span>
                </div>

                {/* Container do Gráfico em Tamanho A4 Ajustado */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <div className={`w-full ${isLandscape ? "h-[420px]" : "h-[360px]"}`}>
                    {chart.render()}
                  </div>
                </div>

                {/* Legenda Extra / Tabela de Mapeamento (Ex: Socioeconômico) */}
                {chart.renderExtraLegend && (
                  <div className="w-full">
                    {chart.renderExtraLegend()}
                  </div>
                )}
              </div>

              {/* Rodapé da Página */}
              <div className="border-t border-slate-200 pt-3 flex justify-between items-center text-[11px] text-slate-500">
                <span>Fonte: Microdados do ENADE / INEP</span>
                <span>Página {pageIndex} de {totalPdfPages}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ExportOptionCard({
  title,
  description,
  actionLabel,
  disabled,
  onClick,
}: {
  title: string;
  description: string;
  actionLabel: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <section className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between">
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-enadeDarkBlue">{title}</h3>
        <p className="text-sm leading-6 text-slate-600">{description}</p>
      </div>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="mt-5 inline-flex rounded-lg bg-enadeDarkBlue px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        {actionLabel}
      </button>
    </section>
  );
}

function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-72 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-4 text-center text-sm text-slate-500">
      {children}
    </div>
  );
}

function formatNota(value: number | null) {
  return typeof value === "number" ? value.toFixed(2) : "-";
}

function formatNumero(value: number | null) {
  return typeof value === "number" ? String(value) : "-";
}

function formatSexo(value: RegistroEnade["tp_sexo"]) {
  if (value === "F") return "Feminino";
  if (value === "M") return "Masculino";
  return "-";
}

function sanitizeFilename(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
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
