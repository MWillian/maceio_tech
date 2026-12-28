# Roteiro: Revisão de Segurança da API

> **Regra de execução:** Trabalhe em um item por vez, na ordem abaixo. Antes de alterar qualquer código, aponte o arquivo e a linha da vulnerabilidade encontrada. Não altere comportamento funcional esperado nem quebre contratos de resposta existentes sem avisar.

## 1. Mapeamento e Superfície de Ataque
- [x] Listar todas as rotas registradas na API, indicando método HTTP, caminho, se exige autenticação e quais papéis/permissões (roles) têm acesso.
- [x] Identificar rotas públicas que manipulam dados sensíveis ou executam ações de escrita (`POST`, `PUT`, `PATCH`, `DELETE`).
- [x] Registrar no final deste arquivo (ou na saída do chat) os achados críticos antes de iniciar as correções.

## 2. Autenticação e Sessão
- [x] Revisar criação, validação e expiração de tokens/sessões (ex: JWT com algoritmo explícito, tempo de expiração adequado, uso de `HttpOnly`, `Secure` e `SameSite` em cookies).
- [x] Garantir que senhas usam hash seguro (ex: `bcrypt` ou `argon2`) e nunca retornam em respostas da API ou em logs.
- [x] Verificar se fluxos de login, reset de senha e refresh token possuem proteção contra força bruta (rate limiting).

## 3. Autorização e Controle de Acesso (BOLA / IDOR)
- [x] Validar em todas as rotas de leitura/edição/exclusão por ID se o usuário autenticado realmente é dono do recurso ou possui permissão explícita para acessá-lo.
- [x] Prevenir Mass Assignment (garantir que `req.body` não seja passado direto para o ORM/banco; permitir apenas campos explicitamente listados).
- [x] Confirmar que endpoints administrativos bloqueiam usuários comuns no backend (e não apenas no frontend).

## 4. Validação de Entrada e Prevenção de Injeções
- [x] Validar tipo, formato, tamanho máximo e campos obrigatórios de `params`, `query` e `body` em todas as rotas (usando schema validator já adotado no projeto).
- [x] Auditar queries ao banco de dados para garantir uso exclusivo de queries parametrizadas/ORM (zero concatenação direta de strings SQL/NoSQL).
- [x] Revisar uploads de arquivos, URLs externas (risco de SSRF) e comandos de sistema, se existirem na API.

## 5. Headers, CORS e Tratamento de Erros
- [x] Revisar configuração de CORS (evitar `origin: '*'` em produção quando houver credenciais).
- [x] Garantir uso de headers de segurança (ex: `helmet` ou equivalente) e desabilitar exposição da versão do servidor (`X-Powered-By`).
- [x] Verificar o middleware global de erro para assegurar que stack traces, credenciais ou detalhes internos do banco não vazem na resposta HTTP em produção.

## 6. Segredos e Dependências
- [x] Buscar por chaves de API, senhas ou tokens hardcoded no código-fonte e confirmar que tudo vem de variáveis de ambiente validadas na inicialização.
- [x] Rodar auditoria de dependências (ex: `npm audit` ou equivalente da stack) e listar vulnerabilidades altas/críticas para correção controlada.

## 7. Testes de Segurança e Validação Final
- [x] Criar/atualizar testes de integração cobrindo: acesso sem token (`401`), acesso a recurso de outro usuário (`403`), payload inválido/malicioso (`400`) e verificação de ausência de campos sensíveis na resposta.
- [x] Rodar a suíte de testes completa e o linter/typecheck do projeto garantindo que nenhuma rota existente quebrou.

---

## Registro de Mapeamento e Achados (Seção 1)

### Rotas Registradas na API

#### AuthController (`/api/auth`)
- `POST /api/auth/reset-password` | Pública (`[AllowAnonymous]`) | RateLimit `auth` | Escrita/Sensível (redefinição de senha via token)
- `POST /api/auth/confirm-email` | Pública (`[AllowAnonymous]`) | RateLimit `auth` | Escrita (confirmação de e-mail via token)
- `POST /api/auth/resend-confirmation` | Pública (`[AllowAnonymous]`) | RateLimit `auth` | Escrita/Ação (reenvio de confirmação)
- `POST /api/auth/confirm-email-change` | Pública (`[AllowAnonymous]`) | RateLimit `auth` | Escrita/Sensível (confirmação de troca de e-mail)
- `POST /api/auth/confirm-password-change` | Pública (`[AllowAnonymous]`) | RateLimit `auth` | Escrita/Sensível (confirmação de troca de senha)
- `POST /api/auth/login` | Pública (`[AllowAnonymous]`) | RateLimit `auth` | Escrita/Sensível (autenticação, emite JWT e RefreshToken)
- `POST /api/auth/logout` | Autenticada (`[Authorize]`) | Global RateLimit | Escrita (revoga refreshToken)
- `POST /api/auth/refresh` | Pública (`[AllowAnonymous]`) | RateLimit `auth` | Escrita/Sensível (renova JWT via cookie `refreshToken`)
- `PUT /api/auth/update-password/me` | Autenticada (`[Authorize]`) | RateLimit `auth` | Escrita/Sensível
- `PUT /api/auth/update-email/me` | Autenticada (`[Authorize]`) | RateLimit `auth` | Escrita/Sensível
- `PUT /api/auth/forgot-password` | Pública (`[AllowAnonymous]`) | RateLimit `auth` | Escrita/Sensível (solicitação de reset de senha)

#### UserController (`/api/user`)
- `POST /api/user` | Pública (sem `[Authorize]`, implicitamente anônima) | RateLimit `auth` | Escrita/Sensível (cadastro de usuário)
- `GET /api/user/me` | Autenticada (`[Authorize]`) | Qualquer usuário autenticado
- `GET /api/user/{id:guid}` | Autenticada (`Policy = "AdminAccess"`) | Claim `access_level = Admin`
- `GET /api/user` | Autenticada (`Policy = "AdminAccess"`) | Claim `access_level = Admin`
- `PUT /api/user/me` | Autenticada (`[Authorize]`) | Qualquer usuário autenticado
- `PATCH /api/user/deactivate/{id:guid}` | Autenticada (`Policy = "AdminAccess"`) | Claim `access_level = Admin`
- `DELETE /api/user/me` | Autenticada (`[Authorize]`) | Qualquer usuário autenticado
- `PATCH /api/user/activate/{id:guid}` | Autenticada (`Policy = "AdminAccess"`) | Claim `access_level = Admin`

#### MaintenanceServicesController (`/api/maintenanceservices`)
- `GET /api/maintenanceservices` | Autenticada (`[Authorize]`) | Qualquer autenticado (`isStaff` para Técnico/Admin)
- `GET /api/maintenanceservices/{id:int}` | Autenticada (`[Authorize]`) | Qualquer autenticado (`isStaff` para Técnico/Admin)
- `POST /api/maintenanceservices` | Autenticada (`Policy = "Technician"`) | Role `Técnico`
- `DELETE /api/maintenanceservices/{id:int}` | Autenticada (`Policy = "Technician"`) | Role `Técnico`
- `PUT /api/maintenanceservices/{id:int}` | Autenticada (`Policy = "TechnicianOrAdmin"`) | Role `Técnico` ou Claim `access_level = Admin`
- `PATCH /api/maintenanceservices/{id:int}/deactivate` | Autenticada (`Policy = "Technician"`) | Role `Técnico`
- `PATCH /api/maintenanceservices/{id:int}/reactivate` | Autenticada (`Policy = "Technician"`) | Role `Técnico`

#### ServiceRequestController (`/api/servicerequest`)
- `POST /api/servicerequest` | Autenticada (`Policy = "Client"`) | Role `Cliente`
- `GET /api/servicerequest` | Autenticada (`[Authorize]`) | Qualquer autenticado (escopo por usuário/técnico)
- `GET /api/servicerequest/newly` | Autenticada (`Policy = "Technician"`) | Role `Técnico`
- `GET /api/servicerequest/{id:guid}` | Autenticada (`[Authorize]`) | Qualquer autenticado (ownership no service)
- `PUT /api/servicerequest/{id:guid}` | Autenticada (`Policy = "Technician"`) | Role `Técnico`
- `PUT /api/servicerequest/{id:guid}/accept` | Autenticada (`Policy = "Technician"`) | Role `Técnico`
- `PUT /api/servicerequest/{id:guid}/reject` | Autenticada (`Policy = "Technician"`) | Role `Técnico`
- `PUT /api/servicerequest/{id:guid}/finish` | Autenticada (`Policy = "Technician"`) | Role `Técnico`
- `PUT /api/servicerequest/{id:guid}/cancel` | Autenticada (`[Authorize]`) | Qualquer autenticado
- `GET /api/servicerequest/timeline/{serviceRequestId:guid}` | Autenticada (`[Authorize]`) | Qualquer autenticado
- `GET /api/servicerequest/{id:guid}/download-os` | Autenticada (`[Authorize]`) | Qualquer autenticado
- `GET /api/servicerequest/{id:guid}/download-receipt` | Autenticada (`[Authorize]`) | Qualquer autenticado
- `PUT /api/servicerequest/{id:guid}/approve-budget` | Autenticada (`[Authorize]`) | Qualquer autenticado
- `PUT /api/servicerequest/{id:guid}/payment` | Autenticada (`Policy = "Technician"`) | Role `Técnico`
- `PUT /api/servicerequest/{serviceRequestId:guid}/send-os` | Autenticada (`Policy = "Technician"`) | Role `Técnico`
- `PUT /api/servicerequest/{serviceRequestId:guid}/send-receipt` | Autenticada (`Policy = "Technician"`) | Role `Técnico`

#### TestConnectionController (`/api/testconnection`)
- `GET /api/testconnection/check` | Pública (`[AllowAnonymous]`) | Bloqueada fora de `Development` (retorna 404)

### Achados Críticos Iniciais (pré-correção)
1. **Superfície pública de escrita**: Todas as rotas públicas de escrita (`POST /api/user`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/reset-password`, `PUT /api/auth/forgot-password`, `POST /api/auth/confirm-*`, `POST /api/auth/resend-confirmation`) possuem `[EnableRateLimiting("auth")]`, porém é necessário auditar validação de entrada, cookies, tokens e prevenção contra Mass Assignment/enumeração.
2. **Pacote vulnerável conhecido (NU1903)**: `Microsoft.AspNetCore.WebUtilities` 8.0.20 em `WillianSuporte.Infrastructure.csproj` com vulnerabilidade alta (`GHSA-x33c-w48q-qrgc`).
3. **Endpoints `[Authorize]` sem policy específica**: Vários endpoints em `ServiceRequestController` (`cancel`, `approve-budget`, `download-os`, `download-receipt`, `timeline`, `GetServiceRequestById`) usam apenas `[Authorize]`, exigindo auditoria rigorosa de BOLA/IDOR na camada de aplicação.
4. **Rota `POST /api/user`**: Ausência de `[AllowAnonymous]` explícito (embora pública por padrão sem `[Authorize]` global/fallback policy), e ausência de `FallbackPolicy` no `AddAuthorizationBuilder()`.

### Auditoria de Dependências (Seção 6)
- Removido pacote legado `Microsoft.AspNetCore.Hosting` (2.3.11) não utilizado em `WillianSuporte.Infrastructure`.
- `dotnet list package --vulnerable --include-transitive`: único alerta restante é o pacote transitivo `Microsoft.AspNetCore.WebUtilities` (`GHSA-x33c-w48q-qrgc`, High), sem versão corrigida disponível para `net10.0` no NuGet até o momento (versão corrigida `11.0.1` exige `net11.0`).