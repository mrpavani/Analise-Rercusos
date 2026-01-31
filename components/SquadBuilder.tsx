import React, { useMemo, useState } from 'react';
import { Plus, Trash2, User, ChevronRight, Layers, LayoutGrid, Copy } from 'lucide-react';
import { SquadMember, Seniority, ContractType, RoleDefinition } from '../types';
import { NumericInput } from './NumericInput';

interface Props {
  squad: SquadMember[];
  onUpdateSquad: (squad: SquadMember[]) => void;
  monthlyHours: number;
  availableRoles: RoleDefinition[];
}

export const SquadBuilder: React.FC<Props> = ({ squad, onUpdateSquad, monthlyHours, availableRoles }) => {
  const [expandedSquads, setExpandedSquads] = useState<Record<string, boolean>>({});

  const groupedSquads = useMemo(() => {
    const groups: Record<string, SquadMember[]> = {};
    squad.forEach(member => {
      if (!groups[member.squadId]) {
        groups[member.squadId] = [];
      }
      groups[member.squadId].push(member);
    });
    return groups;
  }, [squad]);

  const toggleSquad = (squadId: string) => {
    setExpandedSquads(prev => ({
      ...prev,
      [squadId]: !prev[squadId]
    }));
  };

  const isExpanded = (squadId: string) => {
    return expandedSquads[squadId] !== false;
  }

  const formatToFourDecimals = (value: number): number => {
    return Math.round(value * 10000) / 10000;
  };

  const addNewSquad = () => {
    const newSquadId = crypto.randomUUID();

    const newMember: SquadMember = {
      id: crypto.randomUUID(),
      squadId: newSquadId,
      squadName: `Nova Squad ${Object.keys(groupedSquads).length + 1}`,
      role: '', // Empty - user must select
      specialty: '',
      seniority: Seniority.PLENO,
      contractType: ContractType.PJ,
      baseRate: 0, // Start at zero
      allocation: 0 // Start at zero
    };
    onUpdateSquad([...squad, newMember]);
    setExpandedSquads(prev => ({ ...prev, [newSquadId]: true }));
  };

  const addMemberToSquad = (squadId: string, squadName: string) => {
    const newMember: SquadMember = {
      id: crypto.randomUUID(),
      squadId: squadId,
      squadName: squadName,
      role: '', // Empty - user must select
      specialty: '',
      seniority: Seniority.PLENO,
      contractType: ContractType.PJ,
      baseRate: 0, // Start at zero
      allocation: 0 // Start at zero
    };
    onUpdateSquad([...squad, newMember]);
  };


  const duplicateMember = (member: SquadMember) => {
    const newMember: SquadMember = {
      ...member,
      id: crypto.randomUUID(),
    };
    const index = squad.findIndex(m => m.id === member.id);
    const newSquad = [...squad];
    newSquad.splice(index + 1, 0, newMember);
    onUpdateSquad(newSquad);
  };

  const removeMember = (id: string) => {
    onUpdateSquad(squad.filter(m => m.id !== id));
  };

  const deleteSquad = (squadId: string) => {
    if (confirm('Tem certeza que deseja excluir esta squad inteira e todos os seus recursos?')) {
      onUpdateSquad(squad.filter(m => m.squadId !== squadId));
    }
  };

  const updateSquadName = (squadId: string, newName: string) => {
    onUpdateSquad(squad.map(m => m.squadId === squadId ? { ...m, squadName: newName } : m));
  };

  const updateMember = (id: string, updates: Partial<SquadMember>) => {
    onUpdateSquad(squad.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const inputClass = "w-full text-xs border-slate-200 rounded px-2 py-1.5 focus:ring-1 focus:ring-blue-500 transition-all bg-slate-50 hover:bg-white";

  return (
    <div className="space-y-6 font-inter">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-100">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <LayoutGrid size={24} className="text-blue-600" /> Estrutura de Squads
          </h2>
          <p className="text-sm text-slate-500 mt-1">Organize seus recursos em times e defina alocações.</p>
        </div>
        <button
          onClick={addNewSquad}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white px-5 py-2.5 rounded-lg font-medium transition-all shadow-md hover:shadow-lg transform active:scale-95 text-sm"
        >
          <Plus size={18} />
          <span>Nova Squad</span>
        </button>
      </div>

      {squad.length === 0 && (
        <div className="text-center py-16 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50">
          <div className="bg-white p-4 rounded-full inline-block shadow-sm mb-4">
            <Layers className="h-8 w-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-800">Nenhuma squad criada</h3>
          <p className="text-slate-500 text-sm mt-1">Clique em "Nova Squad" para começar seu orçamento.</p>
        </div>
      )}

      {Object.entries(groupedSquads).map(([squadId, members]: [string, SquadMember[]]) => {
        const squadName = members[0]?.squadName || 'Squad Sem Nome';
        const squadCost = members.reduce((acc, curr) => acc + (curr.baseRate * monthlyHours * (curr.allocation / 100)), 0);
        const expanded = isExpanded(squadId);

        return (
          <div key={squadId} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-6">
            {/* Squad Header */}
            <div
              className="bg-slate-50 border-b border-slate-200 p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 cursor-pointer hover:bg-slate-100 transition-all"
              onClick={() => toggleSquad(squadId)}
            >
              <div className="flex items-center gap-3 flex-1 w-full sm:w-auto">
                <div
                  className={`p-1 rounded-lg transition-all duration-200 ${expanded ? 'rotate-90 text-blue-600' : 'text-slate-400'}`}
                >
                  <ChevronRight size={18} />
                </div>

                <div className="flex-1" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="text"
                    value={squadName}
                    onChange={(e) => updateSquadName(squadId, e.target.value)}
                    className="font-bold text-lg text-slate-800 bg-transparent border-none focus:ring-0 p-0 hover:bg-white rounded px-2 -ml-2 transition-colors w-full sm:w-auto"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Recursos</span>
                    <span className="text-lg font-bold text-slate-700">{members.length}</span>
                  </div>
                  <div className="w-px h-10 bg-slate-200"></div>
                  <div className="text-center">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Custo Mensal</span>
                    <span className="text-lg font-bold text-emerald-600">{formatCurrency(squadCost)}</span>
                  </div>
                </div>

                <button
                  onClick={(e) => { e.stopPropagation(); deleteSquad(squadId); }}
                  className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-2 rounded-lg transition-colors ml-2"
                  title="Excluir Squad"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>

            {/* Resources List View */}
            {expanded && (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-100">
                  <thead className="bg-slate-50/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Recurso</th>
                      <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nível</th>
                      <th className="px-4 py-3 text-center text-[10px] font-bold text-slate-500 uppercase tracking-wider">Alocação (%)</th>
                      <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">R$ / Hora</th>
                      <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase tracking-wider">R$ / Mês</th>
                      <th className="px-4 py-3 text-right text-[10px] font-bold text-slate-500 uppercase tracking-wider">Total (Mês)</th>
                      <th className="px-4 py-3 text-center text-[10px] font-bold text-slate-500 uppercase tracking-wider">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-50">
                    {members.map((member) => {
                      const monthlyRate = member.baseRate * monthlyHours;
                      const allocatedCost = monthlyRate * (member.allocation / 100);

                      return (
                        <tr key={member.id} className="hover:bg-slate-50/80 transition-colors group">
                          {/* Role */}
                          <td className="px-4 py-3 whitespace-nowrap min-w-[180px]">
                            <div className="flex items-center gap-2">
                              <User size={14} className="text-blue-400" />
                              <select
                                value={member.role}
                                onChange={(e) => {
                                  const selectedRole = availableRoles.find(r => r.name === e.target.value);
                                  updateMember(member.id, { role: e.target.value });
                                  if (selectedRole) {
                                    updateMember(member.id, { seniority: selectedRole.defaultSeniority });
                                  }
                                }}
                                className={`${inputClass} font-semibold ${!member.role ? 'text-slate-400' : ''}`}
                              >
                                {!member.role && <option value="">Selecione um cargo...</option>}
                                {availableRoles.length > 0 ? (
                                  availableRoles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)
                                ) : (
                                  member.role && <option value={member.role}>{member.role}</option>
                                )}
                              </select>
                            </div>
                          </td>

                          {/* Seniority */}
                          <td className="px-4 py-3 whitespace-nowrap min-w-[120px]">
                            <select
                              value={member.seniority}
                              onChange={(e) => updateMember(member.id, { seniority: e.target.value as Seniority })}
                              className={inputClass}
                            >
                              {Object.values(Seniority).map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                          </td>

                          {/* Allocation */}
                          <td className="px-4 py-3 whitespace-nowrap w-[100px]">
                            <div className="flex items-center justify-center gap-1">
                              <NumericInput
                                value={member.allocation}
                                onChange={(val) => updateMember(member.id, { allocation: val })}
                                className={`${inputClass} text-center`}
                                suffix="%"
                              />
                            </div>
                          </td>

                          {/* Hourly Rate */}
                          <td className="px-4 py-3 whitespace-nowrap w-[140px]">
                            <NumericInput
                              value={member.baseRate}
                              onChange={(val) => updateMember(member.id, { baseRate: formatToFourDecimals(val) })}
                              className={inputClass}
                              prefix="R$"
                            />
                          </td>

                          {/* Monthly Rate (Gross) */}
                          <td className="px-4 py-3 whitespace-nowrap w-[140px]">
                            <NumericInput
                              value={monthlyRate}
                              onChange={(val) => {
                                const newHourly = formatToFourDecimals(val / monthlyHours);
                                updateMember(member.id, { baseRate: newHourly });
                              }}
                              className={`${inputClass} text-slate-600`}
                              prefix="R$"
                            />
                          </td>

                          {/* Final Total Badge */}
                          <td className="px-4 py-3 whitespace-nowrap text-right">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700">
                              {formatCurrency(allocatedCost)}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => duplicateMember(member)}
                                className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Duplicar"
                              >
                                <Copy size={16} />
                              </button>
                              <button
                                onClick={() => removeMember(member.id)}
                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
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

                {/* Footer Actions */}
                <div className="p-4 bg-slate-50/30 border-t border-slate-100 flex justify-center">
                  <button
                    onClick={() => addMemberToSquad(squadId, squadName)}
                    className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold text-sm transition-all hover:translate-x-1"
                  >
                    <Plus size={16} />
                    <span>Adicionar Recurso</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};