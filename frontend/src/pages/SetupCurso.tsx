import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFiltros } from "../context/FiltrosContext";
import { getCursosOptions } from "../services/enadeData";
import { ThemeToggle } from "../components/ThemeToggle";

export default function SetupCurso() {
  const navigate = useNavigate();
  const { filtros, setFiltros, setCursoSelecionado, setup } = useFiltros();
  const [cursosSelecionados, setCursosSelecionados] = useState<string[]>(
    setup.cursoSelecionado ? filtros.cursos ?? [] : []
  );
  const [busca, setBusca] = useState("");

  const cursos = useMemo(() => getCursosOptions(), []);
  const cursosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return cursos;
    return cursos.filter(([, nome]) => nome.toLowerCase().includes(termo));
  }, [busca, cursos]);

  useEffect(() => {
    if (!setup.anoSelecionado) {
      navigate("/setup/ano", { replace: true });
    }
  }, [navigate, setup.anoSelecionado]);

  const avancar = () => {
    if (!cursosSelecionados.length) return;
    setFiltros({
      ...filtros,
      cursos: cursosSelecionados,
    });
    setCursoSelecionado(true);
    navigate("/dashboard");
  };

  const toggleCurso = (curso: string) => {
    setCursosSelecionados((current) =>
      current.includes(curso)
        ? current.filter((item) => item !== curso)
        : [...current, curso]
    );
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-enadeGray p-6">
      <div className="fixed right-4 top-4 z-50 md:right-6 md:top-6">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-2xl space-y-6 rounded-2xl bg-white p-8 shadow md:p-10 border border-slate-200">
        <div className="space-y-3">
          <nav aria-label="Navegação em etapas" className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span className="text-slate-600">Ano</span>
            <span>&gt;</span>
            <span className="text-enadeDarkBlue font-bold">Curso</span>
            <span>&gt;</span>
            <span>Dashboard</span>
          </nav>
          <div className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-900">
            Etapa 2 de 3 — Seleção do curso
          </div>
          <h1 className="text-2xl font-bold text-enadeDarkBlue">Escolha os cursos para análise</h1>
          <p className="text-sm leading-6 text-slate-600">
            Selecione um ou mais cursos da área de Computação para comparar no dashboard.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCursosSelecionados(cursos.map(([id]) => id))}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:border-enadeDarkBlue hover:bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            Selecionar todos
          </button>
          <button
            type="button"
            onClick={() => setCursosSelecionados([])}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:border-enadeDarkBlue hover:bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            Limpar seleção
          </button>
        </div>

        <div>
          <label htmlFor="busca-curso" className="sr-only">Buscar curso pelo nome</label>
          <input
            id="busca-curso"
            type="search"
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar curso por nome ou localidade"
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-700 focus:border-enadeDarkBlue focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div className="max-h-[22rem] space-y-3 overflow-y-auto pr-1">
          {cursosFiltrados.map(([id, nome]) => {
            const ativo = cursosSelecionados.includes(id);
            return (
              <label
                key={id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition focus-within:ring-2 focus-within:ring-blue-500 ${
                  ativo
                    ? "border-enadeDarkBlue bg-enadeDarkBlue text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-enadeDarkBlue"
                }`}
              >
                <input
                  type="checkbox"
                  checked={ativo}
                  onChange={() => toggleCurso(id)}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                {nome}
              </label>
            );
          })}
        </div>

        {!cursosSelecionados.length && (
          <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Selecione pelo menos um curso para acessar o dashboard.
          </p>
        )}

        <div className="flex flex-wrap justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/setup/ano")}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            Voltar (Seleção de ano)
          </button>
          <button
            type="button"
            onClick={avancar}
            disabled={!cursosSelecionados.length}
            className="rounded-lg bg-enadeDarkBlue px-5 py-2 text-sm font-semibold text-white hover:bg-blue-900 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-40"
          >
            Acessar dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
