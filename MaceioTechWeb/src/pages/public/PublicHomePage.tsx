import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  HardDrive,
  Laptop,
  Monitor,
  Printer,
  Server,
  ShieldCheck,
  Truck,
  Wrench,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/SeoHead';
import { COMPANY_INFO } from '../../constants/companyInfo';
import { maintenanceService, type MaintenanceServiceDto } from '../../services/maintenanceService';
import { MAINTENANCE_CATEGORY_LABELS, formatCurrency } from '../../utils/serviceRequestLabels';

const DIFFERENTIALS = [
  {
    icon: ClipboardCheck,
    title: 'Diagnóstico Técnico Transparente',
    description:
      'Avaliação detalhada do equipamento com orçamento discriminado antes de qualquer execução.',
  },
  {
    icon: ShieldCheck,
    title: 'Acompanhamento por Protocolo',
    description:
      'Linha do tempo imutável de cada etapa da Ordem de Serviço, do recebimento à quitação.',
  },
  {
    icon: CheckCircle2,
    title: 'Aprovação e Recibo Digitais',
    description:
      'Orçamento aprovado eletronicamente pelo sistema e emissão de OS e recibo em PDF.',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Abertura da Solicitação',
    description: 'Cadastre-se, informe o equipamento e descreva o problema com opção de coleta.',
  },
  {
    step: '02',
    title: 'Diagnóstico e Orçamento',
    description: 'O técnico analisa o chamado, registra o diagnóstico e envia o orçamento da OS.',
  },
  {
    step: '03',
    title: 'Aprovação Eletrônica',
    description: 'Você aprova o orçamento diretamente pelo painel, com total transparência de valores.',
  },
  {
    step: '04',
    title: 'Execução e Recibo',
    description: 'Após a conclusão e pagamento, baixe a Ordem de Serviço e o Recibo em PDF.',
  },
];

const CATEGORIES = [
  { icon: Wrench, name: 'Manutenção Preventiva', detail: 'Limpeza interna, troca de pasta térmica e revisão.' },
  { icon: Cpu, name: 'Manutenção Corretiva', detail: 'Reparo de falhas de hardware, sistema e inicialização.' },
  { icon: HardDrive, name: 'Troca de Peças', detail: 'Substituição de SSD, memória RAM, fontes e telas.' },
  { icon: Monitor, name: 'Montagem', detail: 'Montagem completa de estações de trabalho e desktops.' },
  { icon: ClipboardCheck, name: 'Diagnóstico', detail: 'Avaliação técnica precisa para identificação de defeitos.' },
];

const EQUIPMENTS = [
  { icon: Monitor, label: 'Desktop' },
  { icon: Laptop, label: 'Notebook' },
  { icon: Printer, label: 'Impressora' },
  { icon: Server, label: 'Servidor' },
  { icon: Cpu, label: 'Outros' },
];

export function PublicHomePage() {
  const [previewServices, setPreviewServices] = useState<MaintenanceServiceDto[]>([]);

  useEffect(() => {
    let active = true;
    maintenanceService
      .getAll({ page: 1, pageSize: 4, isActive: true })
      .then((res) => {
        if (active) setPreviewServices(res.items);
      })
      .catch(() => {
        // Silent fallback on public landing page
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      <SeoHead
        title="MaceioTech — Suporte e Manutenção em Informática em Maceió-AL"
        description="Manutenção preventiva e corretiva, diagnóstico técnico transparente e acompanhamento de Ordem de Serviço em Maceió-AL."
        path="/"
      />
      {/* Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="max-w-3xl">
            <p className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              {COMPANY_INFO.serviceArea}
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              Suporte e manutenção em informática com rastreabilidade total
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
                Ver Catálogo de Serviços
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
        <div className="max-w-2xl">
          <h2 className="text-2xl font-semibold text-slate-900">Sobre e Diferenciais</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Atendimento técnico conduzido por <strong>{COMPANY_INFO.responsibleName}</strong> (
            {COMPANY_INFO.responsibleEducation}).
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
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
              Soluções completas para manter seus equipamentos em pleno funcionamento.
            </p>
          </div>
          <Link
            to="/catalogo"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            Explorar catálogo completo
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

        {previewServices.length > 0 && (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {previewServices.map((service) => (
              <div
                key={service.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {MAINTENANCE_CATEGORY_LABELS[service.category]}
                  </span>
                  <h3 className="mt-2.5 text-sm font-semibold text-slate-900">{service.name}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {service.description}
                  </p>
                </div>
                <p className="mt-4 text-sm font-semibold text-slate-900">
                  {formatCurrency(service.price)}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Equipamentos Atendidos */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">Equipamentos Atendidos</h2>
              <p className="mt-2 text-sm text-slate-600">
                Suporte especializado para equipamentos pessoais e corporativos.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-700">
              <Truck className="h-4 w-4 text-blue-600" />
              Opção de coleta disponível na abertura da OS
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
            {EQUIPMENTS.map((eq) => {
              const Icon = eq.icon;
              return (
                <div
                  key={eq.label}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5"
                >
                  <Icon className="h-5 w-5 text-slate-700" />
                  <span className="text-sm font-medium text-slate-900">{eq.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
