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
    <div className="bg-white rounded-3xl shadow-premium border border-slate-100 overflow-hidden animate-fluid-reveal">

      {/* Header */}
      <div className="p-8 pb-4 flex justify-between items-center">
        <div>
          <h2 className="font-bold text-slate-900 text-xl tracking-tight">Resumo Financeiro</h2>
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mt-1">Visão Geral do Squad</p>
        </div>
        <div className="bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-soft">
          {squad.length} {squad.length === 1 ? 'Recurso' : 'Recursos'}
        </div>
      </div>

      <div className="flex px-4 mx-4 mt-2 bg-slate-50/50 rounded-xl p-1 border border-slate-100/50">
        <button
          onClick={() => setActiveTab('forward')}
          className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${activeTab === 'forward'
            ? 'text-slate-900 bg-white shadow-soft'
            : 'text-slate-400 hover:text-slate-600'
            }`}
        >
          Cotação
        </button>
        <button
          onClick={() => setActiveTab('reverse')}
          className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${activeTab === 'reverse'
            ? 'text-slate-900 bg-white shadow-soft'
            : 'text-slate-400 hover:text-slate-600'
            }`}
        >
          Budget
        </button>
      </div>

      <div className="p-8 space-y-6">

        {activeTab === 'forward' && (
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm font-medium">
                <span className="text-slate-500">Custo Direto</span>
                <span className="text-slate-900">{formatCurrency(summary.grossCost)}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-medium">
                <span className="text-slate-500">Overhead ({config.adminOverhead}%)</span>
                <span className="text-slate-900">{formatCurrency(summary.adminCost)}</span>
              </div>
              <div className="pt-4 border-t border-dashed border-slate-200 flex justify-between items-center text-sm font-bold text-slate-900">
                <span>Total Base</span>
                <span>{formatCurrency(summary.totalCost)}</span>
              </div>
            </div>

            <div className="bg-emerald-50/50 p-5 rounded-2xl space-y-3 border border-emerald-100/50">
              <div className="flex justify-between items-center text-sm font-medium">
                <span className="text-emerald-600/80">Impostos ({config.taxRate}%)</span>
                <span className="text-emerald-700">{formatCurrency(summary.taxAmount)}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold">
                <span className="text-emerald-700">Lucro Líquido ({config.targetMargin}%)</span>
                <span className="text-emerald-600">{formatCurrency(summary.profitAmount)}</span>
              </div>
            </div>

            <div className="pt-6 border-t border-slate-100">
              <div className="flex justify-between items-center mb-2">
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest leading-none">Preço Final Mensal</p>
                <button
                  onClick={() => setShowExplainer(!showExplainer)}
                  className="text-[#FF4500] hover:text-slate-900 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                >
                  {showExplainer ? <X size={12} /> : <Info size={12} />}
                  Detalhes
                </button>
              </div>
              <div className="text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
                {formatCurrency(summary.finalPrice)}
              </div>

              {/* Calculation Explainer - Modern Slate Style */}
              {showExplainer && (
                <div className="mt-4 bg-slate-900 rounded-2xl p-6 text-slate-200 animate-fluid-reveal shadow-premium">
                  <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6 border-b border-slate-800 pb-3">Memória de Cálculo (Cost Plus)</h4>
                  <div className="space-y-4 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Total Custos</span>
                      <span className="font-bold">{formatCurrency(summary.totalCost)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">+ Impostos ({config.taxRate}%)</span>
                      <span className="text-[#FF4500] font-bold">{formatCurrency(summary.taxAmount)}</span>
                    </div>
                    <div className="h-px bg-slate-800 my-2" />
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">+ Margem ({config.targetMargin}%)</span>
                      <span className="text-emerald-400 font-bold">{formatCurrency(summary.profitAmount)}</span>
                    </div>
                    <div className="h-px bg-slate-800 my-2" />
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-white font-bold">Total Faturável</span>
                      <span className="text-white font-extrabold">{formatCurrency(summary.finalPrice)}</span>
                    </div>
                  </div>
                </div>
              )}

              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-4">
                Capacidade: {Math.round(summary.totalMonthlyHours)}h / mês
              </p>
            </div>
          </div>
        )}

        {activeTab === 'reverse' && (
          <div className="space-y-8 animate-fluid-reveal">
            <div className="space-y-3">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Budget Mensal Target
              </label>
              <NumericInput
                value={targetBudget}
                onChange={(val) => setTargetBudget(val)}
                className="w-full text-xl font-bold bg-white border-2 border-slate-100 rounded-xl p-4 focus:border-[#FF4500] focus:ring-1 focus:ring-[#FF4500]/20 transition-all outline-none"
                prefix="R$"
              />
            </div>

            <div className="bg-[#FF4500]/5 p-6 rounded-3xl border border-[#FF4500]/10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-[#FF4500]/10 rounded-full blur-3xl group-hover:bg-[#FF4500]/20 transition-all duration-700"></div>
              <div className="flex items-center gap-2 mb-3 text-[#FF4500] font-bold uppercase text-[10px] tracking-widest relative z-10">
                <Target size={14} className="fill-[#FF4500]/20" /> Teto para Recursos
              </div>
              <div className="text-3xl font-extrabold text-slate-900 relative z-10 tracking-tight">
                {formatCurrency(reverseResults.maxResourceCost)}
              </div>
              <p className="text-xs text-slate-500 mt-4 relative z-10 leading-relaxed font-medium">
                Valor máximo disponível para salários mantendo sua margem target de <span className="text-[#FF4500] font-bold">{config.targetMargin}%</span>.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Consumo do Budget</span>
                <span className={`text-sm font-bold ${isOverBudget ? 'text-red-500' : 'text-emerald-500'}`}>
                  {budgetUtilization.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-1000 ease-out ${isOverBudget ? 'bg-red-500 shadow-lg shadow-red-200' : 'bg-[#FF4500] shadow-lg shadow-orange-200'}`}
                  style={{ width: `${Math.min(budgetUtilization, 100)}%` }}
                ></div>
              </div>
              {isOverBudget && (
                <div className="flex items-center gap-2 text-[10px] text-red-500 font-black uppercase tracking-widest bg-red-50 p-2 rounded-lg">
                  <Info size={14} /> Atenção: Budget estourado
                </div>
              )}
            </div>
          </div>
        )}

        {seniorityData.length > 0 && (
          <div className="pt-8 border-t border-slate-100">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6">Maturidade do Time</h4>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={seniorityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {seniorityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={[
                        '#FF4500', // Sênior/Especialista
                        '#1E293B', // Pleno
                        '#64748B', // Júnior
                        '#E2E8F0'  // Outros
                      ][index % 4]} />
                    ))}
                  </Pie>
                  <RechartsTooltip
                    contentStyle={{
                      borderRadius: '16px',
                      border: 'none',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                      padding: '12px 16px',
                      background: 'rgba(255,255,255,0.9)',
                      backdropFilter: 'blur(8px)'
                    }}
                    itemStyle={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconSize={8} iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', paddingTop: '20px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};