import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  children: ReactNode;
};

export function ChartSection({ title, description, children }: Props) {
  return (
    <section className="w-full min-w-0 space-y-5 rounded-[2rem] border border-slate-200/80 bg-white/90 p-4 shadow-[0_18px_40px_-32px_rgba(15,23,42,0.45)] sm:p-5 md:space-y-7 md:p-7">
      <div className="space-y-1.5 border-b border-slate-200/80 pb-3.5 md:space-y-2 md:pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">
          Seção analítica
        </p>
        <h2 className="text-lg font-semibold tracking-tight text-slate-900 sm:text-xl md:text-2xl">
          {title}
        </h2>
        {description ? (
          <p className="text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}
