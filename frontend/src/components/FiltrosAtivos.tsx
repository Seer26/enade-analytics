import { useNavigate } from "react-router-dom";
import { useFiltros } from "../context/FiltrosContext";
import { getCursoLabelComLocalidade } from "../services/enadeData";

type Props = {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function FiltrosAtivos({
  title = "Filtros ativos",
  description = "Os indicadores desta pagina respondem automaticamente as selecoes atuais.",
  actionLabel = "Atualizar visao",
  onAction,
}: Props) {
  const navigate = useNavigate();
  const { filtros, resetFiltros, resetSetup } = useFiltros();
  const anosLabel = filtros.anos.join(", ");
  const cursosLabels = filtros.cursos?.map((curso) => getCursoLabelComLocalidade(curso)) ?? [];

  const handleAction = () => {
    if (onAction) {
      onAction();
      return;
    }
    resetSetup();
    navigate("/setup/ano");
  };

  const handleLimpar = () => {
    resetFiltros();
    navigate("/setup/ano");
  };

  return (
    <section className="rounded-[1.5rem] border border-slate-200/80 bg-white/90 px-5 py-4 shadow-[0_18px_32px_-28px_rgba(15,23,42,0.45)]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-3">
          <div className="space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
              {title}
            </p>
            <p className="text-sm leading-6 text-slate-600">{description}</p>
          </div>

          <div className="space-y-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Anos selecionados
              </p>
              <p className="text-sm font-medium text-slate-700">{anosLabel}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                Cursos selecionados
              </p>
              <div className="mt-1 flex flex-wrap gap-2">
                {cursosLabels.map((curso) => (
                  <span
                    key={curso}
                    className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-sm font-medium text-slate-700"
                  >
                    {curso}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => navigate("/setup/ano")}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-enadeDarkBlue hover:text-enadeDarkBlue"
          >
            Alterar seleção
          </button>
          <button
            type="button"
            onClick={handleLimpar}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-enadeDarkBlue hover:text-enadeDarkBlue"
          >
            Limpar filtros
          </button>
          <button
            type="button"
            onClick={handleAction}
            className="rounded-xl bg-enadeDarkBlue px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_20px_-16px_rgba(27,79,114,0.9)] transition-opacity hover:opacity-95"
          >
            {actionLabel}
          </button>
        </div>
      </div>
    </section>
  );
}
