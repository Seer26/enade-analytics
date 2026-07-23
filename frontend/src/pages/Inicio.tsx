import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useFiltros } from "../context/FiltrosContext";
import { ThemeToggle } from "../components/ThemeToggle";

type FeatureCardProps = {
  title: string;
  description: string;
  icon: ReactNode;
};

type StepCardProps = {
  step: string;
  title: string;
  description: string;
};

function FeatureCard({ title, description, icon }: FeatureCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-enadeLightBlue text-enadeDarkBlue">
          {icon}
        </div>
        <div>
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
        </div>
      </div>
    </article>
  );
}

function StepCard({ step, title, description }: StepCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-4">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-enadeDarkBlue text-sm font-bold text-white">
          {step}
        </span>
        <div>
          <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
          <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
        </div>
      </div>
    </article>
  );
}

function InstitutionalCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
      <p className="text-sm text-sky-100">{label}</p>
      <p className="mt-2 text-lg font-semibold text-white">{value}</p>
    </div>
  );
}

function ChartIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
      <path d="M5 19V10M12 19V5M19 19v-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4 19.5h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function CompareIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
      <path d="M7 6h10M7 12h6M7 18h10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="17" cy="12" r="2" fill="currentColor" />
      <circle cx="11" cy="6" r="2" fill="currentColor" />
      <circle cx="13" cy="18" r="2" fill="currentColor" />
    </svg>
  );
}

function TableIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
      <rect x="4" y="5" width="16" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 10h16M10 5v14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export default function Inicio() {
  const navigate = useNavigate();
  const { resetSetup, startSetup } = useFiltros();

  const iniciar = () => {
    resetSetup();
    startSetup();
    navigate("/setup/ano");
  };

  return (
    <div className="min-h-screen bg-enadeGray px-6 py-6 md:px-10 md:py-8">
      <div className="mx-auto mb-4 flex w-full max-w-7xl justify-end">
        <ThemeToggle />
      </div>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10">
        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="grid gap-8 px-6 py-8 md:px-10 md:py-10 lg:grid-cols-[1.3fr_0.7fr] lg:items-center">
            <div className="space-y-6">
              <div className="space-y-3">
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-enadeDarkBlue">
                  Plataforma de análise educacional
                </p>
                <h1 className="text-4xl font-bold tracking-tight text-enadeDarkBlue md:text-5xl">
                  ENADE Analytics
                </h1>
                <h2 className="text-xl font-semibold text-slate-800 md:text-2xl">
                  Análise visual e orientada dos dados do ENADE para cursos da área de
                  Computação.
                </h2>
                <p className="max-w-3xl text-base leading-7 text-slate-600">
                  A plataforma apoia a leitura de indicadores, comparações entre recortes e
                  interpretação dos resultados do ENADE em uma interface objetiva, clara e
                  acadêmica.
                </p>
              </div>
            </div>

            <aside className="rounded-3xl bg-gradient-to-br from-enadeDarkBlue via-sky-800 to-sky-600 p-6 text-white shadow-inner">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-100/90">
                Visão da ferramenta
              </p>
              <div className="mt-6 space-y-4">
                <InstitutionalCard label="Foco da análise" value="Cursos de Computação" />
                <InstitutionalCard label="Experiência" value="Navegação simples, visual e direta" />
                <InstitutionalCard label="Início rápido" value="Escolha ano, curso e avance para o painel" />
              </div>
            </aside>
          </div>
        </section>

        <section className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
              Funcionalidades
            </p>
            <h2 className="text-2xl font-bold text-slate-900">
              O que a ferramenta permite fazer
            </h2>
            <p className="max-w-3xl text-sm leading-6 text-slate-600">
              Os recursos principais foram organizados para tornar a leitura inicial mais rápida.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <FeatureCard
              title="Indicadores do ENADE"
              description="Visualize os principais indicadores do recorte selecionado."
              icon={<ChartIcon />}
            />
            <FeatureCard
              title="Comparação entre cursos e anos"
              description="Compare resultados entre cursos e diferentes anos do exame."
              icon={<CompareIcon />}
            />
            <FeatureCard
              title="Gráficos e tabelas"
              description="Explore os dados em visualizações e tabelas de apoio."
              icon={<TableIcon />}
            />
          </div>
        </section>

        <section className="space-y-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">
              Como funciona
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <StepCard
              step="1"
              title="Escolha o ano"
              description="Defina o recorte temporal inicial para orientar toda a navegação seguinte."
            />
            <StepCard
              step="2"
              title="Selecione o curso"
              description="Escolha o curso da área de Computação que deseja analisar dentro do sistema."
            />
            <StepCard
              step="3"
              title="Análise dos dados no painel"
              description="Acesse indicadores, gráficos, comparações, tabelas e exportações no ambiente principal."
            />
          </div>
        </section>

        <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-gradient-to-r from-slate-950 via-enadeDarkBlue to-sky-800 text-white shadow-sm">
          <div className="grid gap-8 px-6 py-8 md:px-10 md:py-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div className="space-y-4">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-100/85">
                Sobre o projeto
              </p>
              <h2 className="max-w-3xl text-3xl font-bold tracking-tight">
                Ferramenta de apoio à análise acadêmica de dados educacionais
              </h2>
              <p className="max-w-4xl text-sm leading-7 text-sky-50/90 md:text-base">
                O ENADE Analytics foi estruturado para apoiar estudos sobre desempenho, perfil e
                distribuição dos estudantes da área de Computação, com foco em clareza visual,
                organização das informações e leitura analítica adequada ao contexto acadêmico.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <InstitutionalCard label="Diretriz" value="Usabilidade, interpretação e consistência visual" />
              <InstitutionalCard label="Aplicação" value="Leitura orientada de indicadores e comparações do ENADE" />
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-gradient-to-r from-enadeDarkBlue via-sky-800 to-sky-600 px-6 py-10 text-center text-white shadow-sm md:px-8">
          <div className="mx-auto max-w-2xl space-y-5">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-100/90">
              Próximo passo
            </p>
            <h2 className="text-3xl font-bold">Pronto para começar?</h2>
            <button
              type="button"
              onClick={iniciar}
              className="inline-flex min-w-64 items-center justify-center rounded-xl bg-white px-8 py-4 text-lg font-semibold text-enadeDarkBlue shadow-sm transition-opacity hover:opacity-95"
            >
              Iniciar análise
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
