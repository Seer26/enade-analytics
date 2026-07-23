import type { ReactNode } from "react";

type Props = {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  hasData?: boolean;
  emptyMessage?: string;
  heightClassName?: string;
  allowInternalScroll?: boolean;
  minChartWidth?: number;
};

export function ChartCard({
  title,
  description,
  children,
  footer,
  hasData = true,
  emptyMessage = "Não há dados disponíveis para este gráfico no recorte atual.",
  heightClassName = "h-[20rem]",
  allowInternalScroll = false,
  minChartWidth,
}: Props) {
  return (
    <section className="w-full min-w-0 flex flex-col justify-between rounded-[1.5rem] border border-slate-200/80 bg-slate-50/60 p-3.5 sm:p-4 md:p-5 shadow-[0_12px_24px_-24px_rgba(15,23,42,0.5)]">
      <div className="mb-3 space-y-1 md:mb-4 md:space-y-1.5">
        <h3 className="text-base font-semibold leading-6 text-slate-900 md:text-lg">{title}</h3>
        {description ? <p className="text-xs leading-5 text-slate-500 sm:text-sm sm:leading-6">{description}</p> : null}
      </div>

      {hasData ? (
        <>
          {allowInternalScroll || minChartWidth ? (
            <div className="w-full min-w-0 overflow-x-auto">
              <div
                style={{ minWidth: minChartWidth ? `${minChartWidth}px` : undefined }}
                className={`w-full min-w-0 min-h-[220px] ${heightClassName}`}
              >
                {children}
              </div>
            </div>
          ) : (
            <div className={`w-full min-w-0 min-h-[220px] ${heightClassName}`}>{children}</div>
          )}
          {footer ? <div className="mt-3 sm:mt-4">{footer}</div> : null}
        </>
      ) : (
        <div className="flex h-44 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 text-center text-sm text-slate-500">
          {emptyMessage}
        </div>
      )}
    </section>
  );
}
