export const socioeconomicQuestions = {
  qe_i09: {
    label: "Situação financeira",
    description: "Qual alternativa melhor descreve sua situação financeira, incluindo bolsas?",
    mapped: true,
    options: {
      A: "Não tenho renda e meus gastos são financiados por programas governamentais",
      B: "Não tenho renda e meus gastos são financiados pela família ou por outras pessoas",
      C: "Tenho renda, mas recebo ajuda da família ou de outras pessoas",
      D: "Tenho renda e não preciso de ajuda para financiar meus gastos",
      E: "Tenho renda e contribuo com o sustento da família",
      F: "Sou o principal responsável pelo sustento da família",
    },
  },

  qe_i10: {
    label: "Situação de trabalho",
    description: "Qual alternativa melhor descreve sua situação de trabalho, exceto estágio ou bolsas?",
    mapped: true,
    options: {
      A: "Não estou trabalhando",
      B: "Trabalho eventualmente",
      C: "Trabalho até 20 horas semanais",
      D: "Trabalho de 21 a 39 horas semanais",
      E: "Trabalho 40 horas semanais ou mais",
    },
  },

  qe_i15: {
    label: "Ingresso por ação afirmativa",
    description:
      "Seu ingresso no curso de graduação se deu por meio de políticas de ação afirmativa ou inclusão social?",
    mapped: true,
    options: {
      A: "Não",
      B: "Sim, por critério étnico-racial",
      C: "Sim, por critério de renda",
      D: "Sim, por ter estudado em escola pública ou particular com bolsa",
      E: "Sim, por sistema que combina dois ou mais critérios anteriores",
      F: "Sim, por sistema diferente dos anteriores",
    },
  },

  qe_i17: {
    label: "Tipo de escola no ensino médio",
    description: "Em que tipo de escola você cursou o ensino médio?",
    mapped: true,
    options: {
      A: "Todo em escola pública",
      B: "Todo em escola privada",
      C: "Todo no exterior",
      D: "A maior parte em escola pública",
      E: "A maior parte em escola privada",
      F: "Parte no Brasil e parte no exterior",
    },
  },

  qe_i18: {
    label: "Modalidade do ensino médio",
    description: "Qual modalidade de ensino médio você concluiu?",
    mapped: true,
    options: {
      A: "Ensino médio tradicional",
      B: "Profissionalizante técnico",
      C: "Profissionalizante magistério/curso normal",
      D: "Educação de Jovens e Adultos/Supletivo",
      E: "Outra modalidade",
    },
  },

  qe_i69: {
    label: "Intenção de exercer o magistério",
    description: "Você pretende exercer o magistério após o término do curso?",
    mapped: true,
    onlyLicenciatura: true,
    options: {
      A: "Sim, como atuação profissional principal",
      B: "Sim, mas esta não será a minha atuação profissional principal",
      C: "Não",
      D: "Ainda não decidi",
    },
  },
} as const;

export type SocioeconomicQuestionKey = keyof typeof socioeconomicQuestions;

export function isSocioeconomicQuestionKey(value: string): value is SocioeconomicQuestionKey {
  return value in socioeconomicQuestions;
}

export function getSocioeconomicAnswer(questionKey: SocioeconomicQuestionKey, code: string) {
  const normalizedCode = code.trim().toUpperCase();
  const question = socioeconomicQuestions[questionKey];
  return (
    question.options[normalizedCode as keyof typeof question.options] ??
    `Alternativa não mapeada (${normalizedCode})`
  );
}

export function isValidSocioeconomicCode(value: unknown) {
  if (typeof value !== "string" && typeof value !== "number") return false;
  const normalized = String(value).trim();
  if (!normalized) return false;
  return !["null", "undefined"].includes(normalized.toLowerCase());
}
