import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFiltros } from "../context/FiltrosContext";
import type { AnoEnade } from "../services/types";
import { ThemeToggle } from "../components/ThemeToggle";

const ANOS: AnoEnade[] = [2017, 2021];

export default function SetupAno() {
  const navigate = useNavigate();
  const {
    filtros,
    setFiltros,
    setAnoSelecionado,
    setCursoSelecionado,
    startSetup,
    setup,
  } = useFiltros();
  const [anos, setAnos] = useState<AnoEnade[]>(
    setup.anoSelecionado ? filtros.anos : []
  );

  const avancar = () => {
    if (!anos.length) return;
    setFiltros({ ...filtros, anos });
    startSetup();
    setAnoSelecionado(true);
    setCursoSelecionado(false);
    navigate("/setup/curso");
  };

  const toggleAno = (ano: AnoEnade) => {
    setAnos((current) =>
      current.includes(ano)
        ? current.filter((item) => item !== ano)
        : [...current, ano].sort()
    );
  };

  return (
    <div className="relative min-h-screen bg-enadeGray flex items-center justify-center p-6">
      <div className="fixed right-4 top-4 z-50 md:right-6 md:top-6">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow p-8 md:p-10 space-y-6 border border-slate-200">
        <div className="space-y-3">
          <nav aria-label="Navegação em etapas" className="flex items-center gap-2 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            <span className="text-enadeDarkBlue font-bold">Ano</span>
            <span>&gt;</span>
            <span>Curso</span>
            <span>&gt;</span>
            <span>Dashboard</span>
          </nav>
          <div className="inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-900">
            Etapa 1 de 3 — Seleção do ano
          </div>
          <h1 className="text-2xl font-bold text-enadeDarkBlue">Escolha a edição do ENADE</h1>
          <p className="text-sm leading-6 text-slate-600">
            Selecione uma ou mais edições do exame para definir o recorte temporal da análise.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {ANOS.map((opcao) => {
            const ativo = anos.includes(opcao);
            return (
              <label
                key={opcao}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-4 text-sm font-semibold transition focus-within:ring-2 focus-within:ring-blue-500 ${
                  ativo
                    ? "border-enadeDarkBlue bg-enadeDarkBlue text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-enadeDarkBlue"
                }`}
              >
                <input
                  type="checkbox"
                  checked={ativo}
                  onChange={() => toggleAno(opcao)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                Edição {opcao}
              </label>
            );
          })}
        </div>

        {!anos.length && (
          <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Selecione pelo menos um ano para avançar para a seleção de curso.
          </p>
        )}

        <div className="flex flex-wrap justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            Voltar para início
          </button>
          <button
            type="button"
            onClick={avancar}
            disabled={!anos.length}
            className="rounded-lg bg-enadeDarkBlue px-5 py-2 text-sm font-semibold text-white hover:bg-blue-900 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:cursor-not-allowed disabled:opacity-40"
          >
            Próximo (Seleção de curso)
          </button>
        </div>
      </div>
    </div>
  );
}
