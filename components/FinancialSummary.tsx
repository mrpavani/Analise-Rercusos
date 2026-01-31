import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { Calculator, Target, Info, ChevronDown, ChevronUp, X } from 'lucide-react';
import { NumericInput } from './NumericInput';
import { FinancialSummary as IFinancialSummary, PricingConfig, SquadMember, Seniority } from '../types';
import { reverseEngineerBudget } from '../services/pricingEngine';

interface Props {
  summary: IFinancialSummary;
  squad: SquadMember[];
  config: PricingConfig;
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

export const FinancialSummaryPanel: React.FC<Props> = ({ summary, squad, config }) => {
  const [activeTab, setActiveTab] = useState<'forward' | 'reverse'>('forward');
  const [targetBudget, setTargetBudget] = useState<number>(50000);
  const [showExplainer, setShowExplainer] = useState(false);

  const seniorityData = Object.values(Seniority).map(level => {
    const count = squad.filter(m => m.seniority === level).length;
    return { name: level, value: count };
  }).filter(d => d.value > 0);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const reverseResults = reverseEngineerBudget(targetBudget, config);
  const budgetUtilization = (summary.grossCost / reverseResults.maxResourceCost) * 100;
  const isOverBudget = summary.grossCost > reverseResults.maxResourceCost;

  return (
    <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">

      {/* Header */}
      <div className="p-6 pb-4 flex justify-between items-center">
        <div>
          <h2 className="font-bold text-slate-800 text-lg tracking-tight">Resumo Financeiro</h2>
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mt-0.5">Visão Geral do Squad</p>
        </div>
        <div className="bg-blue-50 text-blue-600 px-3 py-1.5 rounded-xl text-xs font-bold ring-1 ring-blue-100">
          {squad.length} {squad.length === 1 ? 'Recurso' : 'Recursos'}
        </div>
      </div>

      <div className="flex border-b border-slate-200">
        <button
          onClick={() => setActiveTab('forward')}
          className={`flex-1 py-3 text-sm font-semibold transition-colors relative ${activeTab === 'forward'
            ? 'text-blue-600 bg-blue-50/50'
            : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
        >
          Cotação
          {activeTab === 'forward' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600"></div>}
        </button>
        <button
          onClick={() => setActiveTab('reverse')}
          className={`flex-1 py-3 text-sm font-semibold transition-colors relative ${activeTab === 'reverse'
            ? 'text-purple-600 bg-purple-50/50'
            : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
            }`}
        >
          Análise de Budget
          {activeTab === 'reverse' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-600"></div>}
        </button>
      </div>

      <div className="p-6 space-y-6">

        {activeTab === 'forward' && (
          <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="space-y-3">
              <div className="flex justify-between text-sm group">
                <span className="text-slate-500 group-hover:text-slate-700 transition-colors">Custo Direto (Recursos)</span>
                <span className="font-medium text-slate-900">{formatCurrency(summary.grossCost)}</span>
              </div>
              <div className="flex justify-between text-sm group">
                <span className="flex items-center gap-1 text-slate-500 group-hover:text-slate-700 transition-colors">
                  Overhead ({config.adminOverhead}%)
                </span>
                <span className="font-medium text-slate-900">{formatCurrency(summary.adminCost)}</span>
              </div>
              <div className="pt-3 border-t border-dashed border-slate-200 flex justify-between text-sm font-semibold text-slate-700">
                <span>Base de Custo Total</span>
                <span>{formatCurrency(summary.totalCost)}</span>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-lg space-y-3 border border-slate-100">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Impostos ({config.taxRate}%)</span>
                <span className="font-medium text-slate-800">{formatCurrency(summary.taxAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-emerald-700 font-medium">Lucro Líquido ({config.targetMargin}%)</span>
                <span className="font-bold text-emerald-700">{formatCurrency(summary.profitAmount)}</span>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-200">
              <div className="flex justify-between items-end mb-1">
                <p className="text-[11px] text-slate-400 uppercase font-bold tracking-widest">Preço Final Mensal</p>
                <button
                  onClick={() => setShowExplainer(!showExplainer)}
                  className="text-blue-500 hover:text-blue-700 text-xs flex items-center gap-1 font-medium transition-colors"
                >
                  <Info size={14} /> Entenda o cálculo
                </button>
              </div>
              <div className="text-4xl font-extrabold text-blue-600 tracking-tight">
                {formatCurrency(summary.finalPrice)}
              </div>

              {/* Calculation Explainer */}
              {showExplainer && (
                <div className="mt-4 bg-blue-50 rounded-xl p-4 border border-blue-100 animate-in zoom-in-95 duration-200 relative">
                  <button
                    onClick={() => setShowExplainer(false)}
                    className="absolute top-2 right-2 text-blue-300 hover:text-blue-500"
                  >
                    <X size={14} />
                  </button>
                  <h4 className="text-xs font-bold text-blue-800 uppercase mb-3">Memória de Cálculo (Cost Plus)</h4>
                  <div className="space-y-2 text-xs font-mono text-blue-900">
                    <div className="flex justify-between opacity-80">
                      <span>Custo Total:</span>
                      <span>{Math.round(summary.totalCost)}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-blue-400/80 -mt-1 mb-1 pl-2 border-l-2 border-blue-200">
                      <span>(Salários + Overhead)</span>
                    </div>

                    <div className="flex justify-between opacity-80 text-emerald-700">
                      <span>+ Impostos ({config.taxRate}%):</span>
                      <span>{Math.round(summary.taxAmount)}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-blue-400/80 -mt-1 mb-1 pl-2 border-l-2 border-blue-200">
                      <span>Incide sobre Custo Direto + Overhead</span>
                    </div>

                    <div className="w-full h-px bg-blue-200" />

                    <div className="flex justify-between opacity-80">
                      <span>Subtotal:</span>
                      <span>{Math.round(summary.totalCost + summary.taxAmount)}</span>
                    </div>

                    <div className="flex justify-between opacity-80 text-purple-700">
                      <span>+ Margem ({config.targetMargin}%):</span>
                      <span>{Math.round(summary.profitAmount)}</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-blue-400/80 -mt-1 mb-1 pl-2 border-l-2 border-blue-200">
                      <span>Incide sobre (Custo + Impostos)</span>
                    </div>

                    <div className="w-full h-px bg-blue-200" />

                    <div className="flex justify-between font-bold">
                      <span>Resultado:</span>
                      <span>{Math.round(summary.finalPrice)}</span>
                    </div>
                  </div>
                </div>
              )}

              <p className="text-xs text-slate-400 mt-2 font-medium">
                ~ {Math.round(summary.totalMonthlyHours)} horas/mês
              </p>
            </div>
          </div>
        )}

        {activeTab === 'reverse' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-2">
                Budget Mensal do Cliente
              </label>
              <div className="relative group">
                <NumericInput
                  value={targetBudget}
                  onChange={(val) => setTargetBudget(val)}
                  className="w-full text-base font-bold bg-white"
                  prefix="R$"
                />
              </div>
            </div>

            <div className="bg-purple-50 p-5 rounded-lg border border-purple-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 -mt-2 -mr-2 w-16 h-16 bg-purple-200 rounded-full blur-2xl opacity-50"></div>
              <div className="flex items-center gap-2 mb-2 text-purple-900 font-semibold relative z-10">
                <Target size={18} /> Teto para Recursos
              </div>
              <div className="text-3xl font-bold text-purple-700 relative z-10 tracking-tight">
                {formatCurrency(reverseResults.maxResourceCost)}
              </div>
              <p className="text-xs text-purple-600 mt-2 relative z-10 leading-relaxed">
                Valor máximo para salários mantendo margem de {config.targetMargin}%.
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-slate-600">Uso do Budget</span>
                <span className={`font-bold ${isOverBudget ? 'text-red-600' : 'text-emerald-600'}`}>
                  {budgetUtilization.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all duration-500 ${isOverBudget ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.3)]'}`}
                  style={{ width: `${Math.min(budgetUtilization, 100)}%` }}
                ></div>
              </div>
              {isOverBudget && (
                <p className="text-xs text-red-500 mt-1 font-semibold flex items-center gap-1">
                  O custo atual excede o teto permitido!
                </p>
              )}
            </div>
          </div>
        )}

        {seniorityData.length > 0 && (
          <div className="pt-6 border-t border-slate-200">
            <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-4">Distribuição de Senioridade</h4>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={seniorityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {seniorityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconSize={8} wrapperStyle={{ fontSize: '11px', fontWeight: 500 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};