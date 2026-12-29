import { ArrowLeft, CheckCircle2, Download, FileText, Loader2, XCircle } from 'lucide-react';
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
import { ServiceRequestStatus } from '../../types/enums';
import {
  EQUIPMENT_LABELS,
  PAYMENT_METHOD_LABELS,
  formatCurrency,
  formatDateTime,
  triggerBlobDownload,
} from '../../utils/serviceRequestLabels';

export function ClientServiceRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [request, setRequest] = useState<ServiceRequestItemDto | null>(null);
  const [timeline, setTimeline] = useState<ServiceRequestHistoryItem[]>([]);
  const [servicesMap, setServicesMap] = useState<Record<number, MaintenanceServiceDto>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [actionErrors, setActionErrors] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'approve' | 'cancel' | null>(null);

  const loadDetails = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setErrors([]);

    try {
      const [detail, history, catalog] = await Promise.all([
        serviceRequestService.getById(id),
        serviceRequestService.getTimeline(id),
        maintenanceService.getAll({ page: 1, pageSize: 100 }).catch(() => null),
      ]);

      setRequest(detail);
      setTimeline(history);

      if (catalog) {
        const map: Record<number, MaintenanceServiceDto> = {};
        for (const svc of catalog.items) {
          map[svc.id] = svc;
        }
        setServicesMap(map);
      }
    } catch (error) {
      setErrors(extractErrorMessages(error));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDetails();
  }, [loadDetails]);

  const handleConfirmAction = async () => {
    if (!id || !confirmAction) return;
    setIsSubmittingAction(true);
    setActionErrors([]);
    setFeedback(null);

    try {
      if (confirmAction === 'approve') {
        await serviceRequestService.approveBudget(id);
        setFeedback('Orçamento aprovado com sucesso.');
      } else {
        await serviceRequestService.cancel(id);
        setFeedback('Ordem de serviço cancelada com sucesso.');
      }
      setConfirmAction(null);
      await loadDetails();
    } catch (error) {
      setActionErrors(extractErrorMessages(error));
    } finally {
      setIsSubmittingAction(false);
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
        Carregando detalhes da solicitação...
      </div>
    );
  }

  if (!request) {
    return (
      <div className="space-y-4">
        <Link
          to="/solicitacoes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Minhas Solicitações
        </Link>
        <ApiErrorAlert messages={errors} />
      </div>
    );
  }

  const linkedServices = request.serviceIds.map((serviceId) => servicesMap[serviceId]).filter(Boolean);
  const servicesSubtotal = linkedServices.reduce((sum, svc) => sum + svc.price, 0);
  const partsCost = request.partsCost ?? 0;
  const totalCost = servicesSubtotal + partsCost;

  const hasDiagnosis = Boolean(request.technicalDiagnosis?.trim());
  const canApproveBudget =
    request.status === ServiceRequestStatus.Accepted && !request.acceptedAt;
  const canCancel =
    request.status === ServiceRequestStatus.Created ||
    request.status === ServiceRequestStatus.Accepted ||
    request.status === ServiceRequestStatus.InProgress;
  const canDownloadReceipt =
    request.status === ServiceRequestStatus.Finished && request.isPaid;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/solicitacoes"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar para Minhas Solicitações
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-semibold text-slate-900">
              Solicitação {request.protocol}
            </h1>
            <ServiceRequestStatusBadge status={request.status} />
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Aberta em {formatDateTime(request.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!hasDiagnosis}
            title={
              hasDiagnosis
                ? 'Baixar Ordem de Serviço em PDF'
                : 'Disponível após o diagnóstico técnico inicial'
            }
            onClick={handleDownloadOs}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FileText className="h-4 w-4" />
            Baixar OS (PDF)
          </button>

          {canDownloadReceipt && (
            <button
              type="button"
              onClick={handleDownloadReceipt}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-100"
            >
              <Download className="h-4 w-4" />
              Baixar Recibo (PDF)
            </button>
          )}

          {canApproveBudget && (
            <button
              type="button"
              onClick={() => setConfirmAction('approve')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              Aprovar Orçamento
            </button>
          )}

          {canCancel && (
            <button
              type="button"
              onClick={() => setConfirmAction('cancel')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3.5 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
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
            {confirmAction === 'approve'
              ? 'Confirmar aprovação do orçamento'
              : 'Confirmar cancelamento da ordem de serviço'}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {confirmAction === 'approve'
              ? 'Ao aprovar o orçamento, o técnico poderá prosseguir com a execução do serviço.'
              : 'Esta ação encerrará a ordem de serviço e não poderá ser desfeita.'}
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              disabled={isSubmittingAction}
              onClick={() => setConfirmAction(null)}
              className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Voltar
            </button>
            <button
              type="button"
              disabled={isSubmittingAction}
              onClick={handleConfirmAction}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium text-white ${
                confirmAction === 'approve'
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-red-600 hover:bg-red-700'
              }`}
            >
              {isSubmittingAction ? 'Processando...' : 'Confirmar'}
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Dados do Equipamento</h2>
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
                    ? `${request.pickupAddress.logradouro}, ${request.pickupAddress.numero} - ${request.pickupAddress.bairro}, ${request.pickupAddress.cidade}/${request.pickupAddress.estado} (${request.pickupAddress.cep})`
                    : 'Entrega pelo cliente'}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-medium text-slate-500 uppercase">
                  Problema relatado
                </dt>
                <dd className="mt-1 text-sm whitespace-pre-line text-slate-700">
                  {request.reportedProblem}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900">Diagnóstico e Orçamento</h2>
            <div className="mt-4 space-y-4">
              <div>
                <h3 className="text-xs font-medium text-slate-500 uppercase">Diagnóstico técnico</h3>
                <p className="mt-1 text-sm whitespace-pre-line text-slate-700">
                  {request.technicalDiagnosis?.trim() || 'Aguardando diagnóstico do técnico.'}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-medium text-slate-500 uppercase">
                  Serviços vinculados
                </h3>
                {linkedServices.length > 0 ? (
                  <ul className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200">
                    {linkedServices.map((svc) => (
                      <li
                        key={svc.id}
                        className="flex items-center justify-between px-3 py-2 text-sm"
                      >
                        <span className="text-slate-800">{svc.name}</span>
                        <span className="font-medium text-slate-900">
                          {formatCurrency(svc.price)}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-1 text-sm text-slate-600">
                    {request.serviceIds.length > 0
                      ? `${request.serviceIds.length} serviço(s) vinculado(s).`
                      : 'Nenhum serviço vinculado.'}
                  </p>
                )}
              </div>

              <div className="grid gap-3 border-t border-slate-200 pt-4 sm:grid-cols-3">
                <div>
                  <span className="text-xs text-slate-500">Valor de peças</span>
                  <p className="text-sm font-medium text-slate-900">{formatCurrency(partsCost)}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Total estimado</span>
                  <p className="text-base font-semibold text-slate-900">
                    {formatCurrency(totalCost)}
                  </p>
                </div>
                <div>
                  <span className="text-xs text-slate-500">Pagamento</span>
                  <p className="text-sm font-medium text-slate-900">
                    {request.isPaid
                      ? `Pago${request.paymentMethod !== null && request.paymentMethod !== undefined ? ` (${PAYMENT_METHOD_LABELS[request.paymentMethod]})` : ''}`
                      : 'Pendente'}
                  </p>
                </div>
              </div>
            </div>
          </section>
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
