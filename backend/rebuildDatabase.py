import json
import shutil
import sqlite3
from pathlib import Path

import pandas as pd


BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "db" / "enade.db"
REBUILT_DB_PATH = BASE_DIR / "db" / "enade_rebuilt.db"
BACKUP_PATH = BASE_DIR / "db" / "enade.db.bak"
COURSES_PATH = BASE_DIR / "courses.json"
YEARS = [2017, 2021]
MOJIBAKE_MARKERS = ("Ã", "â", "Ê", "�")
TEXT_COLUMNS = [
    "no_curso",
    "sexo",
    "faixa_etaria",
    "modalidade",
    "turno",
    "qe_i09",
    "qe_i10",
    "qe_i15",
    "qe_i17",
    "qe_i18",
    "qe_i69",
]
ACTIVE_REBUILT_DB_PATH = REBUILT_DB_PATH


def load_courses():
    with COURSES_PATH.open("r", encoding="utf-8") as file:
        raw = json.load(file)
    return {int(key): ensure_utf8_text(value) for key, value in raw.items()}


def repair_latin1_to_utf8(value):
    if not isinstance(value, str):
        return value
    try:
        repaired = value.encode("latin1").decode("utf-8")
    except (UnicodeEncodeError, UnicodeDecodeError):
        return value
    return repaired


def ensure_utf8_text(value):
    if pd.isna(value):
        return None
    if not isinstance(value, str):
        return value
    value = value.strip()
    if not value:
        return None
    if any(marker in value for marker in MOJIBAKE_MARKERS):
        repaired = repair_latin1_to_utf8(value)
        if repaired != value:
            value = repaired
    return value


COURSES = load_courses()


def faixa_etaria(idade):
    if pd.isna(idade):
        return None
    idade = int(idade)
    if idade <= 20:
        return "ate_20"
    if idade <= 25:
        return "21_25"
    if idade <= 30:
        return "26_30"
    if idade <= 40:
        return "31_40"
    return "acima_40"


def normalize_sexo(value):
    if pd.isna(value):
        return None
    value = str(value).strip().upper()
    if value in {"M", "MASCULINO", "1"}:
        return "M"
    if value in {"F", "FEMININO", "2"}:
        return "F"
    return None


def to_int(value):
    if pd.isna(value):
        return None
    try:
        return int(value)
    except (TypeError, ValueError):
        return None


def to_float(value):
    if pd.isna(value):
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def read_xlsx(path):
    dataframe = pd.read_excel(path, dtype=object, engine="openpyxl")
    object_columns = dataframe.select_dtypes(include=["object"]).columns
    for column in object_columns:
        dataframe.loc[:, column] = dataframe[column].map(ensure_utf8_text)
    return dataframe


def prepare_ordered(df, course_column="CO_CURSO"):
    prepared = df[df[course_column].isin(COURSES.keys())].copy()
    prepared.loc[:, course_column] = prepared[course_column].astype(int)
    prepared.loc[:, "ordem_curso"] = prepared.groupby(course_column).cumcount() + 1
    return prepared


def merge_by_course_order(base, source, columns):
    source_cols = ["CO_CURSO", "ordem_curso", *columns]
    return base.merge(source[source_cols], on=["CO_CURSO", "ordem_curso"], how="left")


def build_year_dataframe(year):
    year_dir = BASE_DIR / "raw_data" / str(year) / str(year)

    arquivo1 = prepare_ordered(read_xlsx(year_dir / f"arquivo1_{year}.xlsx"))
    arquivo2 = prepare_ordered(read_xlsx(year_dir / f"arquivo2_{year}.xlsx"))
    arquivo3 = prepare_ordered(read_xlsx(year_dir / f"arquivo3_{year}.xlsx"))
    arquivo5 = prepare_ordered(read_xlsx(year_dir / f"arquivo5_{year}.xlsx"))
    arquivo6 = prepare_ordered(read_xlsx(year_dir / f"arquivo6_{year}.xlsx"))
    arquivo15 = prepare_ordered(read_xlsx(year_dir / f"arquivo15_{year}.xlsx"))
    arquivo16 = prepare_ordered(read_xlsx(year_dir / f"arquivo16_{year}.xlsx"))
    arquivo21 = prepare_ordered(read_xlsx(year_dir / f"arquivo21_{year}.xlsx"))
    arquivo23 = prepare_ordered(read_xlsx(year_dir / f"arquivo23_{year}.xlsx"))
    arquivo24 = prepare_ordered(read_xlsx(year_dir / f"arquivo24_{year}.xlsx"))
    arquivo33 = prepare_ordered(read_xlsx(year_dir / f"arquivo33_{year}.xlsx"))

    base = arquivo1.copy()
    base = merge_by_course_order(base, arquivo2, ["ANO_FIM_EM", "ANO_IN_GRAD", "CO_TURNO_GRADUACAO"])
    base = merge_by_course_order(base, arquivo5, ["TP_SEXO"])
    base = merge_by_course_order(base, arquivo6, ["NU_IDADE"])
    base = merge_by_course_order(base, arquivo3, ["NT_CE", "NT_FG", "NT_GER"])
    base = merge_by_course_order(base, arquivo15, ["QE_I09"])
    base = merge_by_course_order(base, arquivo16, ["QE_I10"])
    base = merge_by_course_order(base, arquivo21, ["QE_I15"])
    base = merge_by_course_order(base, arquivo23, ["QE_I17"])
    base = merge_by_course_order(base, arquivo24, ["QE_I18"])
    base = merge_by_course_order(base, arquivo33, ["QE_I69"])

    base = base.copy()
    base.loc[:, "ano"] = year
    base.loc[:, "co_curso"] = base["CO_CURSO"].astype(int)
    base.loc[:, "no_curso"] = base["co_curso"].map(COURSES)
    base.loc[:, "sexo"] = base["TP_SEXO"].map(normalize_sexo)
    base.loc[:, "idade"] = base["NU_IDADE"].map(to_int)
    base.loc[:, "faixa_etaria"] = base["idade"].map(faixa_etaria)
    base.loc[:, "nt_ce"] = base["NT_CE"].map(to_float)
    base.loc[:, "nt_fg"] = base["NT_FG"].map(to_float)
    base.loc[:, "nt_ger"] = base["NT_GER"].map(to_float)
    base.loc[:, "ano_fim_em"] = base["ANO_FIM_EM"].map(to_int)
    base.loc[:, "ano_ingresso"] = base["ANO_IN_GRAD"].map(to_int)
    base.loc[:, "turno"] = base["CO_TURNO_GRADUACAO"].map(
        lambda value: str(int(value)) if pd.notna(value) else None
    )
    base.loc[:, "modalidade"] = base["CO_MODALIDADE"].map(
        lambda value: str(int(value)) if pd.notna(value) else None
    )
    base.loc[:, "valido"] = base.apply(
        lambda row: 1 if all(pd.notna([row["nt_ce"], row["nt_fg"], row["nt_ger"]])) else 0,
        axis=1,
    )

    for column in TEXT_COLUMNS:
        if column in base.columns:
            base.loc[:, column] = base[column].map(ensure_utf8_text)

    return base[
        [
            "ano",
            "co_curso",
            "no_curso",
            "sexo",
            "idade",
            "faixa_etaria",
            "nt_ger",
            "nt_fg",
            "nt_ce",
            "valido",
            "ano_fim_em",
            "ano_ingresso",
            "modalidade",
            "turno",
            "CO_CATEGAD",
            "CO_GRUPO",
            "CO_IES",
            "CO_MUNIC_CURSO",
            "CO_ORGACAD",
            "CO_REGIAO_CURSO",
            "CO_UF_CURSO",
            "QE_I09",
            "QE_I10",
            "QE_I15",
            "QE_I17",
            "QE_I18",
            "QE_I69",
            "ordem_curso",
        ]
    ].rename(
        columns={
            "CO_CATEGAD": "co_categad",
            "CO_GRUPO": "co_grupo",
            "CO_IES": "co_ies",
            "CO_MUNIC_CURSO": "co_munic_curso",
            "CO_ORGACAD": "co_orgacad",
            "CO_REGIAO_CURSO": "co_regiao_curso",
            "CO_UF_CURSO": "co_uf_curso",
            "QE_I09": "qe_i09",
            "QE_I10": "qe_i10",
            "QE_I15": "qe_i15",
            "QE_I17": "qe_i17",
            "QE_I18": "qe_i18",
            "QE_I69": "qe_i69",
            "ordem_curso": "ordem_no_curso",
        }
    )


def create_database(dataframe):
    if DB_PATH.exists() and not BACKUP_PATH.exists():
        shutil.copy2(DB_PATH, BACKUP_PATH)

    target_path = resolve_rebuild_target_path()

    connection = sqlite3.connect(target_path)
    cursor = connection.cursor()

    cursor.execute(
        """
        CREATE TABLE enade_alunos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          ano INTEGER NOT NULL,
          co_curso INTEGER NOT NULL,
          no_curso TEXT,
          sexo TEXT,
          idade INTEGER,
          faixa_etaria TEXT,
          nt_ger REAL,
          nt_fg REAL,
          nt_ce REAL,
          valido INTEGER DEFAULT 1,
          ano_fim_em INTEGER,
          ano_ingresso INTEGER,
          modalidade TEXT,
          turno TEXT,
          co_categad INTEGER,
          co_grupo INTEGER,
          co_ies INTEGER,
          co_munic_curso INTEGER,
          co_orgacad INTEGER,
          co_regiao_curso INTEGER,
          co_uf_curso INTEGER,
          qe_i09 TEXT,
          qe_i10 TEXT,
          qe_i15 TEXT,
          qe_i17 TEXT,
          qe_i18 TEXT,
          qe_i69 TEXT,
          ordem_no_curso INTEGER
        )
        """
    )

    dataframe.to_sql("enade_alunos", connection, if_exists="append", index=False)
    fix_database_text_encoding(connection)
    cursor.execute("CREATE INDEX idx_enade_alunos_ano ON enade_alunos (ano)")
    cursor.execute("CREATE INDEX idx_enade_alunos_curso ON enade_alunos (co_curso)")
    cursor.execute("CREATE INDEX idx_enade_alunos_valido ON enade_alunos (valido)")
    connection.commit()
    connection.close()


def fix_database_text_encoding(connection):
    cursor = connection.cursor()
    cursor.execute("PRAGMA table_info(enade_alunos)")
    available_columns = {row[1] for row in cursor.fetchall()}
    columns = [column for column in TEXT_COLUMNS if column in available_columns]

    if not columns:
        return

    select_sql = "SELECT id, " + ", ".join(columns) + " FROM enade_alunos"
    rows = cursor.execute(select_sql).fetchall()

    updates = []
    for row in rows:
        row_id = row[0]
        original_values = row[1:]
        fixed_values = [ensure_utf8_text(value) for value in original_values]
        if fixed_values != list(original_values):
            updates.append((*fixed_values, row_id))

    if not updates:
        return

    assignments = ", ".join(f"{column} = ?" for column in columns)
    update_sql = f"UPDATE enade_alunos SET {assignments} WHERE id = ?"
    cursor.executemany(update_sql, updates)


def resolve_rebuild_target_path():
    global ACTIVE_REBUILT_DB_PATH

    if not REBUILT_DB_PATH.exists():
        ACTIVE_REBUILT_DB_PATH = REBUILT_DB_PATH
        return ACTIVE_REBUILT_DB_PATH

    try:
        REBUILT_DB_PATH.unlink()
        ACTIVE_REBUILT_DB_PATH = REBUILT_DB_PATH
        return ACTIVE_REBUILT_DB_PATH
    except PermissionError:
        ACTIVE_REBUILT_DB_PATH = BASE_DIR / "db" / "enade_rebuilt_pending.db"
        if ACTIVE_REBUILT_DB_PATH.exists():
            ACTIVE_REBUILT_DB_PATH.unlink()
        return ACTIVE_REBUILT_DB_PATH


def print_summary(connection):
    queries = {
        "Total de registros por ano": """
            SELECT ano, COUNT(*) AS total, SUM(valido) AS validos
            FROM enade_alunos
            GROUP BY ano
            ORDER BY ano
        """,
        "Total por curso": """
            SELECT ano, no_curso, COUNT(*) AS total, SUM(valido) AS validos
            FROM enade_alunos
            GROUP BY ano, no_curso
            ORDER BY ano, no_curso
        """,
        "Masculino vs feminino por curso": """
            SELECT ano, no_curso,
                   SUM(CASE WHEN sexo = 'M' AND valido = 1 THEN 1 ELSE 0 END) AS masculino,
                   SUM(CASE WHEN sexo = 'F' AND valido = 1 THEN 1 ELSE 0 END) AS feminino
            FROM enade_alunos
            GROUP BY ano, no_curso
            ORDER BY ano, no_curso
        """,
        "Distribuicao de faixa etaria por curso": """
            SELECT ano, no_curso, faixa_etaria, COUNT(*) AS total
            FROM enade_alunos
            WHERE valido = 1
            GROUP BY ano, no_curso, faixa_etaria
            ORDER BY ano, no_curso, faixa_etaria
        """,
        "Valores distintos de notas por curso/ano": """
            SELECT ano, no_curso,
                   COUNT(DISTINCT nt_ger) AS nt_ger_distintos,
                   COUNT(DISTINCT nt_fg) AS nt_fg_distintos,
                   COUNT(DISTINCT nt_ce) AS nt_ce_distintos
            FROM enade_alunos
            WHERE valido = 1
            GROUP BY ano, no_curso
            ORDER BY ano, no_curso
        """,
    }

    for title, sql in queries.items():
        print(f"\n== {title} ==")
        result = pd.read_sql_query(sql, connection)
        print(result.to_string(index=False))


def main():
    frames = [build_year_dataframe(year) for year in YEARS]
    rebuilt = pd.concat(frames, ignore_index=True)
    create_database(rebuilt)

    connection = sqlite3.connect(ACTIVE_REBUILT_DB_PATH)
    print_summary(connection)
    connection.close()

    print("\nReconstrucao concluida.")
    print(f"Banco reconstruido em: {ACTIVE_REBUILT_DB_PATH}")
    print("Observacao: a associacao de sexo/idade/nota usa alinhamento deterministico por curso e ordem interna dos arquivos brutos, porque os extratos fornecidos nao trazem identificador unico do aluno.")


if __name__ == "__main__":
    main()
