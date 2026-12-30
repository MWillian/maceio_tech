import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  GraduationCap,
  HardDrive,
  Laptop,
  Monitor,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/SeoHead';
import { COMPANY_INFO } from '../../constants/companyInfo';

const DIFFERENTIALS = [
  {
    icon: ClipboardCheck,
    title: 'Diagnóstico Técnico Transparente',
    description:
      'Avaliação detalhada do desktop ou notebook com parecer técnico claro antes de qualquer execução.',
  },
  {
    icon: ShieldCheck,
    title: 'Acompanhamento por Protocolo',
    description:
      'Linha do tempo organizada de cada etapa da Ordem de Serviço, do recebimento à entrega.',
  },
  {
    icon: CheckCircle2,
    title: 'Aprovação e Recibo Digitais',
    description:
      'Orçamento aprovado eletronicamente pelo sistema, com emissão de OS e recibo em PDF.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Abertura da Solicitação',
    description: 'Cadastre-se, informe se é desktop ou notebook e descreva o problema.',
  },
  {
    step: '02',
    title: 'Diagnóstico e Orçamento',
    description: 'O técnico analisa o equipamento, registra o diagnóstico e envia a proposta da OS.',
  },
  {
    step: '03',
    title: 'Aprovação Eletrônica',
    description: 'Você aprova o orçamento diretamente pelo painel, com total transparência.',
  },
  {
    step: '04',
    title: 'Execução e Recibo',
    description: 'Após a conclusão e pagamento, baixe a Ordem de Serviço e o Recibo em PDF.',
  },
];

const CATEGORIES = [
  {
    icon: Wrench,
    name: 'Manutenção Preventiva',
    detail: 'Limpeza interna, troca de pasta térmica e revisão térmica em desktops e notebooks.',
  },
  {
    icon: Cpu,
    name: 'Manutenção Corretiva',
    detail: 'Correção de falhas de hardware, sistema operacional e problemas de inicialização.',
  },
  {
    icon: HardDrive,
    name: 'Troca de Peças',
    detail: 'Substituição e upgrade de SSD, memória RAM, fontes, teclados e telas.',
  },
  {
    icon: Monitor,
    name: 'Montagem',
    detail: 'Montagem completa e organizada de desktops sob medida para uso diário ou trabalho.',
  },
  {
    icon: ClipboardCheck,
    name: 'Diagnóstico',
    detail: 'Avaliação técnica precisa para identificar gargalos e defeitos no equipamento.',
  },
];

const EQUIPMENTS = [
  {
    icon: Monitor,
    label: 'Desktops',
    description: 'Computadores de mesa para uso doméstico, escritório ou estações de trabalho.',
  },
  {
    icon: Laptop,
    label: 'Notebooks',
    description: 'Manutenção preventiva, upgrades de desempenho e reparos em laptops.',
  },
];

export function PublicHomePage() {
  return (
    <div>
      <SeoHead
        title="MaceioTech — Manutenção de Desktops e Notebooks em Maceió-AL"
        description="Manutenção preventiva e corretiva em desktops e notebooks em Maceió-AL. Atendimento sob demanda com diagnóstico transparente."
        path="/"
      />

      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="max-w-3xl">
            <p className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              {COMPANY_INFO.serviceArea} • {COMPANY_INFO.businessHours}
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Suporte e manutenção em desktops e notebooks com rastreabilidade total
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
              Abra sua Ordem de Serviço online, acompanhe o diagnóstico técnico em tempo real e
              aprove o orçamento de forma digital e transparente.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/cadastro"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
              >
                Criar Conta e Solicitar
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/catalogo"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Explorar Serviços
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900"
              >
                Já tenho conta
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Sobre e Diferenciais */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-semibold text-slate-900">Sobre e Diferenciais</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Atendimento especializado em manutenção de equipamentos de informática (desktops e
            notebooks), conduzido por <strong>{COMPANY_INFO.responsibleName}</strong> com foco em
            comunicação clara, organização técnica e transparência em cada atendimento.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <GraduationCap className="h-5 w-5" />
              </span>
              <h3 className="text-base font-semibold text-slate-900">
                Formação Técnica e Acadêmica
              </h3>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
              {COMPANY_INFO.responsibleEducation.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Briefcase className="h-5 w-5" />
              </span>
              <h3 className="text-base font-semibold text-slate-900">Experiência e Atuação</h3>
            </div>
            <ul className="mt-4 space-y-3">
              {COMPANY_INFO.responsibleExperiences.map((exp) => (
                <li key={exp.role} className="border-l-2 border-slate-200 pl-3">
                  <p className="text-sm font-medium text-slate-900">
                    {exp.role} — <span className="text-slate-600">{exp.organization}</span>
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {exp.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {DIFFERENTIALS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Como Funciona */}
      <section id="como-funciona" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="text-2xl font-semibold text-slate-900">Como Funciona</h2>
          <p className="mt-2 text-sm text-slate-600">
            Fluxo padronizado em quatro etapas, do chamado inicial à entrega do recibo.
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-5"
              >
                <span className="text-xs font-semibold tracking-wider text-blue-600">
                  ETAPA {item.step}
                </span>
                <h3 className="mt-2 text-base font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categorias e Serviços Ofertados */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">
              Categorias e Serviços Ofertados
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Soluções focadas em manter desktops e notebooks em pleno funcionamento.
            </p>
          </div>
          <Link
            to="/catalogo"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            Conhecer detalhes dos serviços
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <div key={cat.name} className="rounded-xl border border-slate-200 bg-white p-5">
                <Icon className="h-5 w-5 text-blue-600" />
                <h3 className="mt-3 text-sm font-semibold text-slate-900">{cat.name}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{cat.detail}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Equipamentos Atendidos */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">Equipamentos Atendidos</h2>
              <p className="mt-2 text-sm text-slate-600">
                Atendimento dedicado exclusivamente a desktops e notebooks.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-700">
              <Truck className="h-4 w-4 text-blue-600" />
              Opção de coleta disponível na abertura da OS
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {EQUIPMENTS.map((eq) => {
              const Icon = eq.icon;
              return (
                <div
                  key={eq.label}
                  className="flex items-start gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-slate-700 shadow-2xs">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">{eq.label}</h3>
                    <p className="mt-1 text-sm text-slate-600">{eq.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
