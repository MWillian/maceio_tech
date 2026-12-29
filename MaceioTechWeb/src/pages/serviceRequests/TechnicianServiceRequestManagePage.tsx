import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  Loader2,
  Mail,
  Save,
  XCircle,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { ServiceRequestStatusBadge } from '../../components/ServiceRequestStatusBadge';
import { ServiceRequestTimeline } from '../../components/ServiceRequestTimeline';
import { extractErrorMessages } from '../../services/authService';
import { maintenanceService, type MaintenanceServiceDto } from '../../services/maintenanceService';
import {
  serviceRequestService,
  type ServiceRequestHistoryItem,
  type ServiceRequestItemDto,
} from '../../services/serviceRequestService';
import {
  PaymentMethod,
  ServiceRequestStatus,
  type PaymentMethodValue,
} from '../../types/enums';
import {
  EQUIPMENT_LABELS,
  PAYMENT_METHOD_LABELS,
  formatCurrency,
  formatDateTime,
  triggerBlobDownload,
} from '../../utils/serviceRequestLabels';

const INPUT_CLASS =
  'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500';

export function TechnicianServiceRequestManagePage() {
  const { id } = useParams<{ id: string }>();
  const [request, setRequest] = useState<ServiceRequestItemDto | null>(null);
  const [timeline, setTimeline] = useState<ServiceRequestHistoryItem[]>([]);
  const [catalog, setCatalog] = useState<MaintenanceServiceDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadErrors, setLoadErrors] = useState<string[]>([]);
  const [actionErrors, setActionErrors] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [technicalDiagnosis, setTechnicalDiagnosis] = useState('');
  const [partsCost, setPartsCost] = useState('');
  const [selectedServiceIds, setSelectedServiceIds] = useState<number[]>([]);
  const [isSavingBudget, setIsSavingBudget] = useState(false);

  const [isPaid, setIsPaid] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodValue>(PaymentMethod.Pix);
  const [isSavingPayment, setIsSavingPayment] = useState(false);

  const [confirmAction, setConfirmAction] = useState<'finish' | 'cancel' | null>(null);
  const [isProcessingAction, setIsProcessingAction] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setLoadErrors([]);

    try {
      const [detail, history, servicesPage] = await Promise.all([
        serviceRequestService.getById(id),
        serviceRequestService.getTimeline(id),
        maintenanceService.getAll({ page: 1, pageSize: 100 }),
      ]);

      setRequest(detail);
      setTimeline(history);
      setCatalog(servicesPage.items);

      setTechnicalDiagnosis(detail.technicalDiagnosis ?? '');
      setPartsCost(
        detail.partsCost !== null && detail.partsCost !== undefined ? String(detail.partsCost) : '',
      );
      setSelectedServiceIds(detail.serviceIds ?? []);
      setIsPaid(detail.isPaid);
      setPaymentMethod(detail.paymentMethod ?? PaymentMethod.Pix);
    } catch (error) {
      setLoadErrors(extractErrorMessages(error));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const toggleService = (serviceId: number) => {
    setSelectedServiceIds((prev) =>
      prev.includes(serviceId) ? prev.filter((item) => item !== serviceId) : [...prev, serviceId],
    );
  };

  const handleSaveBudget = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!id || !request) return;
    setActionErrors([]);
    setFeedback(null);

    const canEditValues = !request.acceptedAt;
    const parsedPartsCost = canEditValues
      ? partsCost.trim() === ''
        ? null
        : Number(partsCost)
      : (request.partsCost ?? null);

    if (
      canEditValues &&
      parsedPartsCost !== null &&
      (Number.isNaN(parsedPartsCost) || parsedPartsCost < 0)
    ) {
      setActionErrors(['O custo de peças deve ser um valor numérico maior ou igual a zero.']);
      return;
    }

    setIsSavingBudget(true);
    try {
      await serviceRequestService.update(id, {
        technicalDiagnosis: technicalDiagnosis.trim() || undefined,
        partsCost: parsedPartsCost,
        serviceIds: canEditValues ? selectedServiceIds : request.serviceIds,
      });
      setFeedback(
        request.acceptedAt
          ? 'Diagnóstico técnico complementar salvo com sucesso.'
          : 'Diagnóstico e orçamento atualizados com sucesso.',
      );
      await loadData();
    } catch (error) {
      setActionErrors(extractErrorMessages(error));
    } finally {
      setIsSavingBudget(false);
    }
  };

  const handleSavePayment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!id) return;
    setActionErrors([]);
    setFeedback(null);
    setIsSavingPayment(true);

    try {
      await serviceRequestService.registerPayment(id, {
        isPaid,
        paymentMethod: isPaid ? paymentMethod : undefined,
      });
      setFeedback('Status de pagamento atualizado com sucesso.');
      await loadData();
    } catch (error) {
      setActionErrors(extractErrorMessages(error));
    } finally {
      setIsSavingPayment(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!id || !confirmAction) return;
    setIsProcessingAction(true);
    setActionErrors([]);
    setFeedback(null);

    try {
      if (confirmAction === 'finish') {
        await serviceRequestService.finish(id);
        setFeedback('Ordem de serviço finalizada com sucesso.');
      } else {
        await serviceRequestService.cancel(id);
        setFeedback('Ordem de serviço cancelada com sucesso.');
      }
      setConfirmAction(null);
      await loadData();
    } catch (error) {
      setActionErrors(extractErrorMessages(error));
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleSendOsEmail = async () => {
    if (!id) return;
    setActionErrors([]);
    setFeedback(null);
    try {
      await serviceRequestService.sendOsEmail(id);
      setFeedback('Ordem de serviço enviada por e-mail ao cliente.');
    } catch (error) {
      setActionErrors(extractErrorMessages(error));
    }
  };

  const handleSendReceiptEmail = async () => {
    if (!id) return;
    setActionErrors([]);
    setFeedback(null);
    try {
      await serviceRequestService.sendReceiptEmail(id);
      setFeedback('Recibo enviado por e-mail ao cliente.');
    } catch (error) {
      setActionErrors(extractErrorMessages(error));
    }
  };

  const handleNotifyCompleted = async () => {
    if (!id) return;
    setActionErrors([]);
    setFeedback(null);
    try {
      await serviceRequestService.notifyCompleted(id);
      setFeedback('Aviso de conclusão enviado por e-mail ao cliente.');
    } catch (error) {
      setActionErrors(extractErrorMessages(error));
    }
  };

  const handleDownloadOs = async () => {
    if (!id || !request) return;
    setActionErrors([]);
    try {
      const blob = await serviceRequestService.downloadOsPdf(id);
      triggerBlobDownload(blob, `Ordem_Servico_${request.protocol}.pdf`);
    } catch (error) {
      setActionErrors(extractErrorMessages(error));
    }
  };

  const handleDownloadReceipt = async () => {
    if (!id || !request) return;
    setActionErrors([]);
    try {
      const blob = await serviceRequestService.downloadReceiptPdf(id);
      triggerBlobDownload(blob, `Recibo_Quitacao_${request.protocol}.pdf`);
    } catch (error) {
      setActionErrors(extractErrorMessages(error));
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
        Carregando gestão da ordem de serviço...
      </div>
    );
  }

  if (!request) {
    return (
      <div className="space-y-4">
        <Link
          to="/tecnico/atendimentos"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Atendimentos
        </Link>
        <ApiErrorAlert messages={loadErrors} />
      </div>
    );
  }

  const hasDiagnosis = Boolean(request.technicalDiagnosis?.trim());
  const isClosed =
    request.status === ServiceRequestStatus.Finished ||
    request.status === ServiceRequestStatus.Canceled ||
    request.status === ServiceRequestStatus.Rejected;
  const canEditBudgetValues = !request.acceptedAt && !isClosed;
  const canEditDiagnosis =
    !isClosed &&
    (request.status === ServiceRequestStatus.Accepted ||
      request.status === ServiceRequestStatus.InProgress);
  const canFinish = request.status === ServiceRequestStatus.InProgress && request.isPaid;
  const showFinishButton =
    request.status === ServiceRequestStatus.InProgress ||
    request.status === ServiceRequestStatus.Accepted;
  const canCancel = !isClosed;
  const canNotifyCompleted =
    hasDiagnosis &&
    request.status !== ServiceRequestStatus.Created &&
    request.status !== ServiceRequestStatus.Canceled &&
    request.status !== ServiceRequestStatus.Rejected;
  const canDownloadReceipt =
    request.status === ServiceRequestStatus.Finished && request.isPaid;

  const selectedServicesTotal = catalog
    .filter((svc) => selectedServiceIds.includes(svc.id))
    .reduce((sum, svc) => sum + svc.price, 0);
  const numericPartsCost = Number(partsCost) || 0;
  const estimatedTotal = selectedServicesTotal + numericPartsCost;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/tecnico/atendimentos"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar para Atendimentos
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-semibold text-slate-900">
              Gestão da OS {request.protocol}
            </h1>
            <ServiceRequestStatusBadge status={request.status} />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Aberta em {formatDateTime(request.createdAt)} •{' '}
            {request.acceptedAt ? 'Orçamento aprovado pelo cliente' : 'Orçamento pendente'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!hasDiagnosis}
            title={
              hasDiagnosis
                ? 'Enviar Ordem de Serviço por e-mail ao cliente'
                : 'Adicione o diagnóstico técnico inicial para enviar a OS'
            }
            onClick={handleSendOsEmail}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Mail className="h-4 w-4" />
            Enviar OS por e-mail
          </button>

          <button
            type="button"
            disabled={!hasDiagnosis}
            title={
              hasDiagnosis
                ? 'Baixar Ordem de Serviço em PDF'
                : 'Adicione o diagnóstico técnico inicial para gerar a OS'
            }
            onClick={handleDownloadOs}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileText className="h-4 w-4" />
            Baixar OS (PDF)
          </button>

          <button
            type="button"
            disabled={!canNotifyCompleted}
            title={
              canNotifyCompleted
                ? 'Avisar cliente por e-mail que o serviço foi concluído'
                : 'Adicione o diagnóstico técnico inicial para avisar o cliente'
            }
            onClick={handleNotifyCompleted}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300 bg-teal-50 px-3 py-2 text-xs font-medium text-teal-800 hover:bg-teal-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Mail className="h-4 w-4" />
            Avisar conclusão
          </button>

          {canDownloadReceipt && (
            <>
              <button
                type="button"
                onClick={handleSendReceiptEmail}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
              >
                <Mail className="h-4 w-4" />
                Enviar Recibo por e-mail
              </button>
              <button
                type="button"
                onClick={handleDownloadReceipt}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
              >
                <Download className="h-4 w-4" />
                Baixar Recibo (PDF)
              </button>
            </>
          )}

          {showFinishButton && (
            <button
              type="button"
              disabled={!canFinish}
              title={
                canFinish
                  ? 'Finalizar ordem de serviço'
                  : 'Confirme o pagamento antes de finalizar a OS'
              }
              onClick={() => setConfirmAction('finish')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              Finalizar OS
            </button>
          )}

          {canCancel && (
            <button
              type="button"
              onClick={() => setConfirmAction('cancel')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50"
            >
              <XCircle className="h-4 w-4" />
              Cancelar OS
            </button>
          )}
        </div>
      </div>

      <ApiErrorAlert messages={actionErrors} />

      {feedback && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {feedback}
        </div>
      )}

      {confirmAction && (
        <div
          role="dialog"
          aria-modal="true"
          className="rounded-xl border border-slate-300 bg-white p-5 shadow-md"
        >
          <h2 className="text-base font-semibold text-slate-900">
            {confirmAction === 'finish'
              ? 'Confirmar finalização da OS'
              : 'Confirmar cancelamento da OS'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {confirmAction === 'finish'
              ? 'Confirme que o atendimento técnico foi concluído.'
              : 'Esta ação encerrará a ordem de serviço como cancelada.'}
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              disabled={isProcessingAction}
              onClick={() => setConfirmAction(null)}
              className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Voltar
            </button>
            <button
              type="button"
              disabled={isProcessingAction}
              onClick={handleConfirmAction}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium text-white ${
                confirmAction === 'finish'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {isProcessingAction ? 'Processando...' : 'Confirmar'}
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Dados do Chamado</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">Equipamento</dt>
                <dd className="mt-1 text-sm text-slate-900">
                  {EQUIPMENT_LABELS[request.equipmentType]} — {request.brandModel}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 uppercase">Coleta</dt>
                <dd className="mt-1 text-sm text-slate-900">
                  {request.requiresPickup && request.pickupAddress
                    ? `${request.pickupAddress.logradouro}, ${request.pickupAddress.numero} - ${request.pickupAddress.bairro}, ${request.pickupAddress.cidade}/${request.pickupAddress.estado}`
                    : 'Entrega pelo cliente'}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-slate-500 uppercase">
                  Problema relatado pelo cliente
                </dt>
                <dd className="mt-1 text-sm whitespace-pre-line text-slate-700">
                  {request.reportedProblem}
                </dd>
              </div>
            </dl>
          </section>

          <form
            onSubmit={handleSaveBudget}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Diagnóstico Técnico e Orçamento
              </h2>
              {!canEditBudgetValues && !isClosed && (
                <span className="text-xs font-medium text-slate-500">
                  Serviços e valores bloqueados após aprovação (diagnóstico complementar liberado)
                </span>
              )}
              {isClosed && (
                <span className="text-xs font-medium text-slate-500">
                  Edição bloqueada (OS encerrada)
                </span>
              )}
            </div>

            <div>
              <label
                htmlFor="technicalDiagnosis"
                className="block text-sm font-medium text-slate-700"
              >
                Diagnóstico técnico
              </label>
              <textarea
                id="technicalDiagnosis"
                rows={3}
                disabled={!canEditDiagnosis}
                value={technicalDiagnosis}
                onChange={(e) => setTechnicalDiagnosis(e.target.value)}
                placeholder="Descreva a análise técnica, peças necessárias e recomendações..."
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="partsCost" className="block text-sm font-medium text-slate-700">
                  Custo de peças (R$)
                </label>
                <input
                  id="partsCost"
                  type="number"
                  step="0.01"
                  min="0"
                  disabled={!canEditBudgetValues}
                  value={partsCost}
                  onChange={(e) => setPartsCost(e.target.value)}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-700">Total estimado</span>
                <p className="mt-2.5 text-base font-semibold text-slate-900">
                  {formatCurrency(estimatedTotal)}
                </p>
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700">
                Serviços aplicados
              </span>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {catalog.map((svc) => (
                  <label
                    key={svc.id}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm ${
                      selectedServiceIds.includes(svc.id)
                        ? 'border-blue-300 bg-blue-50/60 text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700'
                    } ${!canEditBudgetValues ? 'cursor-not-allowed opacity-70' : ''}`}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        disabled={!canEditBudgetValues}
                        checked={selectedServiceIds.includes(svc.id)}
                        onChange={() => toggleService(svc.id)}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600"
                      />
                      <span>{svc.name}</span>
                    </span>
                    <span className="text-xs font-medium text-slate-600">
                      {formatCurrency(svc.price)}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {canEditDiagnosis && (
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={isSavingBudget}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {isSavingBudget
                    ? 'Salvando...'
                    : request.acceptedAt
                      ? 'Salvar Diagnóstico Complementar'
                      : 'Salvar Diagnóstico'}
                </button>
              </div>
            )}
          </form>

          <form
            onSubmit={handleSavePayment}
            className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-slate-500" />
              <h2 className="text-base font-semibold text-slate-900">Registro de Pagamento</h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-800">
                <input
                  type="checkbox"
                  checked={isPaid}
                  onChange={(e) => setIsPaid(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-blue-600"
                />
                Pagamento confirmado
              </label>

              {isPaid && (
                <div>
                  <label
                    htmlFor="paymentMethod"
                    className="block text-xs font-medium text-slate-600"
                  >
                    Forma de pagamento
                  </label>
                  <select
                    id="paymentMethod"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(Number(e.target.value) as PaymentMethodValue)}
                    className={INPUT_CLASS}
                  >
                    {Object.values(PaymentMethod).map((method) => (
                      <option key={method} value={method}>
                        {PAYMENT_METHOD_LABELS[method]}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSavingPayment}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {isSavingPayment ? 'Salvando...' : 'Salvar Pagamento'}
              </button>
            </div>
          </form>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900">Histórico da Solicitação</h2>
          <div className="mt-4">
            <ServiceRequestTimeline items={timeline} />
          </div>
        </section>
      </div>
    </div>
  );
}
