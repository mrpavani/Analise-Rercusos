import React, { useState } from 'react';
import { Plus, Trash2, Briefcase, Award, Pencil, Check, X, ChevronRight } from 'lucide-react';
import { RoleDefinition, Seniority } from '../types';
import { ConfirmDialog } from './ConfirmDialog';

interface Props {
  roles: RoleDefinition[];
  onUpdateRoles: (roles: RoleDefinition[]) => void;
}

export const RoleManager: React.FC<Props> = ({ roles, onUpdateRoles }) => {
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleLevel, setNewRoleLevel] = useState<Seniority>(Seniority.PLENO);
  const [newRoleRate, setNewRoleRate] = useState<number | ''>(''); // Optional default rate

  // Editing State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<Partial<RoleDefinition>>({});

  // Delete confirmation state
  const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; roleId: string | null; roleName: string }>({
    isOpen: false,
    roleId: null,
    roleName: ''
  });

  const handleAddRole = (e?: React.MouseEvent) => {
    e?.preventDefault(); // Prevent accidental form submission
    if (!newRoleName.trim()) return;

    const newRole: RoleDefinition = {
      id: crypto.randomUUID(),
      name: newRoleName,
      type: 'Geral',
      defaultSeniority: newRoleLevel,
      defaultRate: newRoleRate === '' ? undefined : newRoleRate
    };

    onUpdateRoles([...roles, newRole]);
    setNewRoleName('');
    setNewRoleLevel(Seniority.PLENO);
    setNewRoleRate('');
  };

  const removeRole = (id: string) => {
    onUpdateRoles(roles.filter(r => r.id !== id));
    setDeleteConfirm({ isOpen: false, roleId: null, roleName: '' });
  };

  const confirmDelete = (role: RoleDefinition) => {
    setDeleteConfirm({ isOpen: true, roleId: role.id, roleName: role.name });
  };

  const startEditing = (role: RoleDefinition) => {
    setEditingId(role.id);
    setEditFormData({ ...role });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditFormData({});
  };

  const saveEdit = () => {
    if (!editFormData.name || !editingId) return;

    const updatedRoles = roles.map(role =>
      role.id === editingId ? { ...role, ...editFormData } as RoleDefinition : role
    );

    onUpdateRoles(updatedRoles);
    cancelEditing();
  };

  const inputClass = "w-full bg-white border border-slate-200 text-slate-900 text-sm rounded-xl focus:border-[#FF4500] focus:ring-1 focus:ring-[#FF4500]/20 block p-3.5 transition-all outline-none";
  const labelClass = "block mb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1";
  const editInputClass = "w-full px-3 py-2 text-sm rounded-xl border border-slate-200 focus:border-[#FF4500] focus:ring-1 focus:ring-[#FF4500]/20 bg-white shadow-sm transition-all outline-none";

  return (
    <div className="space-y-10 animate-fluid-reveal">

      {/* Add New Role Form */}
      <div className="modern-card p-8 bg-slate-50/30 mb-10 max-w-3xl">
        <h4 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-3">
          <div className="p-1.5 bg-[#FF4500]/10 text-[#FF4500] rounded-lg">
            <Plus size={16} strokeWidth={2.5} />
          </div>
          Novo Cargo / Função
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <label className={labelClass}>Nome do Cargo</label>
            <input
              type="text"
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              className={inputClass}
              placeholder="Ex: Senior Cloud Architect"
              required
            />
          </div>
          <div className="space-y-2">
            <label className={labelClass}>Sênioridade Padrão</label>
            <div className="relative group">
              <select
                value={newRoleLevel}
                onChange={(e) => setNewRoleLevel(e.target.value as Seniority)}
                className={`${inputClass} appearance-none pr-10`}
              >
                {Object.values(Seniority).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-slate-400">
                <ChevronRight size={16} className="rotate-90" />
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-2 mt-6">
          <label className={labelClass}>Valor Padrão (R$/hora) - Opcional</label>
          <input
            type="number"
            value={newRoleRate}
            onChange={(e) => setNewRoleRate(e.target.value === '' ? '' : Number(e.target.value))}
            className={inputClass}
            placeholder="Ex: 120,00"
            min="0"
            step="0.01"
          />
        </div>
        <button
          type="button"
          onClick={handleAddRole}
          disabled={!newRoleName}
          className="btn-premium mt-8 py-3.5 px-8 rounded-xl"
        >
          <Plus size={18} /> Cadastrar Cargo
        </button>
      </div>

      {/* Roles List */}
      <div className="modern-card bg-white overflow-hidden">
        <table className="modern-table">
          <thead>
            <tr>
              <th className="px-8">Cargo / Função</th>
              <th>Senioridade</th>
              <th>Valor Padrão</th>
              <th className="text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 bg-white">
            {roles.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-8 py-20 text-center text-slate-400">
                  <div className="flex flex-col items-center gap-4">
                    <div className="bg-slate-50 p-6 rounded-full text-slate-200">
                      <Briefcase size={40} strokeWidth={1.5} />
                    </div>
                    <span className="text-sm font-semibold tracking-tight text-slate-500">Nenhum cargo cadastrado no projeto.</span>
                  </div>
                </td>
              </tr>
            ) : (
              roles.map((role) => {
                const isEditing = editingId === role.id;

                return (
                  <tr key={role.id} className="group">
                    <td className="px-8 py-5">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editFormData.name || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                          className={editInputClass}
                          autoFocus
                        />
                      ) : (
                        <span className="font-bold text-slate-900">{role.name}</span>
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <select
                          value={editFormData.defaultSeniority}
                          onChange={(e) => setEditFormData({ ...editFormData, defaultSeniority: e.target.value as Seniority })}
                          className={editInputClass}
                        >
                          {Object.values(Seniority).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-50 text-slate-600 text-[10px] font-bold uppercase tracking-widest rounded-lg border border-slate-100">
                          <Award size={12} className="text-[#FF4500]" />
                          {role.defaultSeniority}
                        </span>
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          type="number"
                          value={editFormData.defaultRate === undefined ? '' : editFormData.defaultRate}
                          onChange={(e) => setEditFormData({ ...editFormData, defaultRate: e.target.value === '' ? undefined : Number(e.target.value) })}
                          className={editInputClass}
                          placeholder="Ex: 80"
                          min="0"
                          step="0.01"
                        />
                      ) : (
                        <span className="text-sm font-bold text-slate-900">
                          {role.defaultRate
                            ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(role.defaultRate)
                            : <span className="text-slate-300 italic text-xs font-normal">Sob consulta</span>
                          }
                        </span>
                      )}
                    </td>
                    <td className="px-8 text-right">
                      {isEditing ? (
                        <div className="flex justify-end gap-3">
                          <button
                            onClick={saveEdit}
                            className="p-2.5 text-white bg-emerald-500 hover:bg-emerald-600 rounded-xl transition-all shadow-premium"
                          >
                            <Check size={18} />
                          </button>
                          <button
                            onClick={cancelEditing}
                            className="p-2.5 text-slate-400 bg-white border border-slate-200 hover:text-slate-900 rounded-xl transition-all"
                          >
                            <X size={18} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-1 group-hover:translate-x-0">
                          <button
                            onClick={() => startEditing(role)}
                            className="p-2.5 text-slate-400 hover:text-[#FF4500] hover:bg-[#FF4500]/5 rounded-xl transition-all"
                            title="Editar"
                          >
                            <Pencil size={18} strokeWidth={1.5} />
                          </button>
                          <button
                            onClick={() => confirmDelete(role)}
                            className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                            title="Remover"
                          >
                            <Trash2 size={18} strokeWidth={1.5} />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={deleteConfirm.isOpen}
        onClose={() => setDeleteConfirm({ isOpen: false, roleId: null, roleName: '' })}
        onConfirm={() => deleteConfirm.roleId && removeRole(deleteConfirm.roleId)}
        title="Excluir Cargo"
        message={`Tem certeza que deseja excluir o cargo "${deleteConfirm.roleName}"? Recursos já criados com este cargo não serão afetados.`}
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="danger"
      />
    </div>
  );
};
