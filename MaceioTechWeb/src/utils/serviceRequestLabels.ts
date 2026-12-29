import {
  EquipmentType,
  MaintenanceServiceCategory,
  PaymentMethod,
  ServiceRequestStatus,
  type EquipmentTypeValue,
  type MaintenanceServiceCategoryValue,
  type PaymentMethodValue,
  type ServiceRequestStatusValue,
} from '../types/enums';

export const STATUS_LABELS: Record<ServiceRequestStatusValue, string> = {
  [ServiceRequestStatus.Created]: 'Aberta',
  [ServiceRequestStatus.Accepted]: 'Aceita',
  [ServiceRequestStatus.InProgress]: 'Em andamento',
  [ServiceRequestStatus.Finished]: 'Finalizada',
  [ServiceRequestStatus.Canceled]: 'Cancelada',
  [ServiceRequestStatus.Rejected]: 'Rejeitada',
};

export const STATUS_BADGE_CLASSES: Record<ServiceRequestStatusValue, string> = {
  [ServiceRequestStatus.Created]: 'bg-slate-100 text-slate-700 border-slate-200',
  [ServiceRequestStatus.Accepted]: 'bg-sky-50 text-sky-700 border-sky-200',
  [ServiceRequestStatus.InProgress]: 'bg-blue-50 text-blue-700 border-blue-200',
  [ServiceRequestStatus.Finished]: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  [ServiceRequestStatus.Canceled]: 'bg-zinc-100 text-zinc-600 border-zinc-200',
  [ServiceRequestStatus.Rejected]: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const EQUIPMENT_LABELS: Record<EquipmentTypeValue, string> = {
  [EquipmentType.Desktop]: 'Desktop',
  [EquipmentType.Notebook]: 'Notebook',
  [EquipmentType.Printer]: 'Impressora',
  [EquipmentType.Server]: 'Servidor',
  [EquipmentType.Other]: 'Outro',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethodValue, string> = {
  [PaymentMethod.Pix]: 'Pix',
  [PaymentMethod.CreditCard]: 'Cartão de Crédito',
};

export const MAINTENANCE_CATEGORY_LABELS: Record<MaintenanceServiceCategoryValue, string> = {
  [MaintenanceServiceCategory.ManutencaoPreventiva]: 'Manutenção Preventiva',
  [MaintenanceServiceCategory.ManutencaoCorretiva]: 'Manutenção Corretiva',
  [MaintenanceServiceCategory.TrocaDePecas]: 'Troca de Peças',
  [MaintenanceServiceCategory.Montagem]: 'Montagem',
  [MaintenanceServiceCategory.Diagnostico]: 'Diagnóstico',
};

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
  }).format(date);
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
