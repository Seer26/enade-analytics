import clsx from "clsx";
import { Link, useLocation } from "react-router-dom";
import { useFiltros } from "../../context/FiltrosContext";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: <DashboardIcon /> },
  { to: "/tabelas", label: "Tabelas", icon: <TableIcon /> },
  { to: "/exportacao", label: "Exportação", icon: <ExportIcon /> },
  { to: "/sobre", label: "Sobre os dados", icon: <InfoIcon />, requiresSetup: false },
];

interface Props {
  open: boolean;
  collapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
}

export function Sidebar({ open, collapsed, onClose, onToggleCollapse }: Props) {
  const { pathname } = useLocation();
  const { setupCompleto } = useFiltros();

  return (
    <>
      <aside
        id="sidebar-navigation"
        aria-label="Navegação principal"
        className={clsx(
          "fixed inset-y-0 left-0 z-40 flex shrink-0 flex-col border-r border-slate-200 bg-white shadow-xl transition-all duration-200 ease-in-out md:static md:shadow-none",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
          collapsed ? "md:w-[72px]" : "md:w-[240px]",
          "w-[240px]"
        )}
      >
        {/* CABEÇALHO DA SIDEBAR (Altura fixa h-16 = 64px) */}
        <div className="flex h-16 shrink-0 items-center border-b border-slate-200 px-3.5">
          {collapsed ? (
            /* Estado Recolhido: Logotipo EA perfeitamente centralizado */
            <div className="hidden md:flex w-full items-center justify-center">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-enadeDarkBlue text-xs font-bold text-white shadow-sm ring-1 ring-black/5">
                EA
              </span>
            </div>
          ) : (
            /* Estado Expandido: Logotipo EA + Título + Subtítulo + Botão de Recolher */
            <div className="flex w-full items-center justify-between gap-2 overflow-hidden">
              <div className="flex items-center gap-3 overflow-hidden">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-enadeDarkBlue text-xs font-bold text-white shadow-sm ring-1 ring-black/5">
                  EA
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-enadeDarkBlue">ENADE Analytics</p>
                  <p className="truncate text-[11px] font-medium text-slate-500">Painel acadêmico</p>
                </div>
              </div>

              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Recolher menu lateral"
                aria-expanded={true}
                aria-controls="sidebar-navigation"
                className="hidden md:inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600 transition hover:border-enadeDarkBlue hover:bg-blue-50 hover:text-enadeDarkBlue focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <CollapseIcon collapsed={false} />
              </button>
            </div>
          )}

          {/* Versão Mobile: Logotipo + Título + Botão de Fechar Drawer */}
          <div className="flex w-full items-center justify-between md:hidden">
            <div className="flex items-center gap-3 overflow-hidden">
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-enadeDarkBlue text-xs font-bold text-white shadow-sm">
                EA
              </span>
              <div>
                <p className="truncate text-sm font-bold text-enadeDarkBlue">ENADE Analytics</p>
                <p className="truncate text-[11px] text-slate-500">Painel acadêmico</p>
              </div>
            </div>
            <button
              type="button"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              onClick={onClose}
              aria-label="Fechar menu"
            >
              <CloseIcon />
            </button>
          </div>
        </div>

        {/* CONTROLE DE EXPANSÃO EM MODO RECOLHIDO (Linha dedicada abaixo do cabeçalho) */}
        {collapsed && (
          <div className="hidden md:flex h-10 items-center justify-center border-b border-slate-100 px-2 bg-slate-50/60">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expandir menu lateral"
              aria-expanded={false}
              aria-controls="sidebar-navigation"
              title="Expandir menu lateral"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-enadeDarkBlue hover:bg-blue-50 hover:text-enadeDarkBlue focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
            >
              <CollapseIcon collapsed={true} />
            </button>
          </div>
        )}

        {/* NAVEGAÇÃO DOS ITENS */}
        <nav className="flex-1 space-y-1.5 p-3 overflow-y-auto overflow-x-hidden">
          {navItems.map((item) => {
            const isAccessible = item.requiresSetup === false || setupCompleto;
            const isActive = pathname === item.to;

            return (
              <Link
                key={item.to}
                to={isAccessible ? item.to : "/setup/ano"}
                onClick={onClose}
                aria-label={item.label}
                aria-current={isActive ? "page" : undefined}
                title={collapsed ? item.label : undefined}
                className={clsx(
                  "group relative flex items-center rounded-xl transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                  collapsed
                    ? "justify-center py-1.5 px-0 w-full"
                    : "gap-3 px-3.5 py-2.5 text-sm font-medium w-full",
                  isActive && !collapsed
                    ? "bg-blue-50/80 text-enadeDarkBlue font-semibold shadow-2xs"
                    : !collapsed && "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {/* Em modo recolhido, centraliza a área ativa em um container 44x44px com margem uniforme */}
                {collapsed ? (
                  <div
                    className={clsx(
                      "flex h-11 w-11 items-center justify-center rounded-xl transition-all",
                      isActive
                        ? "bg-enadeDarkBlue text-white shadow-sm"
                        : "text-slate-600 group-hover:bg-slate-100 group-hover:text-slate-900"
                    )}
                  >
                    <span className="inline-flex h-5 w-5 items-center justify-center">
                      {item.icon}
                    </span>
                  </div>
                ) : (
                  <>
                    <span className={clsx("inline-flex h-5 w-5 items-center justify-center shrink-0", isActive ? "text-enadeDarkBlue" : "text-slate-500 group-hover:text-slate-800")}>
                      {item.icon}
                    </span>
                    <span className="truncate flex-1">{item.label}</span>
                    {!isAccessible && (
                      <span aria-hidden="true" className="ml-auto text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        bloqueado
                      </span>
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* OVERLAY EM DISPOSITIVOS MÓVEIS */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-xs md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
    </>
  );
}

function DashboardIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="M4 5h7v6H4zM13 5h7v10h-7zM4 13h7v6H4zM13 17h7v2h-7z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

function TableIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <rect x="4" y="5" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 10h16M10 5v14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function ExportIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="M12 4v10M8 10l4 4 4-4M5 19h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 8v.01M12 11v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function CollapseIcon({ collapsed }: { collapsed: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
      {collapsed ? (
        <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
