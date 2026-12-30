export type Role = 'NASABAH' | 'PETUGAS' | 'ADMIN';

export interface WasteType {
  id: string;
  name: string;
  pricePerKg: number;
  unit: string;
  isActive: boolean;
}

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: Role;
  balance: number;
  points: number;
}

export interface DepositItem {
  id: string;
  wasteTypeId: string;
  weight: string;
  pricePerKg: number;
  subtotal: number;
  wasteType: { name: string; unit: string };
}

export type DepositStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';

export interface Deposit {
  id: string;
  code: string;
  userId: string;
  totalWeight: string;
  totalAmount: number;
  status: DepositStatus;
  note: string | null;
  createdAt: string;
  user: { id: string; name: string; email: string };
  officer: { id: string; name: string } | null;
  items: DepositItem[];
}

export type LedgerType = 'DEPOSIT' | 'WITHDRAWAL' | 'BONUS' | 'ADJUSTMENT';

export interface LedgerEntry {
  id: string;
  type: LedgerType;
  amount: number;
  balanceAfter: number;
  description: string | null;
  createdAt: string;
}

export interface UserBalance {
  id: string;
  name: string;
  balance: number;
}

export interface PointEntry {
  id: string;
  amount: number;
  balanceAfter: number;
  description: string | null;
  createdAt: string;
}

export interface UserPoints {
  id: string;
  name: string;
  points: number;
}

export type WithdrawalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID' | 'CANCELLED';

export interface Withdrawal {
  id: string;
  code: string;
  userId: string;
  amount: number;
  status: WithdrawalStatus;
  method: string | null;
  note: string | null;
  createdAt: string;
  user: { id: string; name: string; email: string };
}

export type PickupStatus = 'PENDING' | 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';

export interface PickupRequest {
  id: string;
  code: string;
  userId: string;
  address: string;
  scheduledAt: string | null;
  status: PickupStatus;
  note: string | null;
  createdAt: string;
  user: { id: string; name: string; email: string; phone: string | null };
}

export interface ReportSummary {
  totals: {
    deposits: { count: number; weight: number; amount: number };
    withdrawals: { count: number; amount: number };
    netAmount: number;
  };
  nasabahCount: number;
  activeWasteTypes: number;
  pickupsByStatus: Record<PickupStatus, number>;
  depositsByDay: { date: string; count: number; weight: number; amount: number }[];
  topWasteTypes: { name: string; weight: number; amount: number }[];
}
