export const UserRoles = {
  Cliente: 'Cliente',
  Tecnico: 'Técnico',
} as const;

export type UserRole = (typeof UserRoles)[keyof typeof UserRoles];

export const AccessLevels = {
  Comum: 'Comum',
  Admin: 'Admin',
} as const;

export type AccessLevel = (typeof AccessLevels)[keyof typeof AccessLevels];

export const EquipmentType = {
  Desktop: 0,
  Notebook: 1,
  Printer: 2,
  Server: 3,
  Other: 4,
} as const;

export type EquipmentTypeValue = (typeof EquipmentType)[keyof typeof EquipmentType];

export const MaintenanceServiceCategory = {
  ManutencaoPreventiva: 0,
  ManutencaoCorretiva: 1,
  TrocaDePecas: 2,
  Montagem: 3,
  Diagnostico: 4,
} as const;

export type MaintenanceServiceCategoryValue =
  (typeof MaintenanceServiceCategory)[keyof typeof MaintenanceServiceCategory];

export const PaymentMethod = {
  Pix: 0,
  CreditCard: 1,
} as const;

export type PaymentMethodValue = (typeof PaymentMethod)[keyof typeof PaymentMethod];

export const ServiceRequestStatus = {
  Created: 0,
  InProgress: 1,
  Finished: 2,
  Canceled: 3,
  Rejected: 4,
  Accepted: 5,
} as const;

export type ServiceRequestStatusValue =
  (typeof ServiceRequestStatus)[keyof typeof ServiceRequestStatus];
