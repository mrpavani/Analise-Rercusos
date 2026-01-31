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

  const inputClass = "w-full bg-slate-50 border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent block p-3 transition-all";
  const labelClass = "block mb-1.5 text-xs font-bold text-slate-500 uppercase tracking-widest";
  const editInputClass = "w-full px-3 py-2 text-sm rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 bg-white shadow-inner transition-all";

  return (
    <div className="space-y-8 animate-fade-in">

      {/* Add New Role Form */}
      <div className="bg-slate-50/50 p-6 rounded-2xl border border-slate-100 mb-8 max-w-3xl">
        <h4 className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
          <Plus size={16} className="text-blue-500" /> Novo Cargo / Função
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-1.5">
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
          <div className="space-y-1.5">
            <label className={labelClass}>Sênioridade Padrão</label>
            <div className="relative group">
              <select
                value={newRoleLevel}
                onChange={(e) => setNewRoleLevel(e.target.value as Seniority)}
                className={`${inputClass} appearance-none pr-10`}
              >
                {Object.values(Seniority).map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                <ChevronRight size={16} className="rotate-90" />
              </div>
            </div>
          </div>
        </div>
        <div className="space-y-1.5 mt-6">
          <label className={labelClass}>Valor Padrão (R$/hora) - Opcional</label>
          <input
            type="number"
            value={newRoleRate}
            onChange={(e) => setNewRoleRate(e.target.value === '' ? '' : Number(e.target.value))}
            className={inputClass}
            placeholder="Ex: 80"
            min="0"
            step="0.01"
          />
        </div>
        <button
          type="button" // Explicitly prevent form submission
          onClick={handleAddRole}
          disabled={!newRoleName}
          className="mt-6 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-200 active:scale-95 text-sm"
        >
          <Plus size={18} /> Cadastrar Cargo
        </button>
      </div>

      {/* Roles List */}
      <div className="overflow-hidden bg-white rounded-2xl border border-slate-100 shadow-sm">
        <table className="min-w-full divide-y divide-slate-50">
          <thead className="bg-slate-50/50">
            <tr>
              <th className="px-6 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">Cargo / Função</th>
              <th className="px-6 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">Senioridade</th>
              <th className="px-6 py-4 text-left text-[10px] font-bold text-slate-500 uppercase tracking-widest">Valor Padrão</th>
              <th className="px-6 py-4 text-right text-[10px] font-bold text-slate-500 uppercase tracking-widest">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 bg-white">
            {roles.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                  <div className="flex flex-col items-center gap-3">
                    <div className="bg-slate-50 p-4 rounded-full">
                      <Briefcase size={32} className="text-slate-200" />
                    </div>
                    <span className="text-sm font-medium">Nenhum cargo cadastrado neste projeto.</span>
                  </div>
                </td>
              </tr>
            ) : (
              roles.map((role) => {
                const isEditing = editingId === role.id;

                return (
                  <tr key={role.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editFormData.name || ''}
                          onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                          className={editInputClass}
                          autoFocus
                        />
                      ) : (
                        <span className="font-bold text-slate-800">{role.name}</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {isEditing ? (
                        <select
                          value={editFormData.defaultSeniority}
                          onChange={(e) => setEditFormData({ ...editFormData, defaultSeniority: e.target.value as Seniority })}
                          className={editInputClass}
                        >
                          {Object.values(Seniority).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 ring-1 ring-slate-200">
                          <Award size={12} className="text-blue-500" />
                          {role.defaultSeniority}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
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
                        <span className="text-sm font-medium text-slate-600 font-mono">
                          {role.defaultRate
                            ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(role.defaultRate)
                            : <span className="text-slate-400 italic text-xs">Não definido</span>
                          }
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      {isEditing ? (
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={saveEdit}
                            className="p-2 text-white bg-emerald-500 hover:bg-emerald-600 rounded-lg transition-all shadow-md"
                          >
                            <Check size={18} />
                          </button>
                          <button
                            onClick={cancelEditing}
                            className="p-2 text-slate-400 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-all"
                          >
                            <X size={18} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => startEditing(role)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                            title="Editar"
                          >
                            <Pencil size={18} />
                          </button>
                          <button
                            onClick={() => confirmDelete(role)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                            title="Remover"
                          >
                            <Trash2 size={18} />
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
