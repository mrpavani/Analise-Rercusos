import React from 'react';
import { Settings, Percent, DollarSign, Clock, Image as ImageIcon } from 'lucide-react';
import { PricingConfig } from '../types';
import { NumericInput } from './NumericInput';

interface Props {
  config: PricingConfig;
  onUpdateConfig: (config: PricingConfig) => void;
}

export const Configuration: React.FC<Props> = ({ config, onUpdateConfig }) => {
  const handleChange = (key: keyof PricingConfig, value: any) => {
    onUpdateConfig({ ...config, [key]: value });
  };

  const inputClass = "w-full bg-slate-50 border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent block transition-all placeholder:text-slate-400";
  const labelClass = "block mb-1.5 text-xs font-bold text-slate-500 uppercase tracking-widest";

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* Tax Rate */}
        <div className="space-y-1.5">
          <label className={labelClass}>
            Impostos (ISS/PIS/COFINS)
          </label>
          <NumericInput
            value={config.taxRate}
            onChange={(val) => handleChange('taxRate', val)}
            className={`${inputClass} p-3`}
            suffix="%"
          />
          <p className="text-[10px] text-slate-400 pl-1">Incidência sobre a receita bruta total.</p>
        </div>

        {/* Admin Overhead */}
        <div className="space-y-1.5">
          <label className={labelClass}>
            Custos Adm. / Overhead
          </label>
          <NumericInput
            value={config.adminOverhead}
            onChange={(val) => handleChange('adminOverhead', val)}
            className={`${inputClass} p-3`}
            suffix="%"
          />
          <p className="text-[10px] text-slate-400 pl-1">Percentual aplicado sobre o custo direto.</p>
        </div>

        {/* Target Margin */}
        <div className="space-y-1.5">
          <label className={labelClass}>
            Margem de Lucro Alvo
          </label>
          <NumericInput
            value={config.targetMargin}
            onChange={(val) => handleChange('targetMargin', val)}
            className={`${inputClass} p-3`}
            suffix="%"
          />
          <p className="text-[10px] text-slate-400 pl-1">Margem líquida desejada na operação.</p>
        </div>

        {/* Standard Hours */}
        <div className="space-y-1.5">
          <label className={labelClass}>
            Horas Mensais Padrão
          </label>
          <NumericInput
            value={config.monthlyHours}
            onChange={(val) => handleChange('monthlyHours', val)}
            className={`${inputClass} p-3`}
            suffix="hrs"
          />
        </div>
      </div>

      {/* Company Logo URL */}
      <div className="pt-6 border-t border-slate-100">
        <label className={labelClass}>
          Logo da Empresa (URL para Exportação)
        </label>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
            <ImageIcon size={14} />
          </div>
          <input
            type="text"
            value={config.companyLogoUrl || ''}
            onChange={(e) => handleChange('companyLogoUrl', e.target.value)}
            className={`${inputClass} pl-10 p-3`}
            placeholder="https://sua-empresa.com/logo.png"
          />
        </div>
        <p className="text-[10px] text-slate-400 pl-1 mt-1.5 italic">Dica: Utilize uma URL direta de imagem (PNG/JPG) com fundo transparente para melhor resultado no PDF.</p>

        {config.companyLogoUrl && (
          <div className="mt-4 p-4 border border-slate-100 rounded-xl bg-slate-50/50 flex items-center gap-4">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Preview:</div>
            <img src={config.companyLogoUrl} alt="Logo Preview" className="h-8 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
          </div>
        )}
      </div>
    </div>
  );
};