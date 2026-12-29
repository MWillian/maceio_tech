# Planejamento de Telas do Front-end — MaceioTech (`maceiotech.com.br`)

**Stack definida**: TypeScript, React, React Router, React Forms, TailwindCSS.  
**Base de referência**: Endpoints, políticas de autorização e enums implementados na API (`WillianSuporteApi`).
**Instruções para construção das telas**: design minimalista, fontes limpas, fundo claro com cores frias, evitar o uso de emojis, manter padrão profissional e de cunho de manutenção.
---

## Perfis de Acesso

| Perfil | Origem no JWT | Descrição |
| --- | --- | --- |
| **Público** | Sem token | Visitante não autenticado |
| **Cliente** | `Role = Cliente` | Solicita serviços, acompanha OS, aprova orçamento e baixa OS/Recibo |
| **Técnico** | `Role = Técnico` | Gerencia fila de OS, atende chamados, registra diagnóstico/pagamento e mantém catálogo |
| **Admin** | `access_level = Admin` | Gerencia usuários (listar, consultar, ativar/desativar) e edita serviços |

---

## 1. Módulo de Autenticação e Conta (`/auth` e rotas públicas)

| Tela | Rota sugerida | Acesso | Endpoints da API | Objetivo e Principais Elementos |
| --- | --- | --- | --- | --- |
| **Login** | `/login` | Público | `POST /api/auth/login` | Formulário de e-mail e senha, link para cadastro e "Esqueci minha senha". Armazena access token em memória/estado e recebe cookie `HttpOnly` de refresh. |
| **Cadastro de Usuário** | `/cadastro` | Público | `POST /api/user` | Nome, e-mail, senha, CPF (opcional no cadastro, obrigatório para abrir OS), telefone e endereço opcional (logradouro, número, bairro, cidade, estado, CEP). Exibe aviso de confirmação de e-mail (`202 Accepted`). |
| **Confirmar E-mail** | `/confirmar-email` | Público | `POST /api/auth/confirm-email` | Lê `?token=` da URL, envia confirmação automática e exibe feedback de sucesso (com botão para `/login`) ou erro/expiração com opção de reenvio. |
| **Reenviar Confirmação** | `/reenviar-confirmacao` | Público | `POST /api/auth/resend-confirmation` | Campo de e-mail para solicitar novo link de confirmação de conta. |
| **Esqueci Minha Senha** | `/esqueci-senha` | Público | `PUT /api/auth/forgot-password` | Campo de e-mail para disparar link de recuperação de senha. |
| **Redefinir Senha** | `/resetar-senha` | Público | `POST /api/auth/reset-password` | Lê `?token=` da URL e solicita nova senha (mín. 8, máx. 40 caracteres) + confirmação. |
| **Confirmar Alteração de E-mail** | `/confirmar-alteracao-email` | Público | `POST /api/auth/confirm-email-change` | Lê `?token=` da URL, confirma a troca de e-mail e redireciona para login/perfil. |
| **Confirmar Alteração de Senha** | `/confirmar-alteracao-senha` | Público | `POST /api/auth/confirm-password-change` | Lê `?token=` da URL, confirma alteração de senha (revoga sessões anteriores) e direciona para `/login`. |

---

## 2. Módulo de Perfil do Usuário (`/perfil`)

| Tela | Rota sugerida | Acesso | Endpoints da API | Objetivo e Principais Elementos |
| --- | --- | --- | --- | --- |
| **Meu Perfil** | `/perfil` | Autenticado | `GET /api/user/me`<br>`PUT /api/user/me`<br>`DELETE /api/user/me` | Visualização e edição de nome, telefone (`ClearPhoneNumber`), CPF (`ClearCpf`) e endereço (`ClearAddress`). Alerta visual caso o cliente ainda não tenha CPF cadastrado (necessário para abrir OS). Botão com modal de confirmação para desativar a própria conta. |
| **Alterar Senha / E-mail** *(aba ou seção no Perfil)* | `/perfil/seguranca` | Autenticado | `PUT /api/auth/update-password/me`<br>`PUT /api/auth/update-email/me` | Formulários separados exigindo senha atual; exibem aviso (`202 Accepted`) de que um link de confirmação foi enviado ao e-mail. |

---

## 3. Módulo de Solicitações / Ordens de Serviço (`/solicitacoes`)

### 3.1 Visão do Cliente
| Tela | Rota sugerida | Acesso | Endpoints da API | Objetivo e Principais Elementos |
| --- | --- | --- | --- | --- |
| **Minhas Solicitações** | `/solicitacoes` | Cliente (e Técnico) | `GET /api/servicerequest` | Tabela/cards paginados com filtros por **Status** (`Created`, `Accepted`, `InProgress`, `Finished`, `Canceled`, `Rejected`), **Protocolo**, **Tipo de Equipamento** (`Desktop`, `Notebook`, `Printer`, `Server`, `Other`), **Data** e ordenação. |
| **Nova Solicitação de Serviço** | `/solicitacoes/nova` | Cliente | `POST /api/servicerequest`<br>`GET /api/maintenanceservices` | Seleção de serviço ativo do catálogo, tipo de equipamento, marca/modelo, descrição do problema, toggle `RequiresPickup` com campos de endereço de coleta. Bloqueia/redireciona para `/perfil` caso falte CPF. |
| **Detalhes da Solicitação (Cliente)** | `/solicitacoes/:id` | Cliente (dono) | `GET /api/servicerequest/:id`<br>`GET /api/servicerequest/timeline/:id`<br>`PUT /api/servicerequest/:id/approve-budget`<br>`PUT /api/servicerequest/:id/cancel`<br>`GET /api/servicerequest/:id/download-os`<br>`GET /api/servicerequest/:id/download-receipt` | Exibe protocolo, status atual, serviços vinculados, diagnóstico técnico, valor de peças, total e **Timeline de histórico**. Ações contextuais: **Aprovar Orçamento** (quando houver orçamento pendente), **Cancelar OS**, **Baixar OS (PDF)** e **Baixar Recibo (PDF)** (quando finalizada e paga). |

### 3.2 Visão do Técnico
| Tela | Rota sugerida | Acesso | Endpoints da API | Objetivo e Principais Elementos |
| --- | --- | --- | --- | --- |
| **Fila de Novas Solicitações** | `/tecnico/fila` | Técnico | `GET /api/servicerequest/newly`<br>`PUT /api/servicerequest/:id/accept`<br>`PUT /api/servicerequest/:id/reject` | Lista OS com status `Created` ainda sem técnico atribuído. Ações rápidas de **Aceitar** ou **Rejeitar** chamado. |
| **Atendimentos / Painel Técnico** | `/tecnico/atendimentos` | Técnico | `GET /api/servicerequest` | Visão das OS em andamento/aceitas/atribuídas ao técnico, com filtros de status, protocolo e equipamento. |
| **Gestão da Ordem de Serviço** | `/tecnico/atendimentos/:id` | Técnico | `GET /api/servicerequest/:id`<br>`PUT /api/servicerequest/:id`<br>`PUT /api/servicerequest/:id/finish`<br>`PUT /api/servicerequest/:id/cancel`<br>`PUT /api/servicerequest/:id/payment`<br>`PUT /api/servicerequest/:id/send-os`<br>`PUT /api/servicerequest/:id/send-receipt`<br>`GET /api/servicerequest/:id/download-os`<br>`GET /api/servicerequest/:id/download-receipt`<br>`GET /api/servicerequest/timeline/:id` | Edição de diagnóstico técnico (`TechnicalDiagnosis`), custo de peças (`PartsCost`) e adição de serviços (`ServiceIds`) enquanto orçamento não aprovado; **Enviar OS por e-mail**; **Finalizar OS**; **Registrar Pagamento** (`IsPaid`, `PaymentMethod`: Pix ou Cartão); **Enviar Recibo por e-mail** e visualizar timeline. |

---

## 4. Módulo de Catálogo de Serviços (`/servicos`)

| Tela | Rota sugerida | Acesso | Endpoints da API | Objetivo e Principais Elementos |
| --- | --- | --- | --- | --- |
| **Catálogo de Serviços** | `/servicos` | Autenticado (Cliente vê ativos; Técnico/Admin vê todos) | `GET /api/maintenanceservices`<br>`PATCH /api/maintenanceservices/:id/deactivate`<br>`PATCH /api/maintenanceservices/:id/reactivate`<br>`DELETE /api/maintenanceservices/:id` | Listagem paginada com filtro por nome, preço, categoria (`ManutencaoPreventiva`, `ManutencaoCorretiva`, `TrocaDePecas`, `Montagem`, `Diagnostico`) e status ativo/inativo (para staff). Botões administrativos visíveis apenas para Técnico/Admin. |
| **Novo / Editar Serviço** *(página ou modal)* | `/servicos/novo`<br>`/servicos/:id/editar` | Técnico (criar)<br>Técnico ou Admin (editar) | `GET /api/maintenanceservices/:id`<br>`POST /api/maintenanceservices`<br>`PUT /api/maintenanceservices/:id` | Formulário com Nome (10–50 chars), Descrição (10–200 chars), Preço (> 0) e Categoria. |

---

## 5. Módulo Administrativo de Usuários (`/admin/usuarios`)

| Tela | Rota sugerida | Acesso | Endpoints da API | Objetivo e Principais Elementos |
| --- | --- | --- | --- | --- |
| **Listagem de Usuários** | `/admin/usuarios` | Admin (`access_level = Admin`) | `GET /api/user`<br>`PATCH /api/user/activate/:id`<br>`PATCH /api/user/deactivate/:id` | Tabela paginada com filtros por Nome, E-mail, `IsActive` e ordenação. Ações diretas de **Ativar** / **Desativar** usuário. |
| **Detalhes do Usuário** | `/admin/usuarios/:id` | Admin (`access_level = Admin`) | `GET /api/user/:id` | Visualização completa dos dados cadastrais do usuário (nome, e-mail, CPF, telefone, endereço). |

---

## 6. Telas Estruturais e Infraestrutura de Front-end

| Item | Rota / Local | Descrição |
| --- | --- | --- |
| **Dashboard / Home Pós-Login** | `/` ou `/dashboard` | Redireciona ou adapta cards/atalhos conforme perfil (Cliente: atalho para Nova OS e últimas OS; Técnico: contador da fila `newly` e OS em andamento; Admin: acesso rápido a Usuários e Serviços). |
| **Layout Principal (Shell)** | Wrapper autenticado | Sidebar/Navbar dinâmica por role (`Cliente`, `Técnico`, `Admin`), exibição do nome do usuário, menu de perfil e botão **Sair** (`POST /api/auth/logout`). |
| **Página Não Autorizado (`403`)** | `/acesso-negado` | Exibida quando o usuário tenta acessar rota de outro perfil. |
| **Página Não Encontrada (`404`)** | `*` | Fallback para rotas inexistentes. |
| **Cliente HTTP + Auth Interceptor** | Camada `services/api` | Envia `Authorization: Bearer <token>`, `withCredentials: true` (para cookies `refreshToken`), intercepta `401` tentando `POST /api/auth/refresh` uma vez e trata `ResponseError.errorsMessages` globalmente. |

---

## 7. Módulo Público e Institucional (Visitantes)

> **Diretriz visual**: manter o mesmo padrão minimalista, fontes limpas, fundo claro com cores frias, sem emojis, linguagem profissional e focada em manutenção técnica.

| Tela / Componente | Rota sugerida | Acesso | Endpoints da API | Objetivo e Principais Elementos |
| --- | --- | --- | --- | --- |
| **Layout Público (`PublicLayout`)** | Wrapper público | Público | — | Barra superior minimalista com marca (`MaceioTech`), links de navegação (`Início`, `Serviços`, `Como Funciona`, `Contato`) e botões **Entrar** (`/login`) e **Criar Conta** (`/cadastro`). |
| **Home Pública / Landing Page** | `/` *(visitante)* ou `/inicio` | Público | `GET /api/maintenanceservices` *(opcional/público para prévia de serviços ativos)* | Página expositiva separada em seções: **Hero** (proposta de valor e CTAs para cadastro/login), **Sobre e Diferenciais** (transparência, diagnóstico técnico e acompanhamento por protocolo), **Como Funciona** (abertura -> diagnóstico/orçamento -> aprovação -> execução/recibo), **Categorias e Serviços Ofertados** (`Manutenção Preventiva`, `Corretiva`, `Troca de Peças`, `Montagem`, `Diagnóstico`), **Equipamentos Atendidos** (`Desktop`, `Notebook`, `Impressora`, `Servidor`, `Outros` + opção de coleta) e **Rodapé** institucional. |
| **Vitrine Pública de Serviços** | `/catalogo` | Público | `GET /api/maintenanceservices` *(requer `[AllowAnonymous]` ou endpoint público dedicado na API)* | Catálogo expositivo para visitantes com busca por nome, filtro por categoria e exibição de descrição e preço de referência, com CTA **Solicitar Serviço** direcionando para `/cadastro` ou `/login`. |
| **Contato** | `/contato` | Público | `POST /api/contact` *(novo endpoint público com rate limit e envio via `EmailService`)* | Formulário de contato (Nome, E-mail, Telefone opcional, Assunto/Equipamento, Mensagem) com validação e feedback de envio, além de bloco expositivo com endereço comercial, horário de atendimento, telefone e e-mail de suporte. |

> **Dados Institucionais e do Responsável Técnico** *(exibir nas seções Sobre, Rodapé, Contato e JSON-LD)*:
> - **Responsável pelos serviços**: Matheus Willian do Nascimento Oliveira
> - **Formação**: Técnico em Manutenção e Suporte em Informática — SENAC/AL 2025; Bacharelando em Sistemas de Informação pelo IFAL
> - **Localidade / Área de atuação**: Atendimentos em Maceió-AL
>
> **Arquitetura do Portal Público (SSR na frente da SPA) e SEO Local**:
> - **Camada SSR dedicada** (ex.: Next.js, Astro ou React Router v7 em modo framework) na frente da aplicação via reverse proxy (Nginx/Caddy/Traefik):
>   - Rotas públicas (`/`, `/catalogo`, `/contato`, `/sitemap.xml`, `/robots.txt`) servidas em SSR com HTML pronto e dados reais do catálogo.
>   - Rotas da aplicação (`/login`, `/cadastro`, `/perfil`, `/solicitacoes/*`, `/tecnico/*`, `/admin/*`, `/servicos/*`) roteadas para a SPA atual (`WillianSuporteWeb`).
>   - Rotas `/api/*` encaminhadas para `WillianSuporteApi`.
> - **SEO Local**:
>   - **JSON-LD (`Schema.org`)** com `@type: "ComputerRepair"` (ou `"LocalBusiness"`) no `<head>` contendo nome, área de atendimento (`Maceió-AL`), endereço (`PostalAddress`), telefone, horário de atendimento e URL.
>   - **Meta tags por rota**: `<title>`, `<meta name="description">`, `rel="canonical"` e Open Graph (`og:title`, `og:description`, `og:type`).
>   - **`robots.txt`** (liberando `/`, `/catalogo`, `/contato` e bloqueando rotas autenticadas) e **`sitemap.xml`** listando as páginas públicas.
>   - Cadastro consistente no **Google Perfil da Empresa** para exibição de endereço e mapa nas buscas.
>
> **Observações de integração com a API**:
> - Atualmente `GET /api/maintenanceservices` exige `[Authorize]` e não há endpoint `POST /api/contact`. Para o portal público, será necessário liberar leitura anônima de serviços ativos (ou criar `GET /api/maintenanceservices/public`) e criar `POST /api/contact` com rate limiting.
