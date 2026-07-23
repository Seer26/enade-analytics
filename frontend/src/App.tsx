import { lazy, Suspense } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import { RequireSetup } from "./components/RequireSetup";

const Home = lazy(() => import("./pages/Home"));
const Tabelas = lazy(() => import("./pages/Tabelas"));
const Exportacao = lazy(() => import("./pages/Exportacao"));
const SobreOsDados = lazy(() => import("./pages/SobreOsDados"));
const Inicio = lazy(() => import("./pages/Inicio"));
const SetupAno = lazy(() => import("./pages/SetupAno"));
const SetupCurso = lazy(() => import("./pages/SetupCurso"));

function ProtectedLayout() {
  return (
    <RequireSetup>
      <Layout>
        <Outlet />
      </Layout>
    </RequireSetup>
  );
}

function StandardLayout() {
  return (
    <Layout>
      <Outlet />
    </Layout>
  );
}

function PageLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-enadeGray px-6 text-sm text-slate-600">
      Carregando a aplicação...
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/setup/ano" element={<SetupAno />} />
        <Route path="/setup/curso" element={<SetupCurso />} />

        <Route element={<StandardLayout />}>
          <Route path="/sobre" element={<SobreOsDados />} />
        </Route>

        <Route element={<ProtectedLayout />}>
          <Route path="/dashboard" element={<Home />} />
          <Route path="/comparacoes" element={<Navigate to="/dashboard" replace />} />
          <Route path="/tabelas" element={<Tabelas />} />
          <Route path="/exportacao" element={<Exportacao />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
