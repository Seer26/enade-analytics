import { useMemo, useState } from "react";
import { useFiltros } from "../context/FiltrosContext";
import { ANOS_ENADE, getCursosOptions } from "../services/enadeData";
import type { AnoEnade } from "../services/types";

export function AnoCursoFilters() {
  const { filtros, setFiltros } = useFiltros();
  const cursos = useMemo(() => getCursosOptions(), []);
  const [busca, setBusca] = useState("");

  const cursosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return cursos;
    return cursos.filter(([, nome]) => nome.toLowerCase().includes(termo));
  }, [busca, cursos]);

  const toggleAno = (ano: AnoEnade) => {
    const anos = filtros.anos.includes(ano)
      ? filtros.anos.filter((item) => item !== ano)
      : [...filtros.anos, ano].sort();
    if (anos.length) setFiltros({ ...filtros, anos });
  };

  const toggleCurso = (curso: string) => {
    const atuais = filtros.cursos ?? [];
    const cursosSelecionados = atuais.includes(curso)
      ? atuais.filter((item) => item !== curso)
      : [...atuais, curso];
    if (cursosSelecionados.length) setFiltros({ ...filtros, cursos: cursosSelecionados });
  };

  const limparFiltros = () => {
    setFiltros({
      ...filtros,
      anos: [2017, 2021],
      cursos: cursos.map(([id]) => id),
    });
  };

  return (
    <div className="w-full max-w-full sm:w-72 sm:min-w-[18rem] rounded-[1.5rem] border border-slate-200/80 bg-white/90 px-4 py-4 text-slate-700 shadow-[0_18px_32px_-28px_rgba(15,23,42,0.45)] backdrop-blur">
      <p className="mb-3 text-sm leading-6 text-slate-600">
        Ajuste anos e cursos para reorganizar o recorte analitico do painel.
      </p>

      <div className="space-y-4">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            Ano
          </p>
          <div className="flex flex-wrap gap-2">
            {ANOS_ENADE.map((ano) => (
              <label
                key={ano}
                className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              >
                <input
                  type="checkbox"
                  checked={filtros.anos.includes(ano)}
                  onChange={() => toggleAno(ano)}
                />
                {ano}
              </label>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
            Cursos
          </p>
          <div className="mb-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFiltros({ ...filtros, cursos: cursos.map(([id]) => id) })}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium"
            >
              Selecionar todos
            </button>
            <button
              type="button"
              onClick={() => {
                if ((filtros.cursos?.length ?? 0) > 1) {
                  setFiltros({ ...filtros, cursos: [filtros.cursos![0]] });
                }
              }}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium"
            >
              Limpar seleção
            </button>
          </div>
          <input
            type="search"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar curso"
            className="mb-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-enadeDarkBlue focus:bg-white focus:outline-none"
          />
          <div className="max-h-40 space-y-2 overflow-y-auto pr-1">
            {cursosFiltrados.map(([id, nome]) => (
              <label
                key={id}
                className="flex cursor-pointer items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              >
                <input
                  type="checkbox"
                  checked={filtros.cursos?.includes(id) ?? false}
                  onChange={() => toggleCurso(id)}
                  className="mt-0.5"
                />
                <span>{nome}</span>
              </label>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={limparFiltros}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-enadeDarkBlue hover:text-enadeDarkBlue"
        >
          Restaurar todos
        </button>
      </div>
    </div>
  );
}
