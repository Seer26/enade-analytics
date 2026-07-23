type Props = {
  label: string;
  value: string | number;
  helpText?: string;
  accentClassName?: string;
};

export function MetricCard({
  label,
  value,
  helpText,
  accentClassName = "bg-enadeDarkBlue",
}: Props) {
  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-slate-200/80 bg-white shadow-[0_12px_24px_-24px_rgba(15,23,42,0.45)] transition-shadow hover:shadow-[0_18px_36px_-24px_rgba(15,23,42,0.35)]">
      <div className={`h-1 w-full ${accentClassName}`} />
      <div className="px-4 py-4 md:px-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
          {label}
        </p>
        <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
        {helpText && <p className="mt-2 text-sm leading-6 text-slate-500">{helpText}</p>}
      </div>
    </div>
  );
}
