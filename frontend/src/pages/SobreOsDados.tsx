import { PageHeader } from "../components/PageHeader";

export default function SobreOsDados() {
  return (
    <div className="mx-auto w-full max-w-5xl flex flex-col gap-8 px-4 py-6 md:gap-10 md:px-6">
      <PageHeader
        eyebrow="Documentação"
        title="Sobre os dados"
        description="Informações sobre a origem dos dados, recortes aplicados, significado dos indicadores e limitações metodológicas do ENADE Analytics."
      />

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8 space-y-4">
        <h2 className="text-xl font-bold text-enadeDarkBlue">Apresentação do Projeto</h2>
        <p className="text-sm leading-7 text-slate-700 md:text-base">
          O <strong>ENADE Analytics</strong> é uma aplicação web desenvolvida como parte de um Trabalho de Conclusão de Curso (TCC). Seu objetivo é apoiar a visualização, exploração e comparação de informações extraídas dos microdados do Exame Nacional de Desempenho dos Estudantes (ENADE), produzidos pelo Instituto Nacional de Estudos e Pesquisas Educacionais Anísio Teixeira (INEP), com foco em cursos da área de Computação.
        </p>
        <p className="text-sm leading-7 text-slate-700 md:text-base">
          Os dados apresentados dependem dos filtros selecionados pelo usuário, como ano e curso. As análises têm finalidade exploratória e devem ser interpretadas considerando as limitações da base original, a disponibilidade de registros e os recortes aplicados.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-enadeDarkBlue">Abrangência e Recortes</h2>
          <ul className="space-y-2 text-sm text-slate-700 leading-6">
            <li>
              <strong>Edições disponíveis:</strong> ENADE 2017 e ENADE 2021.
            </li>
            <li>
              <strong>Área de conhecimento:</strong> Cursos de graduação na área de Computação.
            </li>
            <li>
              <strong>Cursos cobertos:</strong> Ciência da Computação, Sistemas de Informação, Engenharia de Computação e Licenciatura em Computação.
            </li>
            <li>
              <strong>Registros na base geral:</strong> 665 registros no total (279 em 2017 e 386 em 2021).
            </li>
            <li>
              <strong>Registros com nota geral válida:</strong> 498 registros.
            </li>
          </ul>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-xl font-bold text-enadeDarkBlue">Limitações Metodológicas</h2>
          <p className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-xs leading-6 text-blue-950 font-medium">
            Os arquivos utilizados não possuem identificador individual do estudante. Por esse motivo, as análises são realizadas separadamente por conjunto de variáveis. Não são efetuados cruzamentos individuais entre arquivos diferentes. O código do curso é utilizado somente para agrupamentos e associação de metadados acadêmicos.
          </p>
          <ul className="space-y-2 text-sm text-slate-700 leading-6">
            <li>
              <strong>Caráter descritivo:</strong> As comparações exibidas no sistema são estritamente descritivas e não estabelecem relações de causa e efeito.
            </li>
            <li>
              <strong>Amostra variável:</strong> A amostra pode variar conforme o indicador analisado. Cada gráfico declara seu escopo de dados e tamanho de amostra de forma independente.
            </li>
            <li>
              <strong>Transversalidade:</strong> O ENADE avalia estudantes em um momento específico; o sistema não realiza acompanhamento longitudinal individualizado.
            </li>
          </ul>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-8 space-y-6">
        <h2 className="text-xl font-bold text-enadeDarkBlue">Glossário de Indicadores e Siglas</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
            <span className="inline-block rounded-lg bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-800">
              NT_GER
            </span>
            <h3 className="font-semibold text-slate-900">Nota Geral</h3>
            <p className="text-xs text-slate-600 leading-5">
              Desempenho consolidado do estudante no exame, ponderando a nota de formação geral (25%) e a do componente específico (75%).
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
            <span className="inline-block rounded-lg bg-sky-100 px-2.5 py-1 text-xs font-bold text-sky-800">
              NT_FG
            </span>
            <h3 className="font-semibold text-slate-900">Formação Geral</h3>
            <p className="text-xs text-slate-600 leading-5">
              Componente da avaliação relacionado a conhecimentos gerais, ética, cidadania e temas da atualidade.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
            <span className="inline-block rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-800">
              NT_CE
            </span>
            <h3 className="font-semibold text-slate-900">Componente Específico</h3>
            <p className="text-xs text-slate-600 leading-5">
              Componente da avaliação focado nas competências, habilidades e conteúdos específicos da área do curso.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2">
            <span className="inline-block rounded-lg bg-teal-100 px-2.5 py-1 text-xs font-bold text-teal-800">
              QE_I01 a QE_I69
            </span>
            <h3 className="font-semibold text-slate-900">Questionário do Estudante</h3>
            <p className="text-xs text-slate-600 leading-5">
              Perguntas socioeconômicas e de perfil respondidas pelos estudantes durante o processo do ENADE.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
