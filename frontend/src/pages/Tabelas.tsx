import { useEffect, useState, type ReactNode } from "react";
import { AnoCursoFilters } from "../components/AnoCursoFilters";
import { FiltrosAtivos } from "../components/FiltrosAtivos";
import { PageHeader } from "../components/PageHeader";
import { DataErrorNotice, DEFAULT_DATA_ERROR } from "../components/DataErrorNotice";
import { useFiltros } from "../context/FiltrosContext";
import { getCursoLabelComLocalidade, getRegistrosPaginados } from "../services/enadeData";
import type { RegistroEnade } from "../services/types";

const PAGE_SIZE = 20;

export default function Tabelas() {
  const { filtros } = useFiltros();
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [registros, setRegistros] = useState<RegistroEnade[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    setPage(1);
  }, [filtros]);

  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      setLoadError("");
      try {
        const result = await getRegistrosPaginados(filtros, page, PAGE_SIZE);
        if (!active) return;
        setRegistros(result.registros);
        setTotal(result.total);
      } catch {
        if (active) {
          setRegistros([]);
          setTotal(0);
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
  }, [filtros, page]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="w-full min-w-0 flex flex-col gap-6 px-4 py-6 md:px-6 xl:px-8">
      <PageHeader
        eyebrow="Tabelas"
        title="Base detalhada filtrada"
        description="Consulte os registros atuais com foco nas notas e no recorte escolhido."
        actions={<AnoCursoFilters />}
      />

      <FiltrosAtivos description="A tabela abaixo acompanha os filtros ativos e reinicia na primeira página quando o recorte muda." />

      {loading && (
        <div className="w-full rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-6 text-sm text-slate-600 shadow-sm">
          Carregando dados...
        </div>
      )}

      <DataErrorNotice message={loadError} />

      <section className="w-full rounded-2xl bg-white p-4 shadow-sm border border-slate-200">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-enadeDarkBlue">Registros filtrados</h2>
            <p className="text-sm text-slate-500">
              Colunas focadas nas notas que mais apoiam a leitura do desempenho.
            </p>
          </div>
          <span className="rounded-full bg-enadeLightBlue px-3 py-1 text-xs font-semibold text-enadeDarkBlue">
            {total} registros
          </span>
        </div>

        <div className="overflow-x-auto w-full">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left text-slate-600">
                <Th>Curso</Th>
                <Th>Ano</Th>
                <Th>Nota geral</Th>
                <Th>Nota FG</Th>
                <Th>Nota específica</Th>
              </tr>
            </thead>
            <tbody>
              {registros.map((registro) => (
                <tr key={registro.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <Td>
                    {getCursoLabelComLocalidade(
                      `${registro.co_curso}-${registro.co_munic_curso ?? ""}-${registro.co_uf_curso ?? ""}`
                    )}
                  </Td>
                  <Td>{registro.ano}</Td>
                  <Td>{formatNota(registro.nt_ger)}</Td>
                  <Td>{formatNota(registro.nt_fg)}</Td>
                  <Td>{formatNota(registro.nt_ce)}</Td>
                </tr>
              ))}
              {!loading && registros.length === 0 && (
                <tr>
                  <Td colSpan={5}>Nenhum dado encontrado para o recorte selecionado.</Td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 text-sm text-slate-600 shadow-sm border border-slate-200">
        <span>
          Página {page} de {totalPages}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium hover:border-enadeDarkBlue hover:text-enadeDarkBlue disabled:cursor-not-allowed disabled:opacity-40"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Anterior
          </button>
          <button
            type="button"
            className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium hover:border-enadeDarkBlue hover:text-enadeDarkBlue disabled:cursor-not-allowed disabled:opacity-40"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
          >
            Próxima
          </button>
        </div>
      </div>
    </div>
  );
}

function formatNota(value: number | null) {
  return typeof value === "number" ? value.toFixed(2) : "-";
}

function Th({ children }: { children: ReactNode }) {
  return <th className="px-3 py-3 text-sm font-semibold">{children}</th>;
}

function Td({
  children,
  colSpan,
}: {
  children: ReactNode;
  colSpan?: number;
}) {
  return (
    <td className="px-3 py-3 text-sm text-slate-700" colSpan={colSpan}>
      {children}
    </td>
  );
}
