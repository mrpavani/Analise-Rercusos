export enum Role {
  DEVELOPER = 'Desenvolvedor',
  QA = 'QA / Tester',
  UX_DESIGNER = 'UX/UI Designer',
  SCRUM_MASTER = 'Scrum Master',
  TECH_LEAD = 'Tech Lead',
  PROJECT_MANAGER = 'Gerente de Projetos',
  DATA_SCIENTIST = 'Cientista de Dados',
  DEVOPS = 'Engenheiro DevOps'
}

export enum Seniority {
  JUNIOR = 'Júnior',
  PLENO = 'Pleno',
  SENIOR = 'Sênior',
  SPECIALIST = 'Especialista'
}

export enum ContractType {
  PJ = 'PJ'
}

export interface PricingConfig {
  taxRate: number; // Percentage (e.g., 14.25)
  adminOverhead: number; // Percentage of Gross Cost (e.g., 10)
  targetMargin: number; // Percentage of Revenue (e.g., 20)
  monthlyHours: number; // Standard monthly hours (e.g., 168)
  companyLogoUrl?: string; // Optional logo for exports
}

export interface RoleDefinition {
  id: string;
  name: string;
  type: string; // e.g., 'Engenharia', 'Design', 'Gestão'
  defaultSeniority: Seniority;
  defaultRate?: number; // Optional default hourly rate
}

export interface SquadMember {
  id: string;
  squadId: string; // ID to group members into a specific squad
  squadName: string; // Display name of the squad
  role: string; // Changed from Enum Role to string to support custom roles
  specialty: string; // e.g. Front-end, Back-end, Automation
  seniority: Seniority;
  contractType: ContractType;
  baseRate: number; // Hourly Rate (PJ)
  allocation: number; // Percentage (0-100)
}

export interface FinancialSummary {
  totalMonthlyHours: number;
  grossCost: number; // Direct resource cost
  adminCost: number; // Overhead
  totalCost: number; // Gross + Admin
  taxAmount: number;
  profitAmount: number;
  finalPrice: number;
  effectiveMargin: number;
}

export interface AllocationItem {
  id: string;
  name: string;
  role: string;
  specialty: string;
  seniority: Seniority;
  monthlyCost: number; // Cost (Payout)
  monthlyPrice: number; // Price (Charge)
}