import { useFiltros } from "../../context/FiltrosContext";
import { getCursoLabelComLocalidade } from "../../services/enadeData";
import { ThemeToggle } from "../ThemeToggle";

interface Props {
  onMenuClick: () => void;
}

export function Navbar({ onMenuClick }: Props) {
  const { filtros } = useFiltros();
  const anoLabel = filtros.anos.join(", ");
  const cursoLabel = filtros.cursos?.length
    ? filtros.cursos.map((curso) => getCursoLabelComLocalidade(curso)).join("; ")
    : null;

  return (
    <header className="border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            className="rounded-lg border border-slate-300 px-3 py-2 text-slate-600 md:hidden"
            onClick={onMenuClick}
            aria-label="Abrir menu"
          >
            Menu
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="text-base font-semibold text-enadeDarkBlue truncate">ENADE Analytics</h1>
            <p className="max-w-4xl text-xs text-slate-500 line-clamp-1 sm:line-clamp-2">
              ENADE {anoLabel}
              {cursoLabel ? ` | ${cursoLabel}` : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 sm:block">
            Leitura analítica com dados locais
          </div>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
