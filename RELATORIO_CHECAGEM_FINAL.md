# Relatório de checagem final — ENADE Analytics

**Data:** 20 de julho de 2026

## Alterações implementadas

### Tema claro e escuro

- Adicionado botão de alternância entre modo claro e modo escuro.
- O controle está disponível na tela inicial, nas etapas de seleção e no painel principal.
- A escolha é salva no `localStorage` e permanece nas próximas visitas.
- Na primeira visita, a aplicação respeita a preferência de tema do sistema operacional.
- Cores de superfícies, textos, bordas, mensagens e elementos dos gráficos foram adaptadas aos dois temas.

### Gráficos socioeconômicos

- A distribuição geral passou a usar percentual de respostas, com escala de 0% a 100%.
- Foram adicionados rótulos numéricos diretamente nas barras.
- A comparação por curso passou a usar barras empilhadas normalizadas em 100%, evitando distorção causada por cursos com amostras de tamanhos diferentes.
- Foi incluída uma legenda textual completa para explicar cada alternativa do questionário.
- Foram adicionados número de respostas válidas, cobertura da questão e quantidade de alternativas observadas.
- A média de `NT_GER` agora apresenta escala explícita, valor na barra e tamanho da amostra no tooltip.
- A ordem das alternativas segue os códigos A, B, C etc., facilitando a leitura do questionário.
- Os textos de apoio deixam clara a sequência recomendada de interpretação e o caráter não causal da análise.

## Correções adicionais da checagem

- Implementado tratamento de erro quando a API não está disponível, evitando telas vazias e falhas silenciosas.
- Corrigidos textos sem acentuação em pontos da interface.
- Adicionado suporte a `VITE_API_URL` para configurar a API sem editar o código.
- Adicionado carregamento sob demanda das páginas, reduzindo o pacote inicial da aplicação.
- Declarada diretamente a dependência `clsx`, anteriormente usada apenas de forma transitiva.
- Atualizados Vite, plugin React e dependências resolvidas no lockfile.
- Atualizado `sqlite3` para a linha 6 e definido requisito mínimo de Node.js.

## Resultados técnicos

- `npx tsc --noEmit`: aprovado, sem erros de tipagem.
- `npm run build`: aprovado, sem erros de compilação.
- `npm audit` do frontend: 0 vulnerabilidades conhecidas.
- `npm audit --package-lock-only` do backend: 0 vulnerabilidades conhecidas.
- A lógica do endpoint de registros foi validada com os filtros de 2017, 2021 e os quatro cursos, retornando os 498 registros válidos esperados.

## Auditoria da base SQLite

- Registros totais: 665.
- Registros marcados como válidos: 498.
- Anos presentes: 2017 e 2021.
- Cursos presentes: 4.
- Sexos presentes: masculino e feminino.
- Na base completa, a idade varia de 19 a 66 anos.
- Nos 498 registros válidos exibidos no painel, a idade varia de 19 a 39 anos, com média de 27,05 anos.
- Campos principais de nota, sexo, idade, ano de ingresso, município e UF sem valores nulos entre os registros válidos.
- Questões `QE_I09`, `QE_I10`, `QE_I15`, `QE_I17` e `QE_I18`: 498 respostas válidas.
- Questão `QE_I69`: 33 respostas válidas, coerente com sua aplicação específica à Licenciatura.
- Não foram encontrados grupos curso/ano com apenas um sexo ou com notas reduzidas a um único valor.

## Observações de execução

- O frontend foi iniciado localmente e respondeu corretamente por HTTP; a versão de produção também foi gerada e seus arquivos estáticos responderam com sucesso.
- A navegação visual automatizada em Chromium não pôde ser concluída neste ambiente por uma política administrativa do navegador. Por isso, a validação visual final ainda deve ser feita manualmente no computador de apresentação, alternando os dois temas e percorrendo todas as questões socioeconômicas.
- O backend Node utiliza o módulo nativo `sqlite3`. A instalação disponível no ZIP original era do Windows e não é executável no Linux deste ambiente. A base e a lógica de consulta foram validadas diretamente sobre o SQLite, mas o servidor Node deve ser testado após um `npm install` limpo no computador de destino.
- O pacote final não inclui `node_modules`, pois dependências nativas instaladas em um sistema operacional não são portáveis para outro. Execute `npm install` nas pastas `backend` e `frontend` antes do primeiro uso.
