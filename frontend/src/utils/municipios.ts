export const municipiosPorCodigo: Record<number, string> = {
  3303302: "Niterói",
  3304524: "Rio das Ostras",
  3304706: "Santo Antônio de Pádua",
};

export function getMunicipioLabel(codigo?: number | null) {
  if (!codigo) return null;
  return municipiosPorCodigo[codigo] ?? null;
}

export function formatarLocalidade({
  municipioCodigo,
  municipioNome,
  ufSigla,
}: {
  municipioCodigo?: number | null;
  municipioNome?: string | null;
  ufSigla?: string | null;
}) {
  const municipio = municipioNome?.trim() || getMunicipioLabel(municipioCodigo ?? null);

  if (municipio && ufSigla) {
    return `${municipio}/${ufSigla}`;
  }

  if (municipio) {
    return municipio;
  }

  if (municipioCodigo) {
    return `Município ${municipioCodigo}`;
  }

  return "Localidade não informada";
}
