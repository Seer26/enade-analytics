import type { ReactNode } from "react";

type Props = {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
};

export function PageHeader({ eyebrow, title, description, actions }: Props) {
  return (
    <section className="rounded-[2rem] border border-slate-700/60 bg-[linear-gradient(135deg,rgba(8,13,26,0.96),rgba(15,42,77,0.95))] px-5 py-6 text-white shadow-[0_24px_40px_-32px_rgba(2,6,23,0.9)] md:px-7 md:py-7">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="max-w-3xl space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-sky-300">
              {eyebrow}
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-xs text-slate-300">Etapa 3 de 3 — Análise dos resultados</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
            {title}
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-slate-200 md:text-base">
            {description}
          </p>
        </div>
        {actions && <div className="w-full sm:w-auto flex flex-wrap gap-3">{actions}</div>}
      </div>
    </section>
  );
}
