export function DataErrorNotice({ message }: { message: string }) {
  if (!message) return null;

  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-sm leading-6 text-red-800 shadow-sm">
      <p className="font-semibold">Não foi possível carregar os dados.</p>
      <p>{message}</p>
    </div>
  );
}

export const DEFAULT_DATA_ERROR =
  "Verifique se o sistema foi iniciado corretamente e tente novamente.";
