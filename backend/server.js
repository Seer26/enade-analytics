const express = require("express");
const cors = require("cors");
const { all, get } = require("./db");

const app = express();
const PORT = Number(process.env.PORT) || 4000;
const DEBUG_ENADE = process.env.DEBUG_ENADE === "true";
const TABLE_NAME = "enade_alunos";

app.use(cors());
app.use(express.json());
app.use("/api", (req, res, next) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  next();
});

function buildFilters(query) {
  const where = ["valido = 1"];
  const params = [];
  const buildInClause = (column, rawValue) => {
    const values = String(rawValue)
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (!values.length) return;
    if (values.length === 1) {
      where.push(`${column} = ?`);
      params.push(values[0]);
      return;
    }

    where.push(`${column} IN (${values.map(() => "?").join(",")})`);
    params.push(...values);
  };

  if (query.ano) {
    where.push("ano = ?");
    params.push(Number(query.ano));
  }

  if (query.anos) {
    const anos = String(query.anos)
      .split(",")
      .map((item) => Number(item.trim()))
      .filter(Number.isFinite);
    if (anos.length === 1) {
      where.push("ano = ?");
      params.push(anos[0]);
    } else if (anos.length > 1) {
      where.push(`ano IN (${anos.map(() => "?").join(",")})`);
      params.push(...anos);
    }
  }

  if (query.curso) {
    where.push("co_curso = ?");
    params.push(Number(query.curso));
  }

  if (query.cursos) {
    const cursos = String(query.cursos)
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .map((item) => {
        const [coCurso, coMunicCurso, coUfCurso] = item.split("-");
        return {
          co_curso: Number(coCurso),
          co_munic_curso: coMunicCurso ? Number(coMunicCurso) : null,
          co_uf_curso: coUfCurso ? Number(coUfCurso) : null,
        };
      })
      .filter((item) => Number.isFinite(item.co_curso));

    if (cursos.length) {
      where.push(
        `(${cursos
          .map((curso) =>
            curso.co_munic_curso === null || curso.co_uf_curso === null
              ? "(co_curso = ?)"
              : "(co_curso = ? AND co_munic_curso = ? AND co_uf_curso = ?)"
          )
          .join(" OR ")})`
      );
      cursos.forEach((curso) => {
        if (curso.co_munic_curso === null || curso.co_uf_curso === null) {
          params.push(curso.co_curso);
        } else {
          params.push(curso.co_curso, curso.co_munic_curso, curso.co_uf_curso);
        }
      });
    }
  }

  if (query.sexo) {
    const sexos = String(query.sexo)
      .split(",")
      .map((s) => s.trim());
    if (sexos.length === 1) {
      where.push("sexo = ?");
      params.push(sexos[0]);
    } else if (sexos.length > 1) {
      where.push(`sexo IN (${sexos.map(() => "?").join(",")})`);
      params.push(...sexos);
    }
  }

  if (query.idadeMin) {
    where.push("idade >= ?");
    params.push(Number(query.idadeMin));
  }
  if (query.idadeMax) {
    where.push("idade <= ?");
    params.push(Number(query.idadeMax));
  }

  if (query.ntGerMin) {
    where.push("nt_ger >= ?");
    params.push(Number(query.ntGerMin));
  }
  if (query.ntGerMax) {
    where.push("nt_ger <= ?");
    params.push(Number(query.ntGerMax));
  }

  if (query.ntFgMin) {
    where.push("nt_fg >= ?");
    params.push(Number(query.ntFgMin));
  }
  if (query.ntFgMax) {
    where.push("nt_fg <= ?");
    params.push(Number(query.ntFgMax));
  }

  if (query.anoIngressoMin) {
    where.push("ano_ingresso >= ?");
    params.push(Number(query.anoIngressoMin));
  }
  if (query.anoIngressoMax) {
    where.push("ano_ingresso <= ?");
    params.push(Number(query.anoIngressoMax));
  }

  if (query.modalidade) {
    buildInClause("modalidade", query.modalidade);
  }

  if (query.turno) {
    buildInClause("turno", query.turno);
  }

  if (query.qe_i09) {
    buildInClause("qe_i09", query.qe_i09);
  }

  if (query.qe_i17) {
    buildInClause("qe_i17", query.qe_i17);
  }

  const whereSql = where.length ? "WHERE " + where.join(" AND ") : "";
  return { whereSql, params };
}

function summarizeDebugRows(rows) {
  const porCurso = {};

  rows.forEach((row) => {
    const key = `${row.ano}-${row.co_curso}`;
    if (!porCurso[key]) {
      porCurso[key] = {
        ano: row.ano,
        co_curso: row.co_curso,
        total: 0,
        masculino: 0,
        feminino: 0,
        ate24: 0,
        de25a39: 0,
        acima40: 0,
      };
    }

    porCurso[key].total += 1;
    const sexo = row.sexo ?? row.tp_sexo;
    const idade = row.idade ?? row.nu_idade;

    if (sexo === "M") porCurso[key].masculino += 1;
    if (sexo === "F") porCurso[key].feminino += 1;

    if (typeof idade === "number") {
      if (idade <= 24) porCurso[key].ate24 += 1;
      else if (idade <= 39) porCurso[key].de25a39 += 1;
      else porCurso[key].acima40 += 1;
    }
  });

  return Object.values(porCurso);
}

function debugLogFilteredRows(label, query, rows) {
  if (!DEBUG_ENADE) return;
  console.log(`[DEBUG_ENADE] ${label}`);
  console.log("[DEBUG_ENADE] query:", query);
  console.table(summarizeDebugRows(rows));
}

app.get("/api/resumo", async (req, res) => {
  try {
    const { whereSql, params } = buildFilters(req.query);
    const totalRow = await get(
      `SELECT COUNT(*) AS total FROM ${TABLE_NAME} ${whereSql}`,
      params
    );
    const cursosRows = await all(
      `SELECT DISTINCT co_curso FROM ${TABLE_NAME} WHERE valido = 1`,
      []
    );

    res.json({
      totalAlunos: totalRow ? totalRow.total : 0,
      totalCursos: cursosRows.length,
      anosDisponiveis: [2017, 2021],
      indicadoresDisponiveis: 13,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar resumo" });
  }
});

app.get("/api/distribuicao-alunos-ano", async (req, res) => {
  try {
    const rows = await all(
      `SELECT ano, COUNT(*) AS total
       FROM ${TABLE_NAME}
       WHERE valido = 1
       GROUP BY ano
       ORDER BY ano`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao buscar distribuição por ano" });
  }
});

app.get("/api/registros", async (req, res) => {
  try {
    const page = Number(req.query.page || 1);
    const pageSize = Number(req.query.pageSize || 20);
    const offset = (page - 1) * pageSize;

    const { whereSql, params } = buildFilters(req.query);
    const totalRow = await get(
      `SELECT COUNT(*) AS total FROM ${TABLE_NAME} ${whereSql}`,
      params
    );

    const rows = await all(
      `SELECT
         id,
         ano,
         co_curso,
         no_curso,
         sexo AS tp_sexo,
         idade AS nu_idade,
         faixa_etaria,
         nt_ce,
         nt_fg,
         nt_ger,
         valido,
         ano_ingresso,
         ano_fim_em,
         modalidade,
         turno,
         co_grupo,
         co_ies,
         co_munic_curso,
         co_orgacad,
         co_regiao_curso,
         co_uf_curso,
         qe_i09,
         qe_i10,
         qe_i15,
         qe_i17,
         qe_i18,
         qe_i69
       FROM ${TABLE_NAME}
       ${whereSql}
       ORDER BY ano, id
       LIMIT ? OFFSET ?`,
      [...params, pageSize, offset]
    );

    debugLogFilteredRows("registros filtrados", req.query, rows);

    res.json({
      registros: rows,
      total: totalRow ? totalRow.total : 0,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao listar registros" });
  }
});

app.get("/api/media-nt-ger-por-curso", async (req, res) => {
  try {
    const params = [];
    const where = ["valido = 1"];
    if (req.query.ano) {
      where.push("ano = ?");
      params.push(Number(req.query.ano));
    }
    const rows = await all(
      `SELECT ano, co_curso, AVG(nt_ger) AS media_nt_ger
       FROM ${TABLE_NAME}
       WHERE ${where.join(" AND ")}
       GROUP BY ano, co_curso
       ORDER BY co_curso, ano`,
      params
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao calcular média NT_GER por curso" });
  }
});

app.get("/api/media-nt-fg-por-ano", async (req, res) => {
  try {
    const rows = await all(
      `SELECT ano, AVG(nt_fg) AS media_nt_fg
       FROM ${TABLE_NAME}
       WHERE valido = 1
       GROUP BY ano
       ORDER BY ano`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao calcular média NT_FG por ano" });
  }
});

app.get("/api/distribuicao-sexo-ano", async (req, res) => {
  try {
    const rows = await all(
      `SELECT ano, sexo, COUNT(*) AS total
       FROM ${TABLE_NAME}
       WHERE valido = 1 AND sexo IS NOT NULL
       GROUP BY ano, sexo
       ORDER BY ano`
    );
    const agg = {};
    for (const r of rows) {
      if (!agg[r.ano]) agg[r.ano] = { ano: r.ano, M: 0, F: 0 };
      if (r.sexo === "M") agg[r.ano].M += r.total;
      if (r.sexo === "F") agg[r.ano].F += r.total;
    }
    res.json(Object.values(agg));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao calcular distribuição por sexo" });
  }
});

app.get("/api/distribuicao-idade-faixa", async (req, res) => {
  try {
    const rows = await all(
      `SELECT ano, idade
       FROM ${TABLE_NAME}
       WHERE valido = 1 AND idade IS NOT NULL`
    );
    const faixas = [
      { label: "18-24", min: 18, max: 24 },
      { label: "25-29", min: 25, max: 29 },
      { label: "30-39", min: 30, max: 39 },
      { label: "40+", min: 40, max: 120 },
    ];

    const acc = {};
    for (const r of rows) {
      const idade = r.idade;
      const ano = r.ano;
      const faixa = faixas.find((f) => idade >= f.min && idade <= f.max);
      if (!faixa) continue;
      const key = ano + "-" + faixa.label;
      if (!acc[key]) {
        acc[key] = { ano, faixa: faixa.label, total: 0 };
      }
      acc[key].total += 1;
    }

    res.json(Object.values(acc));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erro ao calcular distribuição de idade" });
  }
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "ENADE Analytics API",
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`API ENADE Analytics (SQLite) rodando em http://0.0.0.0:${PORT}`);
});
