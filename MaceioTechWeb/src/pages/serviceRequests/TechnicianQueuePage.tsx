import { Check, ChevronLeft, ChevronRight, Inbox, Loader2, RefreshCw, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApiErrorAlert } from '../../components/ApiErrorAlert';
import { ServiceRequestStatusBadge } from '../../components/ServiceRequestStatusBadge';
import { extractErrorMessages } from '../../services/authService';
import {
  serviceRequestService,
  type ServiceRequestItemDto,
} from '../../services/serviceRequestService';
import { EQUIPMENT_LABELS, formatDateTime } from '../../utils/serviceRequestLabels';

const PAGE_SIZE = 10;

export function TechnicianQueuePage() {
  const [items, setItems] = useState<ServiceRequestItemDto[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [confirmRejectId, setConfirmRejectId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ message: string; acceptedId?: string } | null>(null);

  const loadQueue = useCallback(async () => {
    setIsLoading(true);
    setErrors([]);
    try {
      const result = await serviceRequestService.getUnassignedQueue({
        page,
        pageSize: PAGE_SIZE,
        sortBy: 'createdAt',
        sortDirection: 'asc',
      });
      setItems(result.items);
      setTotalCount(result.totalCount);
    } catch (error) {
      setErrors(extractErrorMessages(error));
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const handleAccept = async (item: ServiceRequestItemDto) => {
    setProcessingId(item.id);
    setErrors([]);
    setFeedback(null);
    try {
      await serviceRequestService.accept(item.id);
      setItems((prev) => prev.filter((entry) => entry.id !== item.id));
      setTotalCount((prev) => Math.max(0, prev - 1));
      setFeedback({
        message: `Solicitação ${item.protocol} aceita com sucesso.`,
        acceptedId: item.id,
      });
    } catch (error) {
      setErrors(extractErrorMessages(error));
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (item: ServiceRequestItemDto) => {
    setProcessingId(item.id);
    setErrors([]);
    setFeedback(null);
    try {
      await serviceRequestService.reject(item.id);
      setItems((prev) => prev.filter((entry) => entry.id !== item.id));
      setTotalCount((prev) => Math.max(0, prev - 1));
      setConfirmRejectId(null);
      setFeedback({
        message: `Solicitação ${item.protocol} rejeitada.`,
      });
    } catch (error) {
      setErrors(extractErrorMessages(error));
    } finally {
      setProcessingId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const itemToReject = items.find((entry) => entry.id === confirmRejectId) ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Fila de Novas Solicitações</h1>
          <p className="mt-1 text-sm text-slate-600">
            Chamados abertos aguardando triagem e atribuição técnica.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadQueue()}
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Atualizar fila
        </button>
      </div>

      <ApiErrorAlert messages={errors} />

      {feedback && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <span>{feedback.message}</span>
          {feedback.acceptedId && (
            <Link
              to={`/tecnico/atendimentos/${feedback.acceptedId}`}
              className="font-medium text-emerald-900 underline"
            >
              Abrir atendimento
            </Link>
          )}
        </div>
      )}

      {itemToReject && (
        <div
          role="dialog"
          aria-modal="true"
          className="rounded-xl border border-slate-300 bg-white p-5 shadow-md"
        >
          <h2 className="text-base font-semibold text-slate-900">
            Confirmar rejeição da solicitação {itemToReject.protocol}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Ao rejeitar, o chamado será encerrado na fila e não ficará disponível para atendimento.
          </p>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              disabled={processingId === itemToReject.id}
              onClick={() => setConfirmRejectId(null)}
              className="rounded-lg border border-slate-300 px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={processingId === itemToReject.id}
              onClick={() => void handleReject(itemToReject)}
              className="rounded-lg bg-red-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              {processingId === itemToReject.id ? 'Rejeitando...' : 'Confirmar rejeição'}
            </button>
          </div>
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
            Carregando fila de solicitações...
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <Inbox className="h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-800">
              Nenhuma nova solicitação na fila
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Todos os chamados abertos já foram triados.
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-slate-200">
              {items.map((item) => {
                const isProcessing = processingId === item.id;
                return (
                  <article
                    key={item.id}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-semibold text-slate-900">{item.protocol}</span>
                        <ServiceRequestStatusBadge status={item.status} />
                        <span className="text-xs text-slate-500">
                          Aberta em {formatDateTime(item.createdAt)}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-800">
                        {EQUIPMENT_LABELS[item.equipmentType]} — {item.brandModel}
                        {item.requiresPickup ? ' • Com coleta' : ' • Entrega pelo cliente'}
                      </p>
                      <p className="line-clamp-2 text-sm text-slate-600">{item.reportedProblem}</p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => void handleAccept(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                      >
                        <Check className="h-4 w-4" />
                        Aceitar
                      </button>
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => setConfirmRejectId(item.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                      >
                        <X className="h-4 w-4" />
                        Rejeitar
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
              <span>
                Página {page} de {totalPages} ({totalCount} na fila)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Anterior
                </button>
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                >
                  Próxima
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
