import { createContext, useContext, useMemo, useState } from "react";
import type { Ano, FiltrosEnade } from "../services/types";

type SetupState = {
  started: boolean;
  anoSelecionado: boolean;
  cursoSelecionado: boolean;
};

type Ctx = {
  filtros: FiltrosEnade;
  setFiltros: (f: FiltrosEnade) => void;
  setup: SetupState;
  setupCompleto: boolean;
  startSetup: () => void;
  setAnoSelecionado: (value: boolean) => void;
  setCursoSelecionado: (value: boolean) => void;
  resetFiltros: () => void;
  resetSetup: () => void;
};

const FiltrosContext = createContext<Ctx | null>(null);
const FILTROS_STORAGE_KEY = "enade_filtros";
const SETUP_STORAGE_KEY = "enade_setup";

const filtrosIniciais: FiltrosEnade = {
  anos: [2017, 2021],
};

const setupInicial: SetupState = {
  started: false,
  anoSelecionado: false,
  cursoSelecionado: false,
};

function carregarSetup(): SetupState {
  if (typeof window === "undefined") return setupInicial;
  const raw = window.sessionStorage.getItem(SETUP_STORAGE_KEY);
  if (!raw) return setupInicial;
  try {
    const parsed = JSON.parse(raw) as Partial<SetupState>;
    return {
      started: Boolean(parsed.started),
      anoSelecionado: Boolean(parsed.anoSelecionado),
      cursoSelecionado: Boolean(parsed.cursoSelecionado),
    };
  } catch {
    return setupInicial;
  }
}

function carregarFiltros(): FiltrosEnade {
  if (typeof window === "undefined") return filtrosIniciais;
  const raw = window.sessionStorage.getItem(FILTROS_STORAGE_KEY);
  if (!raw) return filtrosIniciais;
  try {
    const parsed = JSON.parse(raw) as Partial<FiltrosEnade>;
    const anos =
      parsed.anos?.length
        ? parsed.anos
        : parsed.ano && parsed.ano !== "ambos"
          ? [parsed.ano]
          : filtrosIniciais.anos;
    return {
      ...filtrosIniciais,
      ...parsed,
      anos,
    };
  } catch {
    return filtrosIniciais;
  }
}

export function FiltrosProvider({ children }: { children: React.ReactNode }) {
  const [filtros, setFiltrosState] = useState<FiltrosEnade>(() => carregarFiltros());
  const [setup, setSetup] = useState<SetupState>(() => carregarSetup());

  const setFiltros = (next: FiltrosEnade) => {
    setFiltrosState(next);
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(FILTROS_STORAGE_KEY, JSON.stringify(next));
    }
  };

  const startSetup = () => {
    setSetup((current) => {
      const next = { ...current, started: true };
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(next));
      }
      return next;
    });
  };

  const setAnoSelecionado = (value: boolean) => {
    setSetup((current) => {
      const next = {
        ...current,
        started: true,
        anoSelecionado: value,
        cursoSelecionado: value ? current.cursoSelecionado : false,
      };
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(next));
      }
      return next;
    });
  };

  const setCursoSelecionado = (value: boolean) => {
    setSetup((current) => {
      const next = {
        ...current,
        started: true,
        cursoSelecionado: value,
      };
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(next));
      }
      return next;
    });
  };

  const resetSetup = () => {
    setFiltros(filtrosIniciais);
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(SETUP_STORAGE_KEY);
      window.sessionStorage.removeItem(FILTROS_STORAGE_KEY);
    }
    setSetup(setupInicial);
  };

  const resetFiltros = () => {
    resetSetup();
  };

  const setupCompleto =
    setup.started && setup.anoSelecionado && setup.cursoSelecionado;
  const value = useMemo(
    () => ({
      filtros,
      setFiltros,
      setup,
      setupCompleto,
      startSetup,
      setAnoSelecionado,
      setCursoSelecionado,
      resetFiltros,
      resetSetup,
    }),
    [filtros, setup, setupCompleto]
  );

  return (
    <FiltrosContext.Provider value={value}>
      {children}
    </FiltrosContext.Provider>
  );
}

export function useFiltros() {
  const ctx = useContext(FiltrosContext);
  if (!ctx) {
    throw new Error("useFiltros deve ser usado dentro de FiltrosProvider");
  }
  return ctx;
}

export function useAno(): [Ano, (a: Ano) => void] {
  const { filtros, setFiltros } = useFiltros();
  const ano: Ano = filtros.anos.length === 2 ? "ambos" : filtros.anos[0] ?? 2017;
  const setAno = (nextAno: Ano) =>
    setFiltros({ ...filtros, anos: nextAno === "ambos" ? [2017, 2021] : [nextAno] });
  return [ano, setAno];
}
