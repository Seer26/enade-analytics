# Guia de Publicação no Render — ENADE Analytics

Este documento descreve o passo a passo para realizar a publicação (deploy) manual ou via Blueprint do projeto **ENADE Analytics** na plataforma [Render](https://render.com/).

---

## Estrutura de Serviços no Render

O projeto consiste em duas partes independentes que devem ser hospedadas separadamente no Render:

1. **Backend**: Hospedado como **Web Service** (Node.js + Express + SQLite).
2. **Frontend**: Hospedado como **Static Site** (React + Vite).

---

## Método 1: Configuração Manual no Painel do Render

### Passo 1: Publicar o Backend (Web Service)

1. Acesse o [Dashboard do Render](https://dashboard.render.com/) e clique em **New +** > **Web Service**.
2. Conecte o repositório GitHub: `Seer26/enade-analytics`.
3. Preencha as configurações do backend:
   - **Name**: `enade-analytics-backend` (ou o nome de sua preferência)
   - **Repository**: `Seer26/enade-analytics`
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Node` (versão Node.js `22.22.0` ou qualquer versão 22 compatível: `>=22.12.0 <23.0.0`)
   - **Build Command**: `npm ci --build-from-source`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free`
4. Expanda **Advanced Settings**:
   - **Health Check Path**: `/api/health`
5. Clique em **Create Web Service**.
6. Aguarde o término do deploy. Assim que concluído, **copie a URL pública gerada para o backend** (exemplo: `https://enade-analytics-backend.onrender.com`).

---

### Passo 2: Publicar o Frontend (Static Site)

1. No Dashboard do Render, clique em **New +** > **Static Site**.
2. Conecte o repositório GitHub: `Seer26/enade-analytics`.
3. Preencha as configurações do frontend:
   - **Name**: `enade-analytics-frontend` (ou o nome de sua preferência)
   - **Repository**: `Seer26/enade-analytics`
   - **Branch**: `main`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm ci && npm run build`
   - **Publish Directory**: `dist`
4. Em **Environment Variables**, adicione a variável de ambiente:
   - **Key**: `VITE_API_URL`
   - **Value**: `https://URL-REAL-DO-BACKEND.onrender.com/api`  
     *(Substitua `URL-REAL-DO-BACKEND.onrender.com` pela URL pública real do backend obtida no Passo 1, mantendo o sufixo `/api`)*.
5. Em **Redirects / Rewrites**, adicione a seguinte regra de reescrita para o React Router DOM:
   - **Source**: `/*`
   - **Destination**: `/index.html`
   - **Action**: `Rewrite`
6. Clique em **Create Static Site**.

---

## Método 2: Implantação Automatizada via Render Blueprint (`render.yaml`)

O repositório já inclui o arquivo `render.yaml` na raiz para criação automática via Render Blueprints:

1. No Dashboard do Render, clique em **New +** > **Blueprint**.
2. Conecte o repositório `Seer26/enade-analytics`.
3. O Render identificará os dois serviços definidos no `render.yaml`.
4. Durante a criação, o Render solicitará o valor para a variável `VITE_API_URL`. Informe a URL do backend com o sufixo `/api` (ex: `https://enade-analytics-backend.onrender.com/api`).

---

## Solução de Problemas (Troubleshooting)

### Erro de compatibilidade GLIBC (`version GLIBC_2.38 not found`) em `node_sqlite3.node`

Esse erro ocorre quando o Render seleciona uma versão recente do Node.js (como Node 26) ou tenta utilizar binários pré-compilados incompatíveis do módulo `sqlite3`.

Caso esse erro ocorra no log de build/deploy do backend:

1. **Fixar versão do Node**: No painel do serviço Backend no Render, acesse **Environment Variables** e adicione:
   - **Key**: `NODE_VERSION`
   - **Value**: `22.22.0`
2. **Forçar compilação a partir dos fontes**: Em **Settings** > **Build Command**, certifique-se de que o comando seja:
   ```bash
   npm ci --build-from-source
   ```
3. **Limpar o cache de build**: No canto superior direito da página do serviço no Render, clique em **Manual Deploy** e escolha **Clear build cache & deploy**.

---

## Etapas de Validação Pós-Deploy

Após concluir o deploy de ambos os serviços, execute os testes a seguir para garantir o perfeito funcionamento da aplicação:

1. **Testar API Health**: Acesse `https://URL-REAL-DO-BACKEND.onrender.com/api/health` no navegador e confirme se o retorno HTTP é `200 OK` com o JSON:
   ```json
   {
     "status": "ok",
     "service": "ENADE Analytics API"
   }
   ```
2. **Abrir a Página Inicial**: Acesse a URL do frontend no navegador.
3. **Filtros e Seleção**: Selecione diferentes anos e cursos nos filtros da aplicação.
4. **Abrir Dashboard**: Navegue até o Dashboard e verifique se as informações são exibidas corretamente.
5. **Verificar Gráficos**: Confirme o carregamento e renderização de todos os gráficos (Recharts).
6. **Testar React Router**: Atualize (F5) uma página interna diretamente no navegador para garantir que o Rewrite `/* -> /index.html` evite erros 404.
7. **Testar Exportação**: Teste a exportação de relatórios/gráficos da aplicação.
8. **Modo Anônimo**: Abra a aplicação em uma janela anônima para confirmar que não há problemas de cache ou cookies.

