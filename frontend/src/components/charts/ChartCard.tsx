import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  hasData?: boolean;
  emptyMessage?: string;
  heightClassName?: string;
};

export function ChartCard({
  title,
  description,
  children,
  footer,
  hasData = true,
  emptyMessage = "Não há dados disponíveis para este gráfico no recorte atual.",
  heightClassName = "h-[20rem]",
}: Props) {
  return (
    <section className="w-full min-w-0 flex flex-col justify-between rounded-[1.5rem] border border-slate-200/80 bg-slate-50/60 p-4 shadow-[0_12px_24px_-24px_rgba(15,23,42,0.5)] md:p-5">
      <div className="mb-4 space-y-1.5">
        <h3 className="text-base font-semibold leading-6 text-slate-900 md:text-lg">{title}</h3>
        {description ? <p className="text-sm leading-6 text-slate-500">{description}</p> : null}
      </div>

      {hasData ? (
        <>
          <div className={`w-full min-w-0 ${heightClassName}`}>{children}</div>
          {footer ? <div className="mt-4">{footer}</div> : null}
        </>
      ) : (
        <div className="flex h-44 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 text-center text-sm text-slate-500">
          {emptyMessage}
        </div>
      )}
    </section>
  );
}
