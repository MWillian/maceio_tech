<div align="center">

# MaceioTech

**Plataforma de gestão de ordens de serviço, diagnósticos técnicos e catálogo de manutenção em informática.**

[![CI](https://github.com/MWillian/maceio_tech/actions/workflows/ci.yml/badge.svg)](https://github.com/MWillian/maceio_tech/actions/workflows/ci.yml)
![.NET](https://img.shields.io/badge/.NET-10.0-512BD4?style=flat-square&logo=dotnet&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![xUnit](https://img.shields.io/badge/Tests-xUnit%20%2B%20Vitest-10B981?style=flat-square)

</div>

---

## Sobre o Projeto

A **MaceioTech** (`maceiotech.com.br`) é uma plataforma web completa desenvolvida para conectar clientes e equipe técnica em atendimentos de manutenção de microcomputadores, notebooks, impressoras e servidores em **Maceió-AL**.

O sistema centraliza todo o ciclo de vida de uma Ordem de Serviço (OS) — desde a abertura do chamado e diagnóstico técnico até o aceite eletrônico do orçamento, notificações por e-mail, registro de pagamento e emissão de documentos em PDF com validação eletrônica.

---

## Fluxo de Atendimento

```
Abertura (Cliente) ──▶ Aceite & Diagnóstico (Técnico) ──▶ Aprovação Eletrônica (Cliente)
                                                                       │
Recibo & Quitação ◀── Finalização & Pagamento ◀── Execução & Aviso de Conclusão
```

1. **Solicitação:** O cliente escolhe os serviços do catálogo, informa o equipamento e descreve o problema.
2. **Diagnóstico e Orçamento:** O técnico aceita o chamado, registra o diagnóstico inicial, define custos de peças/serviços e pode enviar a OS em PDF por e-mail.
3. **Aprovação Eletrônica:** O cliente aprova o orçamento diretamente pela plataforma, dispensando assinaturas físicas.
4. **Execução e Conclusão:** Após o diagnóstico inicial, o técnico pode notificar o cliente por e-mail quando o serviço for concluído, registrar o pagamento e finalizar a OS.
5. **Documentos Digitais:** Geração e envio por e-mail da **Ordem de Serviço** e do **Recibo de Quitação** em PDF com blocos de validação e autenticação eletrônica.

---

## Perfis de Acesso

| Perfil | Responsabilidades na Plataforma |
| :--- | :--- |
| **Cliente** | Cadastro e confirmação de conta, abertura de OS, acompanhamento por linha do tempo, aprovação eletrônica de orçamento, cancelamento antes da execução e download de OS/Recibo em PDF. |
| **Técnico** | Fila de novos chamados, aceite/rejeição, diagnóstico técnico e orçamento, envio de OS por e-mail, aviso de conclusão do serviço, registro de pagamento, finalização de OS e gestão do catálogo de serviços. |
| **Administrador** | Gestão completa de usuários (listagem com filtros, consulta detalhada, ativação e desativação de contas) e manutenção do catálogo de serviços. |

---

## Arquitetura e Segurança

### Back-end (`MaceioTechApi`)
Construído em **.NET 10 / ASP.NET Core** seguindo princípios de **Domain-Driven Design (DDD)** e separação em camadas (`Api`, `Application`, `Domain`, `Infrastructure`, `Communication`, `Exception` e `Tests`).

### Front-end (`MaceioTechWeb`)
Single Page Application em **React 19 + TypeScript** estilizada com **Tailwind CSS v4**.

---

## Stack Tecnológica

| Camada | Tecnologias |
| :--- | :--- |
| **Back-end** | C#, .NET 10, ASP.NET Core, Entity Framework Core, PostgreSQL 17 |
| **Segurança & Logs** | JWT Bearer, BCrypt, Rate Limiting, Serilog |
| **E-mail & PDF** | Resend, QuestPDF |
| **Front-end** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, React Hook Form, Lucide |
| **Qualidade & CI** | xUnit, Moq, Vitest, Testing Library, Oxlint, GitHub Actions |

---

## Estrutura do Repositório

```text
maceio_tech/
├── .github/workflows/   # Pipeline de CI (build, testes e publish da API)
├── docs/                # Documentação e planejamento de telas
├── MaceioTechApi/       # Solução .NET (Api, Application, Domain, Infrastructure, Communication, Exception, Tests)
├── MaceioTechWeb/       # Aplicação SPA em React + TypeScript + Tailwind CSS
└── compose.yaml         # Definição de infraestrutura de banco de dados (PostgreSQL)
```

---

<div align="center">

**MaceioTech** — Manutenção e Suporte em Informática em Maceió-AL  
Responsável Técnico: **Matheus Willian do Nascimento Oliveira**

</div>
