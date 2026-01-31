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

  const COLORS = ['#3b82f6', '#94a3b8', totals.profit >= 0 ? '#10b981' : '#ef4444'];

  const inputClass = "w-full text-xs border-slate-200 rounded px-2 py-1.5 focus:ring-1 focus:ring-purple-500 transition-all bg-slate-50 hover:bg-white";

  return (
    <div className="flex flex-col xl:flex-row gap-8 font-inter">

      {/* Left Column: Team Input List */}
      <div className="xl:w-3/4 space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full overflow-hidden">

          {/* Header */}
          <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-purple-100 rounded-lg text-purple-700 shadow-sm">
                <Users size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-800">Alocação de Recursos</h3>
                <p className="text-xs text-slate-500">Selecione os cargos e calcule a margem da equipe.</p>
              </div>
            </div>
            <button
              onClick={addItem}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all shadow-md active:scale-95"
            >
              <Plus size={16} /> <span>Novo Recurso</span>
            </button>
          </div>

          {/* List View */}
          <div className="flex-1 overflow-x-auto">
            {items.length === 0 ? (
              <div className="py-20 text-center text-slate-400">
                <div className="flex flex-col items-center gap-3">
                  <div className="bg-slate-50 p-4 rounded-full">
                    <Eraser size={32} className="text-slate-300" />
                  </div>
                  <span className="text-sm font-medium">Nenhum recurso alocado.</span>
                </div>
              </div>
            ) : (
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Recurso</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nível</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Custo (Payout)</th>
                    <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Venda (Price)</th>
                    <th className="px-4 py-3 text-center text-[10px] font-bold text-slate-500 uppercase tracking-wider">Margem</th>
                    <th className="px-4 py-3 text-center text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ações</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-50">
                  {items.map((item) => {
                    const indTax = item.monthlyPrice * (taxRate / 100);
                    const indNet = item.monthlyPrice - indTax;
                    const indProfit = indNet - item.monthlyCost;
                    const isProfitable = indProfit >= 0;

                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80 transition-colors group">
                        {/* Role Selector */}
                        <td className="px-4 py-3 whitespace-nowrap min-w-[220px]">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 bg-purple-50 rounded-lg group-focus-within:bg-purple-100 transition-colors">
                              <Briefcase size={16} className="text-purple-500" />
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
                              className={`${inputClass} font-bold text-slate-700 h-10 border-slate-200 focus:border-purple-400 bg-white ${!item.role ? 'text-slate-400' : ''}`}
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
                        <td className="px-4 py-3 whitespace-nowrap w-[140px]">
                          <select
                            value={item.seniority}
                            onChange={(e) => updateItem(item.id, 'seniority', e.target.value)}
                            className={inputClass}
                          >
                            {Object.values(Seniority).map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>

                        {/* Cost */}
                        <td className="px-4 py-3 whitespace-nowrap w-[150px]">
                          <NumericInput
                            value={item.monthlyCost}
                            onChange={(val) => updateItem(item.id, 'monthlyCost', formatToTwoDecimals(val))}
                            className={inputClass}
                            prefix="R$"
                          />
                        </td>

                        {/* Price */}
                        <td className="px-4 py-3 whitespace-nowrap w-[150px]">
                          <NumericInput
                            value={item.monthlyPrice}
                            onChange={(val) => updateItem(item.id, 'monthlyPrice', formatToTwoDecimals(val))}
                            className={`${inputClass} font-semibold text-emerald-700 bg-emerald-50/50`}
                            prefix="R$"
                          />
                        </td>

                        {/* Margin Badge */}
                        <td className="px-4 py-3 whitespace-nowrap text-center">
                          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${isProfitable ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                            {isProfitable ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                            {formatCurrency(indProfit)}
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3 whitespace-nowrap text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => duplicateItem(item)}
                              className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Duplicar"
                            >
                              <Copy size={16} />
                            </button>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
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
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-8">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Custo Total</span>
                  <span className="text-lg font-bold text-slate-700">{formatCurrency(totals.totalCost)}</span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Venda Total</span>
                  <span className="text-lg font-bold text-emerald-600">{formatCurrency(totals.totalPrice)}</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Recursos</span>
                <span className="text-lg font-bold text-purple-600">{items.length}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Dashboard & Aggregates */}
      <div className="xl:w-1/4 space-y-6">

        {/* Global Config Card */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Configuração</h4>
          <div className="space-y-1">
            <label className="text-sm font-medium text-slate-700 block">
              Impostos Globais (%)
            </label>
            <div className="relative group">
              <NumericInput
                value={taxRate}
                onChange={(val) => setTaxRate(val)}
                className="w-full text-sm rounded-lg transition-all font-semibold border-slate-200"
                suffix="%"
              />
            </div>
          </div>
        </div>

        {/* Reverse Calculator Tool */}
        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-lg p-5 text-white border border-slate-700">
          <div className="flex items-center gap-2 mb-4">
            <Calculator size={18} className="text-blue-400" />
            <h4 className="text-xs font-bold uppercase tracking-widest">Calculadora de Teto</h4>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                Valor de Venda (Mensal)
              </label>
              <NumericInput
                value={calcVenda}
                onChange={(val) => setCalcVenda(val)}
                className="w-full bg-slate-800 border-slate-700 text-white text-sm"
                prefix="R$"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                Margem Alvo (%)
              </label>
              <NumericInput
                value={calcMargem}
                onChange={(val) => setCalcMargem(val)}
                className="w-full bg-slate-800 border-slate-700 text-white text-sm"
                suffix="%"
              />
            </div>

            <div className="pt-4 border-t border-slate-700">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Custo Máximo Unitário</span>
                <Info size={12} className="text-slate-500" title="Valor máximo que você pode pagar ao recurso para manter a margem desejada." />
              </div>
              <div className="text-2xl font-bold text-blue-400 tracking-tight">
                {formatCurrency(calcVenda * ((100 - taxRate - calcMargem) / 100))}
              </div>
              <p className="text-[10px] text-slate-500 mt-1 leading-tight">
                Considerando {taxRate}% de impostos e {calcMargem}% de margem.
              </p>
            </div>
          </div>
        </div>

        {/* Main KPI Card */}
        <div className={`p-6 rounded-xl border shadow-sm ${totals.profit >= 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
          <div className="flex justify-between items-start mb-2 opacity-80">
            <span className={`text-xs font-bold uppercase tracking-wide ${totals.profit >= 0 ? 'text-emerald-800' : 'text-red-800'}`}>
              Lucro Líquido
            </span>
            {totals.profit >= 0 ? <TrendingUp size={20} className="text-emerald-700" /> : <TrendingDown size={20} className="text-red-700" />}
          </div>
          <div className={`text-3xl font-extrabold tracking-tight ${totals.profit >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
            {formatCurrency(totals.profit)}
          </div>
          <div className="flex items-center gap-2 mt-2">
            <span className={`text-sm font-bold px-2 py-0.5 rounded ${totals.profit >= 0 ? 'bg-emerald-200/50 text-emerald-800' : 'bg-red-200/50 text-red-800'}`}>
              {totals.margin.toFixed(2)}% Margem
            </span>
            <span className="text-xs opacity-60 font-medium">
              ({totals.markup.toFixed(1)}% Markup)
            </span>
          </div>
        </div>

        {/* Detailed Breakdown Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <h4 className="font-semibold text-slate-700 flex items-center gap-2 text-sm">
              <PieChartIcon size={16} /> Composição da Receita
            </h4>
          </div>

          <div className="p-4">
            <div className="h-48 relative mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={60}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                  <Legend verticalAlign="bottom" height={36} iconSize={8} wrapperStyle={{ fontSize: '11px' }} wrapperClassName="pt-4" />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-8">
                <span className="text-[10px] text-slate-400 uppercase font-bold">Total</span>
                <span className="text-xs font-bold text-slate-700">{formatCurrency(totals.totalPrice)}</span>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500">Impostos ({taxRate}%)</span>
                <span className="font-semibold text-slate-700">{formatCurrency(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500">Receita Líquida</span>
                <span className="font-semibold text-slate-700">{formatCurrency(totals.netRevenue)}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500">Custo da Equipe</span>
                <span className="font-semibold text-slate-700">{formatCurrency(totals.totalCost)}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};