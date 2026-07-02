export type UserRole = "sys_admin" | "dept_user" | "dept_admin" | "ppm_user" | "ppm_admin";

export interface User {
  id: string;
  empNo: string;
  empName: string;
  dept: string;
  designation: string;
  role: UserRole;
  active: boolean;
  isFirstLogin: boolean;
}

export interface EquipmentMaster {
  id: string;
  shopCode: string;
  shopDesc: string;
  eqptCode: string;
  eqptName: string;
  subEqptCode: string;
  subEqptName: string;
}

export interface DelayData {
  id: string;
  shopCode: string;
  shopDesc: string;
  eqptCode: string;
  eqptName: string;
  subEqptCode: string;
  subEqptName: string;
  agency: string;
  delayFrom: string;
  delayUpto: string;
  delayDuration: number;
  delayDesc: string;
  enteredBy: string;
  enteredByName: string;
  createdAt: string;
}

export interface DelayEntryFormData {
  shopCode: string;
  shopDesc: string;
  eqptCode: string;
  eqptName: string;
  subEqptCode: string;
  subEqptName: string;
  agency: string;
  delayFrom: string;
  delayUpto: string;
  delayDesc: string;
}

export interface DashboardStats {
  totalDelays: number;
  todaysDelays: number;
  monthDelays: number;
  activeUsers: number;
  totalEquipment: number;
  agencyDelays: Record<string, number>;
}

export interface ChartData {
  delaysByShop: Array<{ shop: string; value: number }>;
  delaysByAgency: Array<{ agency: string; value: number }>;
  totalDelayHoursByShop: Array<{ shop: string; hours: number }>;
  monthlyDelayTrend: Array<{ month: string; hours: number }>;
  topDelayedEquipment: Array<{ eqptName: string; hours: number }>;
}
