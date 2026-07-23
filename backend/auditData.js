const { all } = require("./db");
const CURSOS_LABELS = require("./courses.json");

function getCursoLabel(cursoId) {
  return CURSOS_LABELS[cursoId] ?? `Curso ${cursoId}`;
}

async function main() {
  const [overview, porCursoAno, scoreGranularity, duplicados] = await Promise.all([
    all(`
      SELECT
        COUNT(*) AS total_registros,
        SUM(valido) AS total_validos,
        COUNT(DISTINCT ano) AS total_anos,
        COUNT(DISTINCT co_curso) AS total_cursos,
        COUNT(DISTINCT sexo) AS total_sexos,
        MIN(idade) AS idade_min,
        MAX(idade) AS idade_max,
        AVG(idade) AS idade_media
      FROM enade_alunos
    `),
    all(`
      SELECT
        ano,
        co_curso,
        COUNT(*) AS total,
        SUM(CASE WHEN sexo = 'M' AND valido = 1 THEN 1 ELSE 0 END) AS masculino,
        SUM(CASE WHEN sexo = 'F' AND valido = 1 THEN 1 ELSE 0 END) AS feminino,
        MIN(idade) AS idade_min,
        MAX(idade) AS idade_max,
        AVG(idade) AS idade_media
      FROM enade_alunos
      GROUP BY ano, co_curso
      ORDER BY ano, co_curso
    `),
    all(`
      SELECT
        ano,
        co_curso,
        COUNT(DISTINCT nt_ger) AS scores_nt_ger,
        COUNT(DISTINCT nt_fg) AS scores_nt_fg,
        COUNT(DISTINCT nt_ce) AS scores_nt_ce
      FROM enade_alunos
      WHERE valido = 1
      GROUP BY ano, co_curso
      ORDER BY ano, co_curso
    `),
    all(`
      SELECT
        ano,
        co_curso,
        sexo AS tp_sexo,
        idade AS nu_idade,
        nt_ger,
        nt_fg,
        nt_ce,
        COUNT(*) AS total
      FROM enade_alunos
      WHERE valido = 1
      GROUP BY ano, co_curso, sexo, idade, nt_ger, nt_fg, nt_ce
      HAVING COUNT(*) > 1
      ORDER BY total DESC
      LIMIT 20
    `),
  ]);

  console.log("== Visao Geral ==");
  console.log(JSON.stringify(overview[0], null, 2));

  console.log("\n== Validacao por Curso/Ano ==");
  console.table(
    porCursoAno.map((row) => ({
      ano: row.ano,
      curso: getCursoLabel(row.co_curso),
      total: row.total,
      masculino: row.masculino,
      feminino: row.feminino,
      idade_min: row.idade_min,
      idade_max: row.idade_max,
      idade_media: Number(row.idade_media).toFixed(2),
    }))
  );

  console.log("\n== Granularidade das Notas ==");
  console.table(
    scoreGranularity.map((row) => ({
      ano: row.ano,
      curso: getCursoLabel(row.co_curso),
      nt_ger_distintos: row.scores_nt_ger,
      nt_fg_distintos: row.scores_nt_fg,
      nt_ce_distintos: row.scores_nt_ce,
    }))
  );

  console.log("\n== Padrões Duplicados Mais Frequentes ==");
  console.table(
    duplicados.map((row) => ({
      ano: row.ano,
      curso: getCursoLabel(row.co_curso),
      sexo: row.tp_sexo,
      idade: row.nu_idade,
      nt_ger: row.nt_ger,
      nt_fg: row.nt_fg,
      nt_ce: row.nt_ce,
      repeticoes: row.total,
    }))
  );

  const anomalies = [];

  scoreGranularity.forEach((row) => {
    if (row.scores_nt_ger === 1 && row.scores_nt_fg === 1 && row.scores_nt_ce === 1) {
      anomalies.push(
        `${row.ano} | ${getCursoLabel(row.co_curso)}: notas aparecem com um unico valor por curso/ano`
      );
    }
  });

  porCursoAno.forEach((row) => {
    if (row.feminino === 0 || row.masculino === 0) {
      anomalies.push(
        `${row.ano} | ${getCursoLabel(row.co_curso)}: distribuicao por sexo com apenas um sexo presente`
      );
    }
    if (row.idade_min >= 40) {
      anomalies.push(
        `${row.ano} | ${getCursoLabel(row.co_curso)}: todas as idades estao na faixa 40+`
      );
    }
  });

  console.log("\n== Anomalias Detectadas ==");
  if (!anomalies.length) {
    console.log("Nenhuma anomalia detectada pelas regras atuais.");
  } else {
    anomalies.forEach((item) => console.log(`- ${item}`));
  }
}

main().catch((error) => {
  console.error("Falha na auditoria dos dados:", error);
  process.exit(1);
});
