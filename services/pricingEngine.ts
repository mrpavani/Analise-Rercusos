import { SquadMember, PricingConfig, FinancialSummary } from '../types';

export const calculateMemberCost = (member: SquadMember, config: PricingConfig): number => {
  // PJ Logic: Hourly Rate * Standard Monthly Hours
  const totalMonthlyCost = member.baseRate * config.monthlyHours;

  // Apply allocation percentage
  return totalMonthlyCost * (member.allocation / 100);
};

export const calculateSquadFinancials = (
  squad: SquadMember[],
  config: PricingConfig
): FinancialSummary => {
  let grossCost = 0;
  let totalMonthlyHours = 0;

  squad.forEach((member) => {
    grossCost += calculateMemberCost(member, config);
    totalMonthlyHours += config.monthlyHours * (member.allocation / 100);
  });

  // 1. Admin/Overhead is applied to the Gross Cost
  const adminCost = grossCost * (config.adminOverhead / 100);
  const totalCost = grossCost + adminCost;

  // 2. Pricing Formula (Cost Plus / Markup Approach)
  // Request: "(Cost + Tax% on Cost) + 20% Markup"

  const taxDecimal = config.taxRate / 100;
  const marginDecimal = config.targetMargin / 100;

  // Tax is now calculated ON TOP of the total cost (additive)
  const taxAmount = totalCost * taxDecimal;

  // Cost with Tax
  const costWithTax = totalCost + taxAmount;

  // Apply Margin on top of (Cost + Tax)
  const profitAmount = costWithTax * marginDecimal;
  const finalPrice = costWithTax + profitAmount;

  return {
    totalMonthlyHours,
    grossCost,
    adminCost,
    totalCost,
    taxAmount,
    profitAmount,
    finalPrice,
    effectiveMargin: config.targetMargin,
  };
};

export const reverseEngineerBudget = (
  targetBudget: number,
  config: PricingConfig
): { maxResourceCost: number; maxHourlyAverage: number } => {
  // Formula: Budget = (ResourceCost * (1 + Admin)) / (1 - Tax - Margin)
  // Rearranging for ResourceCost:
  // ResourceCost = (Budget * (1 - Tax - Margin)) / (1 + Admin)

  const taxDecimal = config.taxRate / 100;
  const marginDecimal = config.targetMargin / 100;
  const adminDecimal = config.adminOverhead / 100;

  // Forward: Price = CostDirect * (1+Admin) * (1+Tax) * (1+Margin)
  // Reverse: CostDirect = Price / [(1+Admin) * (1+Tax) * (1+Margin)]

  const denominator = (1 + adminDecimal) * (1 + taxDecimal) * (1 + marginDecimal);
  const maxResourceCost = targetBudget / denominator;

  // Estimation for average hourly rate assuming 1 person (monthlyHours)
  const maxHourlyAverage = maxResourceCost / config.monthlyHours;

  return {
    maxResourceCost: Math.max(0, maxResourceCost),
    maxHourlyAverage: Math.max(0, maxHourlyAverage),
  };
};