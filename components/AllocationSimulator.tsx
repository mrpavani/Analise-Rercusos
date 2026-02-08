import React, { useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, Percent, Plus, Trash2, Users, PieChart as PieChartIcon, Eraser, Copy, User, Calculator, Info, Briefcase } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Seniority, AllocationItem, RoleDefinition } from '../types';
import { NumericInput } from './NumericInput';

interface Props {
  defaultTaxRate: number;
  items: AllocationItem[];
  onUpdateItems: (items: AllocationItem[]) => void;
  availableRoles: RoleDefinition[];
}

export const AllocationSimulator: React.FC<Props> = ({ defaultTaxRate, items, onUpdateItems, availableRoles }) => {
  const [taxRate, setTaxRate] = useState<number>(defaultTaxRate);

  // Reverse Calculator State
  const [calcVenda, setCalcVenda] = useState<number>(0);
  const [calcMargem, setCalcMargem] = useState<number>(20);

  const addItem = () => {
    onUpdateItems([
      ...items,
      {
        id: crypto.randomUUID(),
        name: '',
        role: '', // Empty - user must select
        specialty: '',
        seniority: Seniority.PLENO,
        monthlyCost: 0,
        monthlyPrice: 0
      }
    ]);
  };

  const duplicateItem = (item: AllocationItem) => {
    const newItem: AllocationItem = {
      ...item,
      id: crypto.randomUUID(),
    };
    onUpdateItems([...items, newItem]);
  };

  const removeItem = (id: string) => {
    onUpdateItems(items.filter(item => item.id !== id));
  };

  const updateItem = (id: string, field: keyof AllocationItem, value: string | number) => {
    onUpdateItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  // Format number to 2 decimal places
  const formatToTwoDecimals = (value: number): number => {
    return Math.round(value * 100) / 100;
  };

  // Aggregated Calculations
  const totals = useMemo(() => {
    let totalCost = 0;
    let totalPrice = 0;

    items.forEach(item => {
      totalCost += item.monthlyCost;
      totalPrice += item.monthlyPrice;
    });

    const taxAmount = totalPrice * (taxRate / 100);
    const netRevenue = totalPrice - taxAmount;
    const profit = netRevenue - totalCost;

    const margin = totalPrice > 0 ? (profit / totalPrice) * 100 : 0;
    const markup = totalCost > 0 ? ((totalPrice - totalCost) / totalCost) * 100 : 0;
    const costPercentage = totalPrice > 0 ? (totalCost / totalPrice) * 100 : 0;

    return {
      totalCost,
      totalPrice,
      taxAmount,
      netRevenue,
      profit,
      margin,
      markup,
      costPercentage
    };
  }, [items, taxRate]);

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  // Chart Data
  const chartData = [
    { name: 'Custo Total', value: totals.totalCost },
    { name: 'Impostos', value: totals.taxAmount },
    { name: 'Lucro Líquido', value: Math.max(0, totals.profit) },
  ];

  const COLORS = ['#1E293B', '#64748B', totals.profit >= 0 ? '#10b981' : '#ef4444'];

  const inputClass = "w-full text-xs border border-slate-200 rounded-lg px-3 py-2 focus:border-[#FF4500] focus:ring-1 focus:ring-[#FF4500]/20 transition-all font-medium bg-white outline-none";

  return (
    <div className="flex flex-col xl:flex-row gap-8 font-sans animate-fluid-reveal">

      {/* Left Column: Team Input List */}
      <div className="xl:w-3/4 space-y-6">
        <div className="modern-card flex flex-col h-full overflow-hidden bg-white">

          {/* Header */}
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-white">
            <div className="flex items-center gap-4">
              <div className="bg-[#FF4500]/10 p-2.5 rounded-xl">
                <Users size={20} className="text-[#FF4500]" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 tracking-tight">Alocação de Recursos</h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Selecione os cargos e calcule a margem desejada.</p>
              </div>
            </div>
            <button
              onClick={addItem}
              className="btn-premium px-5 py-2.5"
            >
              <Plus size={18} /> <span>Novo Recurso</span>
            </button>
          </div>

          {/* List View */}
          <div className="flex-1 overflow-x-auto">
            {items.length === 0 ? (
              <div className="py-24 text-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="bg-slate-50 p-6 rounded-2xl">
                    <Eraser size={36} className="text-slate-300" />
                  </div>
                  <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Nenhum recurso alocado</span>
                </div>
              </div>
            ) : (
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Recurso</th>
                    <th>Nível</th>
                    <th>Custo (Payout)</th>
                    <th>Venda (Price)</th>
                    <th className="text-center">Margem</th>
                    <th className="text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {items.map((item) => {
                    const indTax = item.monthlyPrice * (taxRate / 100);
                    const indNet = item.monthlyPrice - indTax;
                    const indProfit = indNet - item.monthlyCost;
                    const isProfitable = indProfit >= 0;

                    return (
                      <tr key={item.id}>
                        {/* Role Selector */}
                        <td className="whitespace-nowrap min-w-[220px]">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-slate-50 rounded-lg border border-slate-100">
                              <Briefcase size={14} className="text-slate-500" />
                            </div>
                            <select
                              value={item.role}
                              onChange={(e) => {
                                const newRoleName = e.target.value;
                                const selectedRole = availableRoles.find(r => r.name === newRoleName);

                                const updatedItems = items.map(i => {
                                  if (i.id === item.id) {
                                    return {
                                      ...i,
                                      role: newRoleName,
                                      seniority: selectedRole ? selectedRole.defaultSeniority : i.seniority
                                    };
                                  }
                                  return i;
                                });

                                onUpdateItems(updatedItems);
                              }}
                              className={inputClass}
                            >
                              {!item.role && <option value="">Selecione um cargo...</option>}
                              {availableRoles.length > 0 ? (
                                availableRoles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)
                              ) : (
                                item.role && <option value={item.role}>{item.role}</option>
                              )}
                            </select>
                          </div>
                        </td>

                        {/* Seniority */}
                        <td className="whitespace-nowrap w-[140px]">
                          <select
                            value={item.seniority}
                            onChange={(e) => updateItem(item.id, 'seniority', e.target.value)}
                            className={inputClass}
                          >
                            {Object.values(Seniority).map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>

                        {/* Cost */}
                        <td className="whitespace-nowrap w-[150px]">
                          <NumericInput
                            value={item.monthlyCost}
                            onChange={(val) => updateItem(item.id, 'monthlyCost', formatToTwoDecimals(val))}
                            className={inputClass}
                            prefix="R$"
                          />
                        </td>

                        {/* Price */}
                        <td className="whitespace-nowrap w-[150px]">
                          <NumericInput
                            value={item.monthlyPrice}
                            onChange={(val) => updateItem(item.id, 'monthlyPrice', formatToTwoDecimals(val))}
                            className={`${inputClass} font-bold text-[#FF4500] bg-orange-50/20`}
                            prefix="R$"
                          />
                        </td>

                        {/* Margin Badge */}
                        <td className="whitespace-nowrap text-center">
                          <div className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${isProfitable ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                            {isProfitable ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                            {formatCurrency(indProfit)}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="whitespace-nowrap text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => duplicateItem(item)}
                              className="p-2 text-slate-400 hover:text-[#FF4500] hover:bg-orange-50 rounded-lg transition-all"
                              title="Duplicar"
                            >
                              <Copy size={16} />
                            </button>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                              title="Remover"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Totals Footer */}
          {items.length > 0 && (
            <div className="p-6 bg-slate-50/50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center gap-10">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest block mb-1">Custo Total</span>
                  <span className="text-xl font-bold text-slate-900">{formatCurrency(totals.totalCost)}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest block mb-1">Venda Total</span>
                  <span className="text-xl font-bold text-[#FF4500]">{formatCurrency(totals.totalPrice)}</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest block mb-1">Recursos</span>
                <span className="text-2xl font-black text-slate-900">{items.length}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Dashboard & Aggregates */}
      <div className="xl:w-1/4 space-y-6">

        {/* Global Config Card */}
        <div className="modern-card p-6 bg-white">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Configurações</h4>
          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-bold text-slate-700 block uppercase tracking-wide mb-2">
                Impostos Globais (%)
              </label>
              <NumericInput
                value={taxRate}
                onChange={(val) => setTaxRate(val)}
                className={inputClass}
                suffix="%"
              />
            </div>
          </div>
        </div>

        {/* Reverse Calculator Tool - Modern Slate/Premium */}
        <div className="bg-slate-900 text-white rounded-3xl p-8 shadow-premium border border-slate-800 relative overflow-hidden group">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-[#FF4500]/10 rounded-full blur-3xl group-hover:bg-[#FF4500]/20 transition-all duration-700"></div>

          <div className="flex items-center gap-3 mb-8 relative z-10">
            <div className="bg-[#FF4500] p-2 rounded-xl shadow-lg shadow-orange-500/20">
              <Calculator size={18} />
            </div>
            <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Target Calculator</h4>
          </div>

          <div className="space-y-6 relative z-10">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Valor de Venda Mensal
              </label>
              <NumericInput
                value={calcVenda}
                onChange={(val) => setCalcVenda(val)}
                className="w-full bg-slate-800/50 border border-slate-700 focus:border-[#FF4500] text-white text-base font-bold rounded-xl px-4 py-3 transition-all outline-none"
                prefix="R$"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Margem Líquida Alvo
              </label>
              <NumericInput
                value={calcMargem}
                onChange={(val) => setCalcMargem(val)}
                className="w-full bg-slate-800/50 border border-slate-700 focus:border-[#FF4500] text-white text-base font-bold rounded-xl px-4 py-3 transition-all outline-none"
                suffix="%"
              />
            </div>

            <div className="pt-6 border-t border-slate-800 mt-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Teto Payout / Recurso</span>
                <Info size={14} className="text-slate-600" />
              </div>
              <div className="text-4xl font-extrabold text-[#FF4500] tracking-tight">
                {formatCurrency(calcVenda * ((100 - taxRate - calcMargem) / 100))}
              </div>
              <p className="text-[10px] text-slate-500 mt-4 leading-relaxed font-medium uppercase tracking-wider">
                Baseado em <span className="text-slate-300">{taxRate}%</span> de taxas e <span className="text-slate-300">{calcMargem}%</span> de profit.
              </p>
            </div>
          </div>
        </div>

        {/* Main KPI Card */}
        <div className={`p-8 rounded-3xl shadow-premium border transition-all duration-500 ${totals.profit >= 0 ? 'bg-emerald-50/40 border-emerald-100/50' : 'bg-red-50/40 border-red-100/50'}`}>
          <div className="flex justify-between items-start mb-4">
            <span className={`text-[10px] font-bold uppercase tracking-widest ${totals.profit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
              Lucro Líquido Real
            </span>
            <div className={`p-1.5 rounded-lg ${totals.profit >= 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
              {totals.profit >= 0 ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
            </div>
          </div>
          <div className={`text-4xl font-extrabold tracking-tight ${totals.profit >= 0 ? 'text-emerald-800' : 'text-red-800'}`}>
            {formatCurrency(totals.profit)}
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-6">
            <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${totals.profit >= 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
              {totals.margin.toFixed(2)}% Margem
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
              Markup: {totals.markup.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Detailed Breakdown Chart */}
        <div className="modern-card bg-white overflow-hidden">
          <div className="p-6 border-b border-slate-50">
            <h4 className="font-bold text-slate-900 flex items-center gap-2 text-xs uppercase tracking-widest">
              <PieChartIcon size={16} className="text-[#FF4500]" /> Composição da Receita
            </h4>
          </div>

          <div className="p-6">
            <div className="h-60 relative mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={8}
                    dataKey="value"
                    stroke="none"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={[
                        '#1E293B', // Custo
                        '#E2E8F0', // Impostos
                        '#FF4500'  // Lucro
                      ][index % 3]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', fontSize: '12px', fontWeight: 700 }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconSize={8} iconType="circle" wrapperStyle={{ fontSize: '10px', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', paddingTop: '20px' }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-10">
                <span className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">Total</span>
                <span className="text-sm font-black text-slate-900">{formatCurrency(totals.totalPrice / 1000)}k</span>
              </div>
            </div>

            <div className="space-y-4 pt-6 border-t border-slate-50">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Impostos ({taxRate}%)</span>
                <span className="text-sm font-bold text-slate-900">{formatCurrency(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Result. Líquido</span>
                <span className="text-sm font-bold text-slate-900">{formatCurrency(totals.netRevenue)}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Payout Equipe</span>
                <span className="text-sm font-bold text-slate-900">{formatCurrency(totals.totalCost)}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};