import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  HardDrive,
  ImageIcon,
  Monitor,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../../components/SeoHead';

const DESCRIPTIVE_SERVICES = [
  {
    id: 'preventiva',
    icon: Wrench,
    title: 'Manutenção Preventiva',
    subtitle: 'Preservação e controle térmico para desktops e notebooks',
    description:
      'Indicada para evitar superaquecimento, lentidão e desgaste prematuro de componentes. Realizada com limpeza interna cuidadosa e revisão completa do sistema de arrefecimento.',
    highlights: [
      'Limpeza interna completa de placa-mãe, coolers e saídas de ar',
      'Substituição de pasta térmica de qualidade em processador e placa de vídeo',
      'Verificação de temperaturas, saúde de armazenamento e integridade física',
    ],
    imageLabel: 'Espaço para imagem: Manutenção Preventiva',
  },
  {
    id: 'corretiva',
    icon: Cpu,
    title: 'Manutenção Corretiva',
    subtitle: 'Solução de falhas de sistema e hardware',
    description:
      'Voltada para equipamentos que apresentam travamentos, telas azuis, falhas de inicialização ou mau funcionamento de componentes e periféricos internos.',
    highlights: [
      'Correção de erros críticos do sistema operacional e drivers',
      'Reinstalação limpa com preservação orientada de arquivos',
      'Testes de estabilidade após o reparo',
    ],
    imageLabel: 'Espaço para imagem: Manutenção Corretiva',
  },
  {
    id: 'troca-pecas',
    icon: HardDrive,
    title: 'Troca de Peças e Upgrades',
    subtitle: 'Substituição segura e melhoria de desempenho',
    description:
      'Atualização de componentes para dar mais velocidade e vida útil ao seu desktop ou notebook, ou substituição de peças danificadas.',
    highlights: [
      'Instalação e migração para SSD (SATA ou NVMe) e expansão de memória RAM',
      'Substituição de fontes, coolers, baterias, teclados e telas de notebook',
      'Validação de compatibilidade antes da instalação',
    ],
    imageLabel: 'Espaço para imagem: Troca de Peças e Upgrades',
  },
  {
    id: 'montagem',
    icon: Monitor,
    title: 'Montagem de Desktops',
    subtitle: 'Organização, fluxo de ar e testes completos',
    description:
      'Montagem profissional de computadores de mesa para trabalho, estudos ou uso pessoal, com atenção ao gerenciamento de cabos e ventilação.',
    highlights: [
      'Montagem completa com organização interna (cable management)',
      'Configuração inicial de BIOS, sistema operacional e drivers',
      'Testes de estresse e verificação térmica antes da entrega',
    ],
    imageLabel: 'Espaço para imagem: Montagem de Desktops',
  },
  {
    id: 'diagnostico',
    icon: ClipboardCheck,
    title: 'Diagnóstico Técnico',
    subtitle: 'Análise precisa antes de qualquer decisão',
    description:
      'Avaliação estruturada para identificar a causa exata de defeitos em desktops e notebooks, gerando um parecer claro para aprovação do cliente.',
    highlights: [
      'Inspeção física e testes individuais de fonte, memória, armazenamento e vídeo',
      'Laudo técnico objetivo registrado na Ordem de Serviço',
      'Orçamento transparente sem compromisso antes da execução',
    ],
    imageLabel: 'Espaço para imagem: Diagnóstico Técnico',
  },
];

export function PublicCatalogPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <SeoHead
        title="Serviços — MaceioTech"
        description="Conheça em detalhes os serviços de manutenção preventiva, corretiva, troca de peças, montagem e diagnóstico para desktops e notebooks em Maceió-AL."
        path="/catalogo"
      />

      <div className="max-w-3xl">
        <h1 className="text-2xl font-semibold text-slate-900 sm:text-3xl">
          Serviços para Desktops e Notebooks
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Explore cada frente de atendimento oferecida pela MaceioTech. Todos os serviços seguem
          com diagnóstico prévio e orçamento transparente aprovado diretamente pela plataforma.
        </p>
      </div>

      <div className="mt-10 space-y-6">
        {DESCRIPTIVE_SERVICES.map((service) => {
          const Icon = service.icon;
          return (
            <article
              key={service.id}
              className="grid gap-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs lg:grid-cols-5"
            >
              <div className="lg:col-span-2">
                <div className="flex aspect-video w-full flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-slate-400">
                  <ImageIcon className="h-8 w-8 text-slate-300" />
                  <span className="mt-2 text-xs font-medium text-slate-500">
                    {service.imageLabel}
                  </span>
                </div>
              </div>

              <div className="flex flex-col justify-between lg:col-span-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <h2 className="text-lg font-semibold text-slate-900">{service.title}</h2>
                      <p className="text-xs font-medium text-slate-500">{service.subtitle}</p>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {service.description}
                  </p>

                  <ul className="mt-4 space-y-1.5 text-xs text-slate-700 sm:text-sm">
                    {service.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
                  <Link
                    to="/cadastro"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
                  >
                    Solicitar Atendimento
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/contato"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Tirar Dúvidas
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
