import type { ReactElement } from "react";
import { Navigate } from "react-router-dom";
import { useFiltros } from "../context/FiltrosContext";

export function RequireSetup({ children }: { children: ReactElement }) {
  const { setupCompleto } = useFiltros();

  if (!setupCompleto) {
    return <Navigate to="/" replace />;
  }

  return children;
}
